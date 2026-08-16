/** 统一响应包装 */
export interface Result<T = unknown> {
  code: number
  data: T
  message: string
}

/** 分页查询 */
export interface PageQuery {
  page: number
  pageSize: number
}

/** 分页响应 */
export interface PageResult<T> {
  list: T[]
  page: number
  pageSize: number
  total: number
}

/** 用户角色 */
export type UserRole = 'user' | 'admin'

export const USER_ROLES = ['user', 'admin'] as const

/** 登录请求 */
export interface LoginRequest {
  email: string
  password: string
}

/** 登录响应（auth 包签名与前端存储的最小集合） */
export interface LoginResponse {
  accessToken: string
  user: RequestUser
}

/** req.user 挂载的认证身份 */
export interface RequestUser {
  email: string
  role: UserRole
  userId: string
}

/** /api/health 响应体（Result<T> 的 data 部分） */
export interface HealthResponse {
  error?: Record<string, { status: 'up' | 'down' }>
  info: Record<string, { status: 'up' | 'down' }>
  status: 'ok' | 'error'
}
