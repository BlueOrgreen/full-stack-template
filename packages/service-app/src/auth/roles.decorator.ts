import type { UserRole } from '@fsai/shared-types'
import { SetMetadata } from '@nestjs/common'

export const ROLES_KEY = 'roles'

/** 标注接口所需角色；不加 = 所有登录用户可访问 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles)
