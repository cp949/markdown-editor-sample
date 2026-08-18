import { Node, mergeAttributes } from '@tiptap/core'
import { isEditableDetailsHtmlBlock, matchDetailsHtmlBlock } from './details-markdown-html'
import { normalizeMarkdownReferenceLinks } from './reference-link-normalization'
import type {
  RichMarkdownEditorCodec,
  RichMarkdownSourceKind,
  RichMarkdownSourceTransport
} from './source-transport'

const INLINE_HTML_PATTERN = /^<!--[\s\S]*?-->|^<\/?[A-Za-z][\w.:-]*(?:\s[^<>]*?)?\/?>/

function matchInlineHtml(src: string): string | null {
  const match = src.match(INLINE_HTML_PATTERN)
  return match?.[0] ?? null
}

function isEscaped(content: string, index: number): boolean {
  let backslashCount = 0
  for (let i = index - 1; i >= 0 && content[i] === '\\'; i -= 1) {
    backslashCount += 1
  }
  return backslashCount % 2 === 1
}

function findLineEnd(content: string, start: number): number {
  const newlineIndex = content.indexOf('\n', start)
  return newlineIndex === -1 ? content.length : newlineIndex
}

function isLineOnlyHtml(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed.startsWith('<')) {
    return false
  }
  if (trimmed.startsWith('<!--')) {
    return trimmed.includes('-->')
  }
  return /^<\/?[A-Za-z][\w.:-]*(?:\s[^<>]*?)?\/?>$/.test(trimmed)
}

function matchBlockHtml(content: string, start: number): string | null {
  const lineEnd = findLineEnd(content, start)
  const line = content.slice(start, lineEnd)
  if (!isLineOnlyHtml(line)) {
    return null
  }
  return line
}

export function encodeRawMarkdownHtmlForRichEditor(
  content: string,
  codec: RichMarkdownEditorCodec
): string {
  const normalizedContent = normalizeMarkdownReferenceLinks(content)
  const { transport } = codec
  let index = 0
  let isLineStart = true
  let activeFence: '`' | '~' | null = null
  let activeFenceLength = 0
  let result = ''

  while (index < normalizedContent.length) {
    if (isLineStart) {
      const lineRest = normalizedContent.slice(index)
      const fenceMatch = lineRest.match(/^\s*(`{3,}|~{3,})/)
      if (fenceMatch) {
        const fenceChar = fenceMatch[1][0] as '`' | '~'
        const fenceLength = fenceMatch[1].length
        if (activeFence === null) {
          activeFence = fenceChar
          activeFenceLength = fenceLength
        } else if (activeFence === fenceChar && fenceLength >= activeFenceLength) {
          activeFence = null
          activeFenceLength = 0
        }
      }
    }

    if (activeFence) {
      const nextChar = normalizedContent[index]
      result += nextChar
      isLineStart = nextChar === '\n'
      index += 1
      continue
    }

    if (normalizedContent[index] === '`') {
      let tickCount = 0
      while (normalizedContent[index + tickCount] === '`') {
        tickCount += 1
      }
      let searchFrom = index + tickCount
      let closingIndex = -1
      while (searchFrom < normalizedContent.length) {
        const candidate = normalizedContent.indexOf('`'.repeat(tickCount), searchFrom)
        if (candidate === -1) {
          break
        }
        if (
          (candidate === 0 || normalizedContent[candidate - 1] !== '`') &&
          normalizedContent[candidate + tickCount] !== '`'
        ) {
          closingIndex = candidate
          break
        }
        searchFrom = candidate + 1
      }

      if (closingIndex !== -1) {
        const rawSpan = normalizedContent.slice(index, closingIndex + tickCount)
        result += rawSpan
        isLineStart = rawSpan.endsWith('\n')
        index = closingIndex + tickCount
        continue
      }
    }

    if (isLineStart) {
      const detailsHtml = matchDetailsHtmlBlock(normalizedContent, index)
      if (detailsHtml && isEditableDetailsHtmlBlock(detailsHtml)) {
        result += detailsHtml.raw
        index += detailsHtml.raw.length
        continue
      }

      if (detailsHtml) {
        result += transport.create('block-html', detailsHtml.raw)
        index += detailsHtml.raw.length
        continue
      }

      const blockHtml = matchBlockHtml(normalizedContent, index)
      if (blockHtml) {
        result += transport.create('block-html', blockHtml)
        index += blockHtml.length
        continue
      }
    }

    if (normalizedContent.startsWith(transport.authoredPrefix, index)) {
      const authoredEnd = normalizedContent.indexOf(']]', index + transport.authoredPrefix.length)
      const authoredOccurrence =
        authoredEnd === -1
          ? transport.authoredPrefix
          : normalizedContent.slice(index, authoredEnd + 2)
      result += transport.create('literal', authoredOccurrence)
      index += authoredOccurrence.length
      continue
    }

    if (normalizedContent[index] === '<' && !isEscaped(normalizedContent, index)) {
      const inlineHtml = matchInlineHtml(normalizedContent.slice(index))
      if (inlineHtml) {
        result += transport.create('inline-html', inlineHtml)
        index += inlineHtml.length
        continue
      }
    }

    const nextChar = normalizedContent[index]
    result += nextChar
    isLineStart = nextChar === '\n'
    index += 1
  }

  return result
}

export function createRichMarkdownLiteral(transport: RichMarkdownSourceTransport) {
  return createRawSourceNode({
    name: 'richMarkdownLiteral',
    kind: 'literal',
    inline: true,
    transport,
    marker: 'data-rich-markdown-literal'
  })
}

export function createRawMarkdownHtmlInline(transport: RichMarkdownSourceTransport) {
  return createRawSourceNode({
    name: 'rawMarkdownHtmlInline',
    kind: 'inline-html',
    inline: true,
    transport,
    marker: 'data-raw-markdown-html-inline',
    className: 'raw-markdown-html-inline'
  })
}

function createRawSourceNode({
  name,
  kind,
  inline,
  transport,
  marker,
  className
}: {
  name: string
  kind: RichMarkdownSourceKind
  inline: boolean
  transport: RichMarkdownSourceTransport
  marker: string
  className?: string
}) {
  return Node.create({
    name,
    inline,
    group: inline ? 'inline' : 'block',
    atom: true,
    selectable: true,

    addAttributes() {
      return {
        value: {
          default: '',
          rendered: false
        }
      }
    },

    markdownTokenName: name,
    markdownTokenizer: {
      name,
      level: inline ? 'inline' : 'block',
      start: transport.startFor(kind),
      tokenize(src) {
        const matched = transport.match(src, kind)
        if (!matched) {
          return undefined
        }
        return {
          type: name,
          raw: matched.raw,
          text: matched.value,
          block: !inline
        }
      }
    },
    parseMarkdown: (token, helpers) => {
      if (token.type !== name) {
        return []
      }
      return helpers.createNode(name, {
        value: typeof token.text === 'string' ? token.text : ''
      })
    },
    renderMarkdown: (node) => (typeof node.attrs?.value === 'string' ? node.attrs.value : ''),
    renderText: ({ node }) => (typeof node.attrs.value === 'string' ? node.attrs.value : ''),

    parseHTML() {
      return [
        {
          tag: `${inline ? 'span' : 'div'}[${marker}]`,
          getAttrs: (element: HTMLElement) => ({ value: element.textContent ?? '' })
        }
      ]
    },

    renderHTML({ HTMLAttributes, node }) {
      const value = typeof node.attrs.value === 'string' ? node.attrs.value : ''
      return [
        inline ? 'span' : 'div',
        mergeAttributes(HTMLAttributes, {
          [marker]: '',
          contenteditable: 'false',
          class: className
        }),
        inline ? value : ['pre', value]
      ]
    }
  })
}

export function createRawMarkdownHtmlBlock(transport: RichMarkdownSourceTransport) {
  return createRawSourceNode({
    name: 'rawMarkdownHtmlBlock',
    kind: 'block-html',
    inline: false,
    transport,
    marker: 'data-raw-markdown-html-block',
    className: 'raw-markdown-html-block'
  })
}
