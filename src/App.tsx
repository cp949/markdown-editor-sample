import { useState } from 'react'
import { RichEditor } from './editor/RichEditor'
import { Preview } from './preview/Preview'

const INITIAL_MARKDOWN = [
  '# Orca Markdown Editor',
  '',
  'Type here. Switch to **Preview** to see the rendered output.',
  ''
].join('\n')

type Mode = 'rich' | 'preview'

export function App(): React.JSX.Element {
  const [markdown, setMarkdown] = useState(INITIAL_MARKDOWN)
  const [mode, setMode] = useState<Mode>('rich')

  return (
    <div className="app">
      <div className="mode-toggle" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'rich'}
          className={mode === 'rich' ? 'mode-toggle-button is-active' : 'mode-toggle-button'}
          onClick={() => setMode('rich')}
        >
          Edit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'preview'}
          className={mode === 'preview' ? 'mode-toggle-button is-active' : 'mode-toggle-button'}
          onClick={() => setMode('preview')}
        >
          Preview
        </button>
      </div>
      {mode === 'rich' ? (
        <RichEditor content={markdown} onChange={setMarkdown} />
      ) : (
        <Preview content={markdown} />
      )}
    </div>
  )
}
