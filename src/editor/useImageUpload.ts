import { useCallback, useEffect, useRef } from 'react'
import type { Editor } from '@tiptap/react'

export function useImageUpload(editor: Editor | null): () => void {
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Why: change 리스너는 최초 1회만 생성되므로, editor가 바뀌어도 항상 최신
  // 값을 읽도록 ref로 우회한다.
  const editorRef = useRef(editor)
  editorRef.current = editor

  useEffect(() => {
    return () => {
      inputRef.current?.remove()
      inputRef.current = null
    }
  }, [])

  return useCallback((): void => {
    if (!editorRef.current) {
      return
    }
    if (!inputRef.current) {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'image/*'
      input.style.display = 'none'
      input.addEventListener('change', () => {
        const file = input.files?.[0]
        input.value = ''
        if (!file) {
          return
        }
        const src = URL.createObjectURL(file)
        editorRef.current?.chain().focus().setImage({ src, alt: file.name }).run()
      })
      document.body.appendChild(input)
      inputRef.current = input
    }
    inputRef.current.click()
  }, [])
}
