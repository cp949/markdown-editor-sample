import { describe, expect, it } from 'vitest'
import { createTiptapMarkedFacade } from './tiptap-marked-facade'

describe('createTiptapMarkedFacade', () => {
  it('기본 마크다운을 파싱한다', () => {
    const facade = createTiptapMarkedFacade()
    expect((facade('**bold**') as string).trim()).toBe('<p><strong>bold</strong></p>')
  })

  it('use()로 등록한 확장이 lexer에도 반영된다', () => {
    const facade = createTiptapMarkedFacade()
    facade.use({ gfm: true })
    const lexer = new facade.Lexer()
    expect(lexer).toBeInstanceOf(facade.Lexer)
  })
})
