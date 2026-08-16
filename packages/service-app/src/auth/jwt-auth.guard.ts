import { SetMetadata } from '@nestjs/common'

export const PUBLIC_KEY = 'isPublic'

/** 标注接口为公开，跳过 JWT 验证 */
export const Public = () => SetMetadata(PUBLIC_KEY, true)
