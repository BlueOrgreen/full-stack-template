import { Injectable } from '@nestjs/common'
import type { ConfigService } from '@nestjs/config'
import type { TypeOrmModuleOptions } from '@nestjs/typeorm'

@Injectable()
export class TypeOrmConfigFactory {
  create(config: ConfigService): TypeOrmModuleOptions {
    return {
      charset: 'utf8mb4_unicode_ci',
      database: config.get<string>('DB_DATABASE', 'fsai'),
      // biome-ignore lint/correctness/noGlobalDirnameFilename: 编译目标为 CommonJS，无法使用 import.meta
      entities: [`${__dirname}/../**/*.entity{.ts,.js}`],
      host: config.get<string>('DB_HOST', 'localhost'),
      logging: false,
      // biome-ignore lint/correctness/noGlobalDirnameFilename: 编译目标为 CommonJS，无法使用 import.meta
      migrations: [`${__dirname}/../migrations/*{.ts,.js}`],
      password: config.get<string>('DB_PASSWORD', ''),
      port: config.get<number>('DB_PORT', 5452),
      synchronize: false,
      type: 'mysql',
      username: config.get<string>('DB_USERNAME', 'fsai'),
    }
  }
}
