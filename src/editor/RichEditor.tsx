import { useMemo, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { createRichMarkdownExtensions } from './extensions'
import { createRichMarkdownEditorCodec } from '../markdown/source-transport'
import { encodeRawMarkdownHtmlForRichEditor } from '../markdown/raw-markdown-html'
import { Toolbar } from './Toolbar'
import { useImageUpload } from './useImageUpload'

type RichEditorProps = {
  content: string
  onChange: (markdown: string) => void
}

export function RichEditor({ content, onChange }: RichEditorProps): React.JSX.Element {
  const [codec] = useState(() => createRichMarkdownEditorCodec())
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  // Why: content prop은 마운트 시점에만 씨드로 쓴다 — 이후 부모 리렌더로 값이
  // 바뀌어도 사용자가 편집 중인 커서 위치를 되돌리지 않는다.
  const initialContentRef = useRef(content)

  const extensions = useMemo(
    () => createRichMarkdownExtensions({ codec, includePlaceholder: true }),
    [codec]
  )

  const editor = useEditor({
    immediatelyRender: false,
    content: encodeRawMarkdownHtmlForRichEditor(initialContentRef.current, codec),
    contentType: 'markdown',
    extensions,
    editorProps: {
      attributes: {
        class: 'rich-markdown-editor'
      }
    },
    onUpdate: ({ editor: nextEditor }) => {
      onChangeRef.current(nextEditor.getMarkdown())
    }
  })

  const onImagePick = useImageUpload(editor)

  return (
    <div className="rich-editor">
      <Toolbar editor={editor} onImagePick={onImagePick} />
      <EditorContent editor={editor} />
    </div>
  )
}
