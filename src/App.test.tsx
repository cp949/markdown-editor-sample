import { describe, expect, it } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('기본 모드는 Edit이고 초기 마크다운이 리치 에디터에 씨드된다', () => {
    render(<App />)
    expect(screen.getByRole('tab', { name: 'Edit' })).toHaveAttribute('aria-selected', 'true')
    expect(document.querySelector('.rich-markdown-editor')).toBeInTheDocument()
  })

  it('Preview 탭을 클릭하면 초기 마크다운의 제목이 렌더된다', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }))
    expect(screen.getByRole('heading', { name: 'Orca Markdown Editor' })).toBeInTheDocument()
  })
})
