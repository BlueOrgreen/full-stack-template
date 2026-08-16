import 'reflect-metadata'
import { DataSource } from 'typeorm'

export default new DataSource({
  charset: 'utf8mb4_unicode_ci',
  database: process.env.DB_DATABASE ?? 'fsai',
  // biome-ignore lint/correctness/noGlobalDirnameFilename: 编译目标为 CommonJS，无法使用 import.meta
  entities: [`${__dirname}/**/*.entity{.ts,.js}`],
  host: process.env.DB_HOST ?? 'localhost',
  // biome-ignore lint/correctness/noGlobalDirnameFilename: 编译目标为 CommonJS，无法使用 import.meta
  migrations: [`${__dirname}/migrations/*{.ts,.js}`],
  password: process.env.DB_PASSWORD ?? '',
  port: Number(process.env.DB_PORT ?? 5452),
  synchronize: false,
  type: 'mysql',
  username: process.env.DB_USERNAME ?? 'fsai',
})
