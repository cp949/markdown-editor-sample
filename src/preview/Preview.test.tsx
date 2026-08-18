import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Preview } from './Preview'

describe('Preview', () => {
  it('blob URL 이미지 src를 그대로 렌더한다', () => {
    render(<Preview content="![alt text](blob:http://localhost/abc-123)" />)
    const img = screen.getByAltText('alt text')
    expect(img).toHaveAttribute('src', 'blob:http://localhost/abc-123')
  })

  it('javascript: 프로토콜 href는 제거한다', () => {
    render(<Preview content="[click](javascript:alert(1))" />)
    const link = screen.getByText('click')
    expect(link).not.toHaveAttribute('href', expect.stringContaining('javascript:'))
  })

  it('GFM 테이블을 렌더한다', () => {
    render(<Preview content={'| a | b |\n| - | - |\n| 1 | 2 |\n'} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('raw HTML details/summary를 통과시킨다', () => {
    render(<Preview content="<details><summary>Toggle</summary>Body</details>" />)
    expect(screen.getByText('Toggle')).toBeInTheDocument()
  })
})
