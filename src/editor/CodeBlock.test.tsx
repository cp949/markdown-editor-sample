import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { NodeViewProps } from '@tiptap/react'
import { CodeBlock } from './CodeBlock'

function makeProps(language: string): NodeViewProps {
  return {
    node: { attrs: { language }, textContent: 'const x = 1' },
    updateAttributes: vi.fn()
  } as unknown as NodeViewProps
}

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    writable: true,
    configurable: true
  })
})

describe('CodeBlock', () => {
  it('현재 language를 select 값으로 보여준다', () => {
    render(<CodeBlock {...makeProps('rust')} />)
    expect(screen.getByRole('combobox')).toHaveValue('rust')
  })

  it('언어를 바꾸면 updateAttributes가 호출된다', () => {
    const props = makeProps('')
    render(<CodeBlock {...props} />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'python' } })
    expect(props.updateAttributes).toHaveBeenCalledWith({ language: 'python' })
  })

  it('복사 버튼 클릭 시 클립보드에 코드 텍스트를 쓴다', async () => {
    render(<CodeBlock {...makeProps('')} />)
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('const x = 1')
  })
})
