import type { Result } from '@fsai/shared-types'
import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common'
import { map, type Observable } from 'rxjs'

/** 成功响应统一包装为 Result<T> */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Result<T>> {
  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<Result<T>> {
    return next.handle().pipe(map((data) => ({ code: 0, data, message: 'success' })))
  }
}
