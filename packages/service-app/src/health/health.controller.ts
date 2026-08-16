import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
// biome-ignore lint/style/useImportType: emitDecoratorMetadata 需要值导入，NestJS DI 依赖 design:paramtypes
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus'
import { Public } from '../auth/jwt-auth.guard'

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly health: HealthCheckService
  private readonly db: TypeOrmHealthIndicator

  constructor(health: HealthCheckService, db: TypeOrmHealthIndicator) {
    this.health = health
    this.db = db
  }

  @Public()
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([() => this.db.pingCheck('database', { timeout: 2000 })])
  }
}
