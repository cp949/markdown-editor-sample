import { describe, expect, it } from 'vitest'
import { createRichMarkdownSourceTransport, createRichMarkdownEditorCodec } from './source-transport'

describe('source-transport', () => {
  it('key가 32자리 hex가 아니면 에러를 던진다', () => {
    expect(() => createRichMarkdownSourceTransport('not-hex')).toThrow(
      'Rich Markdown transport keys must be 128-bit lowercase hex values'
    )
  })

  it('create/match가 인코딩된 값을 왕복 보존한다', () => {
    const transport = createRichMarkdownSourceTransport('a'.repeat(32))
    const encoded = transport.create('inline-html', '<span>hi</span>')
    expect(encoded).toBe(`[[ORCA_RICH_MD:${'a'.repeat(32)}:inline-html:%3Cspan%3Ehi%3C%2Fspan%3E]]`)
    expect(transport.match(encoded, 'inline-html')).toEqual({
      raw: encoded,
      value: '<span>hi</span>'
    })
  })

  it('다른 kind로 match하면 null을 반환한다', () => {
    const transport = createRichMarkdownSourceTransport('a'.repeat(32))
    const encoded = transport.create('block-html', '<div>x</div>')
    expect(transport.match(encoded, 'literal')).toBeNull()
  })

  it('createRichMarkdownEditorCodec은 세션마다 다른 랜덤 키를 생성한다', () => {
    const codecA = createRichMarkdownEditorCodec()
    const codecB = createRichMarkdownEditorCodec()
    expect(codecA.transport.key).not.toBe(codecB.transport.key)
    expect(codecA.transport.key).toMatch(/^[a-f0-9]{32}$/)
  })
})
