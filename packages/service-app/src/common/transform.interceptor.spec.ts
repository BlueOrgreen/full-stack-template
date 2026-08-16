import { describe, expect, it } from '@jest/globals'
import type { CallHandler, ExecutionContext } from '@nestjs/common'
import { of } from 'rxjs'
import { TransformInterceptor } from './transform.interceptor'

describe('TransformInterceptor', () => {
  it('把成功值包装为 Result{code:0}', (done) => {
    const interceptor = new TransformInterceptor()
    const ctx = {} as ExecutionContext
    const next: CallHandler = { handle: () => of({ foo: 1 }) }

    interceptor.intercept(ctx, next).subscribe({
      next: (value) => {
        expect(value).toEqual({ code: 0, data: { foo: 1 }, message: 'success' })
        done()
      },
    })
  })
})
