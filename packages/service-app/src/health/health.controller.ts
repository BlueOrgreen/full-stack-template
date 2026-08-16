import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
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
