import { describe, expect, it } from 'vitest'
import { type Result, USER_ROLES, type UserRole } from './index'

describe('shared-types', () => {
  it('USER_ROLES 包含 user 与 admin', () => {
    expect(USER_ROLES).toEqual(['user', 'admin'])
  })

  it('Result 结构可被赋值（编译期 + 运行期冒烟）', () => {
    const ok: Result<string> = { code: 0, data: 'hello', message: 'success' }
    expect(ok.data).toBe('hello')
  })

  it('UserRole 类型收窄正确', () => {
    const role: UserRole = 'admin'
    expect(USER_ROLES).toContain(role)
  })
})
