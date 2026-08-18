import { memo } from 'react'
import Markdown from 'react-markdown'
import type { Options as ReactMarkdownOptions } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMath from 'remark-math'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import rehypeHighlight from 'rehype-highlight'
import rehypeKatex from 'rehype-katex'
import { previewUrlTransform } from './url-transform'

const previewSanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'details', 'summary'],
  protocols: {
    ...defaultSchema.protocols,
    // Why: 업로드한 이미지의 blob: URL이 sanitize 단계에서 제거되지 않도록 허용한다.
    src: [...(defaultSchema.protocols?.src ?? []), 'blob']
  },
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] ?? []), 'id'],
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ['className', /^language-[\w-]+$/, 'math-inline', 'math-display']
    ],
    details: [...(defaultSchema.attributes?.details ?? []), 'open', ['className', 'orca-details']],
    img: [...(defaultSchema.attributes?.img ?? []), 'src', 'alt', 'title', 'width', 'height'],
    input: [...(defaultSchema.attributes?.input ?? []), 'type', 'checked', 'disabled'],
    span: [...(defaultSchema.attributes?.span ?? []), ['className', /^hljs(?:-[\w-]+)?$/]]
  }
}

type MarkdownPluginList = NonNullable<ReactMarkdownOptions['remarkPlugins']>
const REMARK_PLUGINS: MarkdownPluginList = [remarkGfm, remarkBreaks, remarkFrontmatter, remarkMath]
const REHYPE_PLUGINS: MarkdownPluginList = [
  rehypeRaw,
  [rehypeSanitize, previewSanitizeSchema],
  rehypeSlug,
  rehypeHighlight,
  rehypeKatex
]

type PreviewProps = {
  content: string
}

export const Preview = memo(function Preview({ content }: PreviewProps): React.JSX.Element {
  return (
    <div className="markdown-preview">
      <Markdown
        urlTransform={previewUrlTransform}
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={REHYPE_PLUGINS}
      >
        {content}
      </Markdown>
    </div>
  )
})
