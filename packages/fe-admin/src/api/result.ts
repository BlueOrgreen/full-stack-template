import type { Result } from '@fsai/shared-types'

/** 从统一响应中取出 data；非 0 code 视为业务错误 */
export function unwrapResult<T>(result: Result<T>): T {
  if (result.code !== 0) {
    throw new Error(result.message)
  }
  return result.data
}
