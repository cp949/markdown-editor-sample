import { describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import { encodeRawMarkdownHtmlForRichEditor } from '../markdown/raw-markdown-html'
import { createRichMarkdownExtensions } from './extensions'
import { createRichMarkdownEditorCodec } from '../markdown/source-transport'

function roundTripMarkdown(content: string): string {
  const codec = createRichMarkdownEditorCodec()
  const editor = new Editor({
    element: null,
    extensions: createRichMarkdownExtensions({ codec }),
    content: encodeRawMarkdownHtmlForRichEditor(content, codec),
    contentType: 'markdown'
  })

  try {
    return editor.getMarkdown().trimEnd()
  } finally {
    editor.destroy()
  }
}

function markdownAfterTextReplace(content: string, search: string, replacement: string): string {
  const codec = createRichMarkdownEditorCodec()
  const editor = new Editor({
    element: null,
    extensions: createRichMarkdownExtensions({ codec }),
    content: encodeRawMarkdownHtmlForRichEditor(content, codec),
    contentType: 'markdown'
  })

  try {
    let from = -1
    editor.state.doc.descendants((node, pos) => {
      if (from !== -1 || !node.isText || !node.text) {
        return
      }
      const index = node.text.indexOf(search)
      if (index !== -1) {
        from = pos + index
      }
    })
    if (from === -1) {
      throw new Error(`Missing text: ${search}`)
    }
    editor.view.dispatch(editor.state.tr.insertText(replacement, from, from + search.length))
    return editor.getMarkdown().trimEnd()
  } finally {
    editor.destroy()
  }
}

describe('rich markdown round trip', () => {
  it('preserves inline html inside paragraphs', () => {
    expect(roundTripMarkdown('Before <span>hi</span> after\n')).toBe('Before <span>hi</span> after')
  })

  it('preserves mdx-like inline tags', () => {
    expect(roundTripMarkdown('Use <Widget /> today\n')).toBe('Use <Widget /> today')
  })

  it('preserves block html and comments', () => {
    expect(roundTripMarkdown('<div>block</div>\n')).toBe('<div>block</div>')
    expect(roundTripMarkdown('<!-- comment -->\n')).toBe('<!-- comment -->')
  })

  it('preserves editable details blocks', () => {
    expect(roundTripMarkdown('<details><summary>Toggle</summary><p>Body</p></details>\n')).toBe(
      '<details class="orca-details">\n<summary>Toggle</summary>\n\nBody\n\n</details>'
    )
  })

  it('does not double-escape entities in editable details summaries', () => {
    expect(roundTripMarkdown('<details><summary>A &amp; B</summary><p>Body</p></details>\n')).toBe(
      '<details class="orca-details">\n<summary>A &amp; B</summary>\n\nBody\n\n</details>'
    )
  })

  it('preserves heading-styled details blocks', () => {
    expect(
      roundTripMarkdown(
        '<details data-orca-toggle="heading-1"><summary>Toggle</summary><p>Body</p></details>\n'
      )
    ).toBe(
      '<details class="orca-details" data-orca-toggle="heading-1">\n<summary>Toggle</summary>\n\nBody\n\n</details>'
    )
  })

  it.each(['heading-2', 'heading-3', 'heading-4', 'heading-5'])(
    'preserves %s-styled details blocks',
    (variant) => {
      expect(
        roundTripMarkdown(
          `<details data-orca-toggle="${variant}"><summary>Toggle</summary><p>Body</p></details>\n`
        )
      ).toBe(
        `<details class="orca-details" data-orca-toggle="${variant}">\n<summary>Toggle</summary>\n\nBody\n\n</details>`
      )
    }
  )

  it('preserves a heading toggle when its attribute uses HTML whitespace around equals', () => {
    expect(
      roundTripMarkdown(
        '<details data-orca-toggle = "heading-4"><summary>Toggle</summary><p>Body</p></details>\n'
      )
    ).toBe(
      '<details class="orca-details" data-orca-toggle="heading-4">\n<summary>Toggle</summary>\n\nBody\n\n</details>'
    )
  })

  it('preserves details blocks with raw html as passthrough html', () => {
    const input = '<details><summary><span>Toggle</span></summary><p><em>Body</em></p></details>\n'
    expect(roundTripMarkdown(input)).toBe(input.trimEnd())
  })

  it('preserves details blocks with unsupported attributes as passthrough html', () => {
    const input =
      '<details id="x"><summary class="s">Toggle</summary><p data-x="1">Body</p></details>\n'
    expect(roundTripMarkdown(input)).toBe(input.trimEnd())
  })

  it('preserves details blocks with unsupported toggle variants as passthrough html', () => {
    const input =
      '<details data-orca-toggle="heading-6"><summary>Toggle</summary><p>Body</p></details>\n'
    expect(roundTripMarkdown(input)).toBe(input.trimEnd())
  })

  it('preserves details blocks with closing tags inside fenced code as passthrough html', () => {
    const input = [
      '<details><summary>Toggle</summary>',
      '',
      '```',
      '</details>',
      '```',
      '',
      '</details>',
      ''
    ].join('\n')
    expect(roundTripMarkdown(input)).toBe(input.trimEnd())
  })

  it('preserves nested details blocks as passthrough html', () => {
    const input =
      '<details><summary>Outer</summary><details><summary>Inner</summary><p>Body</p></details></details>\n'
    expect(roundTripMarkdown(input)).toBe(input.trimEnd())
  })

  it('preserves loose details and summary tags as passthrough html', () => {
    expect(roundTripMarkdown('<summary>Loose</summary>\n')).toBe('<summary>Loose</summary>')
    expect(roundTripMarkdown('<details>\n')).toBe('<details>')
  })

  it('preserves markdown tables', () => {
    expect(roundTripMarkdown('| a | b |\n| - | - |\n| 1 | 2 |\n')).toContain('| a')
  })

  it('preserves encoded local image paths with screenshot filenames', () => {
    expect(roundTripMarkdown('![](Screenshot%202026-06-22%20at%203.37.19%20PM%20copy.png)\n')).toBe(
      '![](Screenshot%202026-06-22%20at%203.37.19%20PM%20copy.png)'
    )
  })

  it('preserves links whose label is inline code', () => {
    expect(roundTripMarkdown('Link to [`foo.md`](./foo.md) here\n')).toBe(
      'Link to [`foo.md`](./foo.md) here'
    )
  })

  it('preserves links whose label is inline code after an editor transaction', () => {
    expect(
      markdownAfterTextReplace('Link to [`foo.md`](./foo.md) here\n', 'here', 'here saved')
    ).toBe('Link to [`foo.md`](./foo.md) here saved')
  })

  it('preserves links when editing inside an inline-code label', () => {
    expect(markdownAfterTextReplace('Link to [`foo.md`](./foo.md) here\n', 'foo', 'bar')).toBe(
      'Link to [`bar.md`](./foo.md) here'
    )
  })

  it('preserves titled links whose label is inline code', () => {
    expect(roundTripMarkdown('Link to [`foo.md`](./foo.md "Foo") here\n')).toBe(
      'Link to [`foo.md`](./foo.md "Foo") here'
    )
  })

  it('preserves bold link labels as formatted link text', () => {
    expect(roundTripMarkdown('Link to [**bold**](./foo.md) here\n')).toBe(
      'Link to [**bold**](./foo.md) here'
    )
  })

  it('does not surface reference-style link definitions as description text', () => {
    const input = [
      '- [x] [H-279]',
      '- [ ] [H-284]',
      '',
      '[H-279]: https://example.com/issue/H-279 "Child one"',
      '[H-284]: https://example.com/issue/H-284 "Child two"',
      ''
    ].join('\n')

    expect(roundTripMarkdown(input)).toBe(
      [
        '- [x] [H-279](https://example.com/issue/H-279 "Child one")',
        '- [ ] [H-284](https://example.com/issue/H-284 "Child two")'
      ].join('\n')
    )
  })

  it('preserves aligned task-item continuations before nested bullets', () => {
    const input = [
      '- [ ] Complete the provider action map used by the',
      '      unchanged UI:',
      '  - review creation and eligibility;',
      '  - merge and auto-merge.',
      '- [ ] Keep provider behavior explicit.'
    ].join('\n')

    expect(roundTripMarkdown(input)).toBe(
      [
        '- [ ] Complete the provider action map used by the',
        '',
        '  unchanged UI:',
        '  - review creation and eligibility;',
        '  - merge and auto-merge.',
        '- [ ] Keep provider behavior explicit.'
      ].join('\n')
    )
  })

  it('preserves blank-separated indented code inside task items', () => {
    expect(roundTripMarkdown('- [ ] Run this:\n\n      echo ok\n')).toContain('```')
  })
})
