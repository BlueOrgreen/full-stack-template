import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { HttpExceptionFilter } from './common/http-exception.filter'
import { TransformInterceptor } from './common/transform.interceptor'
import { TypeOrmConfigFactory } from './common/typeorm.config-factory'
import { HealthModule } from './health/health.module'
import { UsersModule } from './users/users.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => new TypeOrmConfigFactory().create(config),
    }),
    HealthModule,
    UsersModule,
  ],
  providers: [
    { provide: 'APP_FILTER', useClass: HttpExceptionFilter },
    { provide: 'APP_INTERCEPTOR', useClass: TransformInterceptor },
  ],
})
export class AppModule {}
