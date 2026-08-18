import { describe, expect, it } from 'vitest'
import { encodeRawMarkdownHtmlForRichEditor } from './raw-markdown-html'
import { createRichMarkdownEditorCodec } from './source-transport'

describe('encodeRawMarkdownHtmlForRichEditor', () => {
  it('코드펜스 안의 내용은 인코딩하지 않는다', () => {
    const codec = createRichMarkdownEditorCodec()
    const input = '```\n<div>raw</div>\n```\n'
    expect(encodeRawMarkdownHtmlForRichEditor(input, codec)).toBe(input)
  })

  it('인라인 HTML을 트랜스포트 토큰으로 감싼다', () => {
    const codec = createRichMarkdownEditorCodec()
    const result = encodeRawMarkdownHtmlForRichEditor('a <span>b</span> c', codec)
    expect(result).toContain(codec.transport.startFor('inline-html'))
    expect(result).not.toContain('<span>b</span>')
  })

  it('편집 가능한 details 블록은 그대로 통과시킨다', () => {
    const codec = createRichMarkdownEditorCodec()
    const input = '<details><summary>Toggle</summary><p>Body</p></details>'
    expect(encodeRawMarkdownHtmlForRichEditor(input, codec)).toBe(input)
  })
})
