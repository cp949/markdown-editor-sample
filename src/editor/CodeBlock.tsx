import { useCallback, useEffect, useRef, useState } from 'react'
import { NodeViewContent, NodeViewWrapper } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { Check, Copy } from 'lucide-react'

const LANGUAGES = [
  { value: '', label: 'Plain text' },
  { value: 'bash', label: 'Bash' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'css', label: 'CSS' },
  { value: 'diff', label: 'Diff' },
  { value: 'go', label: 'Go' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'html', label: 'HTML' },
  { value: 'java', label: 'Java' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'json', label: 'JSON' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'python', label: 'Python' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'rust', label: 'Rust' },
  { value: 'scss', label: 'SCSS' },
  { value: 'shell', label: 'Shell' },
  { value: 'sql', label: 'SQL' },
  { value: 'swift', label: 'Swift' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'xml', label: 'XML' },
  { value: 'yaml', label: 'YAML' }
]

export function CodeBlock({ node, updateAttributes }: NodeViewProps): React.JSX.Element {
  const language = (node.attrs.language as string) || ''
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  const clearResetTimer = useCallback((): void => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }
  }, [])

  useEffect(() => clearResetTimer, [clearResetTimer])

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      updateAttributes({ language: e.target.value })
    },
    [updateAttributes]
  )

  const handleCopy = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      // Why: HTTPS가 아닌 컨텍스트(예: LAN IP로 서빙)에서는 navigator.clipboard가
      // undefined라 가드 없이 호출하면 동기적으로 TypeError가 난다.
      if (!navigator.clipboard) {
        return
      }
      navigator.clipboard
        .writeText(node.textContent)
        .then(() => {
          clearResetTimer()
          setCopied(true)
          resetTimerRef.current = window.setTimeout(() => {
            resetTimerRef.current = null
            setCopied(false)
          }, 1500)
        })
        .catch(() => {
          // Why: 권한 거부/문서 미포커스로 인한 reject는 UI에 영향 없는
          // nice-to-have 기능이므로 조용히 무시한다.
        })
    },
    [clearResetTimer, node]
  )

  return (
    <NodeViewWrapper className="code-block-wrapper">
      <select
        className="code-block-lang"
        contentEditable={false}
        value={language}
        onChange={onChange}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.value} value={lang.value}>
            {lang.label}
          </option>
        ))}
        {language && !LANGUAGES.some((l) => l.value === language) ? (
          <option value={language}>{language}</option>
        ) : null}
      </select>
      <button
        type="button"
        className="code-block-copy-btn"
        contentEditable={false}
        onClick={handleCopy}
        aria-label="Copy code"
        title="Copy code"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <NodeViewContent<'pre'> as="pre" />
    </NodeViewWrapper>
  )
}
