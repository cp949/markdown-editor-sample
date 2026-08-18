import { describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import { createRichMarkdownExtensions } from './extensions'
import { createRichMarkdownEditorCodec } from '../markdown/source-transport'
import { encodeRawMarkdownHtmlForRichEditor } from '../markdown/raw-markdown-html'

function roundTrip(markdown: string): string {
  const codec = createRichMarkdownEditorCodec()
  const editor = new Editor({
    element: null,
    extensions: createRichMarkdownExtensions({ codec }),
    content: encodeRawMarkdownHtmlForRichEditor(markdown, codec),
    contentType: 'markdown'
  })
  try {
    return editor.getMarkdown().trimEnd()
  } finally {
    editor.destroy()
  }
}

describe('createRichMarkdownExtensions', () => {
  it('굵게/기울임을 보존한다', () => {
    expect(roundTrip('**bold** and *italic*\n')).toBe('**bold** and *italic*')
  })

  it('코드 블록 언어를 보존한다', () => {
    expect(roundTrip('```rust\nfn main() {}\n```\n')).toBe('```rust\nfn main() {}\n```')
  })

  it('테이블을 보존한다', () => {
    expect(roundTrip('| a | b |\n| - | - |\n| 1 | 2 |\n')).toContain('| a')
  })

  it('이미지를 보존한다', () => {
    expect(roundTrip('![alt](blob:http://localhost/abc)\n')).toBe(
      '![alt](blob:http://localhost/abc)'
    )
  })

  it('체크리스트를 보존한다', () => {
    expect(roundTrip('- [ ] todo\n- [x] done\n')).toBe('- [ ] todo\n- [x] done')
  })
})
