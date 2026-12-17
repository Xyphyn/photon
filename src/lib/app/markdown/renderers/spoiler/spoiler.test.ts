import { Marked } from 'marked'
import { describe, expect, it } from 'vitest'
import containerExtension from './spoiler'

function spoilers(src: string) {
  const marked = new Marked()
  marked.use({
    extensions: [
      containerExtension((params) => {
        if (params.type !== 'spoiler') return null
        return {
          type: 'spoiler',
          raw: params.raw,
          title: params.options,
          tokens: [],
        }
      }),
    ],
  })
  return marked.lexer(src).filter((token) => token.type === 'spoiler')
}

describe('spoiler blocks', () => {
  it('recognizes a spoiler that starts on its own line', () => {
    const found = spoilers('text\n::: spoiler reason\ncontent\n:::')
    expect(found).toHaveLength(1)
  })

  it('leaves a spoiler marker that follows other text on the same line as text', () => {
    const found = spoilers('text ::: spoiler reason\ncontent\n:::')
    expect(found).toHaveLength(0)
  })
})
