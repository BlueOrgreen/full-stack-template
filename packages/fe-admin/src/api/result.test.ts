import { describe, expect, it } from 'vitest'
import { unwrapResult } from './result'

describe('unwrapResult', () => {
  it('解包 Result 取 data', () => {
    expect(unwrapResult({ code: 0, data: 42, message: 'success' })).toBe(42)
  })

  it('非 0 code 抛业务错误', () => {
    expect(() => unwrapResult({ code: 500, data: null, message: '服务器内部错误' })).toThrowError(
      '服务器内部错误'
    )
  })
})
