import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('合并类名并去重冲突', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('条件类名', () => {
    expect(cn('a', false, 'c')).toBe('a c')
  })
})
