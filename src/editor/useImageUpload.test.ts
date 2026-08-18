import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { Editor } from '@tiptap/react'
import { useImageUpload } from './useImageUpload'

function makeEditorStub() {
  const setImage = vi.fn().mockReturnThis()
  const focus = vi.fn().mockReturnThis()
  const run = vi.fn()
  const chain = vi.fn(() => ({ focus, setImage: (...args: unknown[]) => { setImage(...args); return { run } } }))
  return { chain, __spies: { setImage, run } } as unknown as Editor & {
    __spies: { setImage: ReturnType<typeof vi.fn>; run: ReturnType<typeof vi.fn> }
  }
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:http://localhost/fake-id')
})

describe('useImageUpload', () => {
  it('파일을 선택하면 blob URL로 setImage를 호출한다', () => {
    const editor = makeEditorStub()
    const { result } = renderHook(() => useImageUpload(editor))

    result.current()

    const input = document.body.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toBeTruthy()

    const file = new File(['data'], 'photo.png', { type: 'image/png' })
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))

    expect(editor.__spies.setImage).toHaveBeenCalledWith({
      src: 'blob:http://localhost/fake-id',
      alt: 'photo.png'
    })
    expect(editor.__spies.run).toHaveBeenCalled()
  })
})
