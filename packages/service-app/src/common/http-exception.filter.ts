import type { Result } from '@fsai/shared-types'
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { Response } from 'express'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    const isHttp = exception instanceof HttpException
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
    const payload = isHttp ? exception.getResponse() : undefined
    const message = this.resolveMessage(payload)

    if (status >= 500) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception))
    }
    const body: Result<null> = { code: status, data: null, message }
    res.status(status).json(body)
  }

  /** 从异常 payload 提取 message：string 直接用，对象取 message 字段，否则兜底 */
  private resolveMessage(payload: string | object | undefined): string {
    if (typeof payload === 'string') {
      return payload
    }
    if (payload && typeof payload === 'object' && 'message' in payload) {
      return String((payload as { message: unknown }).message)
    }
    return '服务器内部错误'
  }
}
