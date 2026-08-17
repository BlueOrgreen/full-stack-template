# full-stack-ai Monorepo 初始化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 按设计文档搭建可一键启动（`pnpm dev`）的全栈 monorepo：四包 + docs + Docker 部署 + Trellis 全平台接入，含 JWT 鉴权。

**Architecture:** pnpm workspace（`packages/*` + `docs`），共享类型包 `@fsai/shared-types` 作为三端契约 SSOT；后端单体 NestJS（TypeORM + MySQL），前端双应用（Rsbuild 管理后台 / Next.js C 端），Rspress 文档站；Trellis 最后接入（需 workspace 先就位）。

**Tech Stack:** Node 22.22.3 / pnpm 10.34.4 / NestJS 10 / TypeORM 0.3 / MySQL 8（mysql2 驱动）/ React 18（fe-admin, Rsbuild 2）/ Next.js 15 + React 19 + Tailwind 4（fe-c）/ Rspress 1.47 / ultracite 7（biome）/ Jest + Vitest 4

**Spec:** `docs/superpowers/specs/2026-08-16-monorepo-init-design.md`

## Global Constraints

- 端口：service-app **8101**、fe-admin **10001**、fe-c **3000**、docs **10002**、MySQL **5452**（容器 fsai-mysql）、Redis **6392**（不得使用其他端口）
- npm scope：`@fsai`；workspace 引用一律 `workspace:*`
- API 全局前缀 `/api`；统一响应 `Result<T> = { code, message, data }`，成功 `code: 0`
- 鉴权：JWT `{ sub, email, role }`，`@Public()` 公开接口仅 `/api/health` 与 `/api/auth/login`；bcryptjs（纯 JS，免 alpine 原生编译，API 与 bcrypt 相同）
- 后端环境变量：`PORT` `DB_HOST` `DB_PORT` `DB_USERNAME` `DB_PASSWORD` `DB_DATABASE` `JWT_SECRET` `JWT_EXPIRES_IN` `ADMIN_EMAIL` `ADMIN_PASSWORD`
- dev 种子账号：`admin@fsai.dev` / `admin123456`（role: admin）
- 代码风格：ultracite（单引号、无分号偏好由 biome 配置统一、2 空格、行宽 100）
- 每个 Task 结束必须 git commit；命令均在仓库根 `/Users/heytea/Desktop/yunfan/full-stack-ai` 执行
- Trellis（Task 12）必须在全部 workspace 包就位后执行

---

### Task 1: 根工作区骨架

**Files:**
- Create: `package.json`、`pnpm-workspace.yaml`、`tsconfig.base.json`、`biome.jsonc`、`lint-staged.config.js`、`.npmrc`、`.node-version`、`mise.toml`、`.gitignore`、`.dockerignore`、`.husky/pre-commit`

**Interfaces:**
- Produces: workspace 定义（`packages/*` + `docs`）、根脚本（`dev` `dev:docs` `build` `lint` `format` `typecheck` `test` `docker:up` `docker:down`）、路径别名 `@fsai/* -> packages/*/src`

- [ ] **Step 1: 写 `package.json`**

```json
{
  "name": "@fsai/root",
  "version": "1.0.0",
  "private": true,
  "engines": {
    "node": ">=22.0.0",
    "pnpm": ">=8"
  },
  "volta": {
    "node": "22.22.3",
    "pnpm": "10.34.4"
  },
  "scripts": {
    "predev": "pnpm build:shared",
    "dev": "LANG=zh_CN.UTF-8 mprocs -c mprocs.yaml",
    "dev:docs": "pnpm --filter @fsai/docs dev",
    "build:shared": "pnpm --filter @fsai/shared-types build",
    "build": "pnpm -r build",
    "lint": "ultracite check",
    "format": "ultracite fix",
    "typecheck": "pnpm -r typecheck",
    "test": "pnpm -r test",
    "docker:up": "docker compose -f env/docker-compose.infra.yml up -d",
    "docker:down": "docker compose -f env/docker-compose.infra.yml stop",
    "prepare": "husky"
  },
  "devDependencies": {
    "husky": "^9.1.7",
    "lint-staged": "^16.4.0",
    "mprocs": "^0.9.6",
    "typescript": "^5.9.0",
    "ultracite": "7.10.5"
  }
}
```

- [ ] **Step 2: 写 `pnpm-workspace.yaml`**

```yaml
packages:
  - "packages/*"
  - "docs"
```

- [ ] **Step 3: 写 `tsconfig.base.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "sourceMap": true,
    "baseUrl": ".",
    "paths": {
      "@fsai/*": ["packages/*/src"]
    }
  }
}
```

- [ ] **Step 4: 写 `biome.jsonc`**

```jsonc
{
  "$schema": "https://biomejs.dev/schemas/2.4.11/schema.json",
  "files": {
    "includes": [
      "**/*.{ts,tsx,js,mjs,cjs,json,jsonc}",
      "!**/node_modules",
      "!**/dist",
      "!**/.next",
      "!**/coverage"
    ]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "semicolons": "asNeeded"
    }
  },
  "linter": {
    "enabled": true
  }
}
```

- [ ] **Step 5: 写 `lint-staged.config.js`**

```js
export default {
  '*.{ts,tsx,js,mjs,cjs,json,jsonc}': ['ultracite fix'],
}
```

- [ ] **Step 6: 写 `.npmrc`（pnpm 10 默认不跑 pre/post 脚本，predev 依赖此开关）**

```
enable-pre-post-scripts=true
```

- [ ] **Step 7: 写 `.node-version`**

```
22.22.3
```

- [ ] **Step 8: 写 `mise.toml`**

```toml
[tools]
node = "22.22.3"
```

- [ ] **Step 9: 写 `.gitignore`**

```
node_modules/
dist/
.next/
coverage/
*.log
.mprocs-logs/
.DS_Store
.env
.env.local
.env.*.local
packages/*/dist
docs/doc-dist/
```

- [ ] **Step 10: 写 `.dockerignore`**

```
node_modules
**/node_modules
**/dist
**/.next
**/coverage
.git
.trellis/.runtime
.mprocs-logs
docs/doc-dist
```

- [ ] **Step 11: 安装并启用 husky**

```bash
pnpm install
mkdir -p .husky
```

写 `.husky/pre-commit`：

```
npx lint-staged
```

```bash
chmod +x .husky/pre-commit
```

- [ ] **Step 12: 验证**

Run: `pnpm -v && node -v && ls node_modules/.bin/ | grep -E "mprocs|ultracite|husky"`
Expected: pnpm 10.34.4 / node v22.22.3，且能看到 `mprocs`、`ultracite`、`husky` 三个 bin

Run: `pnpm lint`
Expected: 退出码 0（无文件可查时 biome 空跑通过）

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "chore: 根工作区骨架（pnpm workspace + ultracite + husky）"
```

---

### Task 2: shared-types 包

**Files:**
- Create: `packages/shared-types/package.json`、`packages/shared-types/tsconfig.json`、`packages/shared-types/src/index.ts`、`packages/shared-types/src/index.test.ts`

**Interfaces:**
- Produces（全项目契约，后续所有 Task 引用）:
  - `Result<T> = { code: number; message: string; data: T }`
  - `PageQuery`、`PageResult<T>`
  - `UserRole = 'user' | 'admin'`、`USER_ROLES: readonly ['user', 'admin']`
  - `LoginRequest`、`LoginResponse = { accessToken: string; user: RequestUser }`
  - `RequestUser = { userId: string; email: string; role: UserRole }`
  - `HealthResponse`
  - 包入口：`@fsai/shared-types`（CJS dist，`main: dist/index.js`）

- [ ] **Step 1: 写 `packages/shared-types/package.json`**

```json
{
  "name": "@fsai/shared-types",
  "version": "1.0.0",
  "private": true,
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc --noEmit -p tsconfig.json",
    "test": "vitest run",
    "lint": "ultracite check",
    "format": "ultracite fix"
  },
  "devDependencies": {
    "typescript": "^5.9.0",
    "vitest": "^4.1.10"
  }
}
```

注意：**不放 `"type": "module"`**——NestJS 以 CJS require 此包，CJS dist 兼容三端。

- [ ] **Step 2: 写 `packages/shared-types/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "rootDir": "src",
    "noEmit": false
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 写测试 `packages/shared-types/src/index.test.ts`**

```ts
import { describe, expect, it } from 'vitest'
import { USER_ROLES, type Result, type UserRole } from './index'

describe('shared-types', () => {
  it('USER_ROLES 包含 user 与 admin', () => {
    expect(USER_ROLES).toEqual(['user', 'admin'])
  })

  it('Result 结构可被赋值（编译期 + 运行期冒烟）', () => {
    const ok: Result<string> = { code: 0, message: 'success', data: 'hello' }
    expect(ok.data).toBe('hello')
  })

  it('UserRole 类型收窄正确', () => {
    const role: UserRole = 'admin'
    expect(USER_ROLES).toContain(role)
  })
})
```

- [ ] **Step 4: 运行测试确认失败（文件尚未实现）**

Run: `cd packages/shared-types && pnpm install && pnpm test`
Expected: FAIL（找不到 `./index` 或 USER_ROLES 未导出）

- [ ] **Step 5: 写实现 `packages/shared-types/src/index.ts`**

```ts
/** 统一响应包装 */
export interface Result<T = unknown> {
  code: number
  message: string
  data: T
}

/** 分页查询 */
export interface PageQuery {
  page: number
  pageSize: number
}

/** 分页响应 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** 用户角色 */
export type UserRole = 'user' | 'admin'

export const USER_ROLES = ['user', 'admin'] as const

/** 登录请求 */
export interface LoginRequest {
  email: string
  password: string
}

/** 登录响应（auth 包签名与前端存储的最小集合） */
export interface LoginResponse {
  accessToken: string
  user: RequestUser
}

/** req.user 挂载的认证身份 */
export interface RequestUser {
  userId: string
  email: string
  role: UserRole
}

/** /api/health 响应体（Result<T> 的 data 部分） */
export interface HealthResponse {
  status: 'ok' | 'error'
  info: Record<string, { status: 'up' | 'down' }>
  error?: Record<string, { status: 'up' | 'down' }>
}
```

- [ ] **Step 6: 测试通过**

Run: `pnpm test && pnpm build`
Expected: 3 个测试 PASS；`dist/index.js`、`dist/index.d.ts` 生成

Run: `cd ../.. && pnpm lint`
Expected: 退出码 0

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(shared-types): 契约类型包（Result/Login/UserRole/分页）"
```

---

### Task 3: 基础设施 docker-compose 与多环境 env

**Files:**
- Create: `env/docker-compose.infra.yml`、`env/.env-backend.js`、`env/.env-backend.js.example`

**Interfaces:**
- Produces: `pnpm docker:up` 起的 mysql(5452, user=fsai, db=fsai, utf8mb4) + redis(6392)；env-cmd 环境名 `DEV` / `TEST` / `PROD`，变量名见 Global Constraints

- [ ] **Step 1: 写 `env/docker-compose.infra.yml`**

```yaml
services:
  mysql:
    image: mysql:8
    container_name: fsai-mysql
    command:
      - --character-set-server=utf8mb4
      - --collation-server=utf8mb4_unicode_ci
    environment:
      MYSQL_ROOT_PASSWORD: fsai_dev_root_password
      MYSQL_USER: fsai
      MYSQL_PASSWORD: fsai_dev_password
      MYSQL_DATABASE: fsai
    ports:
      - '5452:3306'
    volumes:
      - fsai-mysql-data:/var/lib/mysql
    healthcheck:
      test:
        [
          'CMD-SHELL',
          'mysqladmin ping -h 127.0.0.1 -ufsai -pfsai_dev_password --silent',
        ]
      interval: 5s
      timeout: 3s
      retries: 20

  redis:
    image: redis:7-alpine
    container_name: fsai-redis
    ports:
      - '6392:6379'
    volumes:
      - fsai-redis-data:/data

volumes:
  fsai-mysql-data:
  fsai-redis-data:
```

注意：MySQL 首次初始化数据目录较慢（约 20-30s），healthcheck retries 给到 20；`docker ps` 看到 `(healthy)` 前不要执行后续验证。

- [ ] **Step 2: 写 `env/.env-backend.js`（dev 默认值，git 忽略 .env 但此文件入库——仅本地开发密码，生产值由 compose 注入）**

```js
module.exports = {
  DEV: {
    PORT: '8101',
    DB_HOST: 'localhost',
    DB_PORT: '5452',
    DB_USERNAME: 'fsai',
    DB_PASSWORD: 'fsai_dev_password',
    DB_DATABASE: 'fsai',
    JWT_SECRET: 'fsai-dev-jwt-secret-change-me',
    JWT_EXPIRES_IN: '2h',
    ADMIN_EMAIL: 'admin@fsai.dev',
    ADMIN_PASSWORD: 'admin123456',
  },
  TEST: {
    PORT: '8102',
    DB_HOST: 'localhost',
    DB_PORT: '5452',
    DB_USERNAME: 'fsai',
    DB_PASSWORD: 'fsai_dev_password',
    DB_DATABASE: 'fsai_test',
    JWT_SECRET: 'fsai-test-jwt-secret',
    JWT_EXPIRES_IN: '2h',
    ADMIN_EMAIL: 'admin@fsai.dev',
    ADMIN_PASSWORD: 'admin123456',
  },
  PROD: {
    PORT: '8101',
    DB_HOST: 'mysql',
    DB_PORT: '3306',
    DB_USERNAME: 'fsai',
    DB_PASSWORD: 'change-me-in-compose',
    DB_DATABASE: 'fsai',
    JWT_SECRET: 'change-me-in-compose',
    JWT_EXPIRES_IN: '2h',
    ADMIN_EMAIL: 'admin@fsai.dev',
    ADMIN_PASSWORD: 'change-me-in-compose',
  },
}
```

- [ ] **Step 3: 启动基础设施并验证**

Run: `pnpm docker:up && sleep 20 && docker ps --format '{{.Names}} {{.Status}}'`
Expected: `fsai-mysql ... (healthy)` 与 `fsai-redis ... Up`（MySQL 未 healthy 就再等 20s 重查）

Run: `docker exec fsai-mysql mysqladmin ping -h 127.0.0.1 -ufsai -pfsai_dev_password --silent`
Expected: `mysqld is alive`（退出码 0）

- [ ] **Step 4: Commit**

```bash
git add env/
git commit -m "chore: 本地基础设施（mysql:5452 + redis:6392）与多环境变量"
```

---

### Task 4: service-app 骨架（启动 + health + common 层）

**Files:**
- Create: `packages/service-app/package.json`、`nest-cli.json`、`tsconfig.json`、`tsconfig.build.json`
- Create: `src/main.ts`、`src/app.module.ts`
- Create: `src/common/transform.interceptor.ts`、`src/common/http-exception.filter.ts`、`src/common/typeorm.config-factory.ts`
- Create: `src/health/health.module.ts`、`src/health/health.controller.ts`
- Create: `src/data-source.ts`
- Test: `src/common/transform.interceptor.spec.ts`

**Interfaces:**
- Consumes: `@fsai/shared-types`（Task 2 的 `Result`）
- Produces:
  - `TransformInterceptor`（APP_INTERCEPTOR，成功值 → `{ code: 0, message: 'success', data }`）
  - `HttpExceptionFilter`（APP_FILTER，异常 → `{ code: <httpStatus>, message, data: null }`）
  - `typeOrmConfigFactory(configService): TypeOrmModuleOptions`
  - `GET /api/health`（Public）→ `Result<HealthResponse>`

- [ ] **Step 1: 写 `packages/service-app/package.json`**

```json
{
  "name": "@fsai/service-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "nest build",
    "start:dev": "env-cmd -e DEV -f ../../env/.env-backend.js nest start --watch",
    "start:test": "env-cmd -e TEST -f ../../env/.env-backend.js nest start --watch",
    "start:prod": "node dist/main.js",
    "migration:run": "env-cmd -e DEV -f ../../env/.env-backend.js typeorm-ts-node-commonjs migration:run -d src/data-source.ts",
    "migration:revert": "env-cmd -e DEV -f ../../env/.env-backend.js typeorm-ts-node-commonjs migration:revert -d src/data-source.ts",
    "seed:admin": "env-cmd -e DEV -f ../../env/.env-backend.js ts-node src/scripts/seed-admin.ts",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "lint": "ultracite check",
    "format": "ultracite fix"
  },
  "dependencies": {
    "@fsai/shared-types": "workspace:*",
    "@nestjs/common": "^10.4.0",
    "@nestjs/config": "^3.3.0",
    "@nestjs/core": "^10.4.0",
    "@nestjs/platform-express": "^10.4.0",
    "@nestjs/swagger": "^7.4.0",
    "@nestjs/terminus": "^10.2.3",
    "@nestjs/throttler": "^6.5.0",
    "@nestjs/typeorm": "^10.0.2",
    "bcryptjs": "^3.0.3",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.2",
    "env-cmd": "^11.0.0",
    "mysql2": "^3.22.0",
    "reflect-metadata": "^0.2.0",
    "rxjs": "^7.8.1",
    "typeorm": "^0.3.28"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.4.0",
    "@nestjs/schematics": "^10.2.0",
    "@nestjs/testing": "^10.4.0",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.0",
    "@types/node": "^22.0.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.0",
    "ts-node": "^10.9.2",
    "tsx": "^4.21.0",
    "typescript": "^5.9.0"
  },
  "jest": {
    "moduleFileExtensions": ["js", "json", "ts"],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "transform": { "^.+\\.(t|j)s$": "ts-jest" },
    "testEnvironment": "node"
  }
}
```

- [ ] **Step 2: 写 `nest-cli.json`、`tsconfig.json`、`tsconfig.build.json`**

`nest-cli.json`：

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": { "deleteOutDir": true }
}
```

`tsconfig.json`：

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "./dist",
    "baseUrl": "./"
  },
  "include": ["src"]
}
```

`tsconfig.build.json`：

```json
{
  "extends": "./tsconfig.json",
  "exclude": ["node_modules", "dist", "**/*.spec.ts", "src/migrations", "src/scripts"]
}
```

- [ ] **Step 3: 写先失败的测试 `src/common/transform.interceptor.spec.ts`**

```ts
import { CallHandler, ExecutionContext } from '@nestjs/common'
import { of } from 'rxjs'
import { TransformInterceptor } from './transform.interceptor'

describe('TransformInterceptor', () => {
  it('把成功值包装为 Result{code:0}', (done) => {
    const interceptor = new TransformInterceptor()
    const ctx = {} as ExecutionContext
    const next: CallHandler = { handle: () => of({ foo: 1 }) }

    interceptor.intercept(ctx, next).subscribe({
      next: (value) => {
        expect(value).toEqual({ code: 0, message: 'success', data: { foo: 1 } })
        done()
      },
    })
  })
})
```

- [ ] **Step 4: 运行确认失败**

Run: `cd packages/service-app && pnpm install && pnpm test`
Expected: FAIL（`transform.interceptor.ts` 不存在）

- [ ] **Step 5: 写 `src/common/transform.interceptor.ts`**

```ts
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { map, Observable } from 'rxjs'
import type { Result } from '@fsai/shared-types'

/** 成功响应统一包装为 Result<T> */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Result<T>> {
  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<Result<T>> {
    return next.handle().pipe(map((data) => ({ code: 0, message: 'success', data })))
  }
}
```

- [ ] **Step 6: 写 `src/common/http-exception.filter.ts`**

```ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import type { Response } from 'express'
import type { Result } from '@fsai/shared-types'

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name)

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    const isHttp = exception instanceof HttpException
    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR
    const payload = isHttp ? exception.getResponse() : undefined
    const message =
      typeof payload === 'string'
        ? payload
        : payload && typeof payload === 'object' && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : '服务器内部错误'

    if (status >= 500) {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception))
    }
    const body: Result<null> = { code: status, message, data: null }
    res.status(status).json(body)
  }
}
```

- [ ] **Step 7: 写 `src/common/typeorm.config-factory.ts`**

```ts
import { Injectable } from '@nestjs/common'
import type { ConfigService } from '@nestjs/config'
import type { TypeOrmModuleOptions } from '@nestjs/typeorm'

@Injectable()
export class TypeOrmConfigFactory {
  create(config: ConfigService): TypeOrmModuleOptions {
    return {
      type: 'mysql',
      charset: 'utf8mb4_unicode_ci',
      host: config.get<string>('DB_HOST', 'localhost'),
      port: config.get<number>('DB_PORT', 5452),
      username: config.get<string>('DB_USERNAME', 'fsai'),
      password: config.get<string>('DB_PASSWORD', ''),
      database: config.get<string>('DB_DATABASE', 'fsai'),
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/../migrations/*{.ts,.js}'],
      synchronize: false,
      logging: false,
    }
  }
}
```

- [ ] **Step 8: 写 `src/health/health.controller.ts` 与 `src/health/health.module.ts`**

`health.controller.ts`：

```ts
import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus'
import { Public } from '../auth/jwt-auth.guard'

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database', { timeout: 2000 }),
    ])
  }
}
```

`health.module.ts`：

```ts
import { Module } from '@nestjs/common'
import { TerminusModule } from '@nestjs/terminus'
import { HealthController } from './health.controller'

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
})
export class HealthModule {}
```

注意：此处引用了 Task 6 才创建的 `Public` 装饰器。为让本 Task 独立可运行，先在本 Task 创建 `src/auth/` 的最小占位（仅两个纯装饰器文件，无 Nest 模块），Task 6 再补齐其余文件：

`src/auth/jwt-auth.guard.ts`（本 Task 仅写入 Public 部分）：

```ts
import { SetMetadata } from '@nestjs/common'

export const PUBLIC_KEY = 'isPublic'

/** 标注接口为公开，跳过 JWT 验证 */
export const Public = () => SetMetadata(PUBLIC_KEY, true)
```

`src/auth/roles.decorator.ts`：

```ts
import { SetMetadata } from '@nestjs/common'
import type { UserRole } from '@fsai/shared-types'

export const ROLES_KEY = 'roles'

/** 标注接口所需角色；不加 = 所有登录用户可访问 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles)
```

- [ ] **Step 9: 写 `src/app.module.ts`**

```ts
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TypeOrmConfigFactory } from './common/typeorm.config-factory'
import { TransformInterceptor } from './common/transform.interceptor'
import { HttpExceptionFilter } from './common/http-exception.filter'
import { HealthModule } from './health/health.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => new TypeOrmConfigFactory().create(config),
    }),
    HealthModule,
  ],
  providers: [
    { provide: 'APP_FILTER', useClass: HttpExceptionFilter },
    { provide: 'APP_INTERCEPTOR', useClass: TransformInterceptor },
  ],
})
export class AppModule {}
```

- [ ] **Step 10: 写 `src/main.ts`**

```ts
import 'reflect-metadata'
import { Logger, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('api')
  app.enableCors({ origin: ['http://localhost:10001', 'http://localhost:3000'] })
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  )

  const swagger = new DocumentBuilder()
    .setTitle('full-stack-ai API')
    .setDescription('全栈模板后端接口')
    .setVersion('1.0')
    .addBearerAuth()
    .build()
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger))

  const port = process.env.PORT ?? 8101
  await app.listen(port)
  new Logger('Bootstrap').log(`service-app 已启动: http://localhost:${port}/api`)
}
void bootstrap()
```

- [ ] **Step 11: 写 `src/data-source.ts`（typeorm CLI 迁移用，读 process.env）**

```ts
import 'reflect-metadata'
import { DataSource } from 'typeorm'

export default new DataSource({
  type: 'mysql',
  charset: 'utf8mb4_unicode_ci',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5452),
  username: process.env.DB_USERNAME ?? 'fsai',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'fsai',
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
})
```

- [ ] **Step 12: 测试 + 启动验证（需要 Task 3 的 mysql 已 up）**

Run: `pnpm test`
Expected: TransformInterceptor 测试 PASS

Run: `cd ../.. && pnpm build:shared && cd packages/service-app && pnpm start:dev`（后台或另一终端）
Expected: 日志 `service-app 已启动: http://localhost:8101/api`

Run: `curl -s http://localhost:8101/api/health`
Expected: `{"code":0,"message":"success","data":{"status":"ok","info":{"database":{"status":"up"}},...}}`

Run: `curl -s http://localhost:8101/api/docs -o /dev/null -w '%{http_code}'`
Expected: `200`（swagger UI）

验证后停掉 watch 进程。

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat(service-app): NestJS 骨架——统一响应/异常过滤/TypeORM 配置/健康检查/Swagger"
```

---

### Task 5: users 模块 + migration + admin 种子

**Files:**
- Create: `src/users/users.module.ts`、`src/users/users.service.ts`、`src/users/entities/user.entity.ts`
- Create: `src/migrations/1755300000001-CreateUsers.ts`
- Create: `src/scripts/seed-admin.ts`
- Modify: `src/app.module.ts`（引入 UsersModule）

**Interfaces:**
- Consumes: `@fsai/shared-types`（`UserRole`）
- Produces:
  - `User` 实体：`id(uuid)` `name` `email(unique)` `passwordHash(select:false)` `role` `createdAt`
  - `UsersService.findByEmailWithHash(email): Promise<User | null>`（含 passwordHash，仅供 Auth 用）
  - `pnpm migration:run` / `pnpm seed:admin` 可重复执行

- [ ] **Step 1: 写 `src/users/entities/user.entity.ts`**

```ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm'
import type { UserRole } from '@fsai/shared-types'

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 100 })
  name: string

  @Column({ unique: true, length: 200 })
  email: string

  /** bcrypt 哈希；select:false 防止默认查询泄漏 */
  @Column({ name: 'password_hash', select: false, length: 100 })
  passwordHash: string

  @Column({ type: 'enum', enum: ['user', 'admin'], default: 'user' })
  role: UserRole

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date
}
```

- [ ] **Step 2: 写 `src/users/users.service.ts` 与 `src/users/users.module.ts`**

`users.service.ts`：

```ts
import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from './entities/user.entity'

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  /** 含 passwordHash，仅供 AuthService 登录校验使用 */
  async findByEmailWithHash(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne()
  }
}
```

`users.module.ts`：

```ts
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { User } from './entities/user.entity'
import { UsersService } from './users.service'

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

- [ ] **Step 3: 写 migration `src/migrations/1755300000001-CreateUsers.ts`**

```ts
import type { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateUsers1755300000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` char(36) NOT NULL PRIMARY KEY,
        \`name\` varchar(100) NOT NULL,
        \`email\` varchar(200) NOT NULL UNIQUE,
        \`password_hash\` varchar(100) NOT NULL,
        \`role\` enum('user', 'admin') NOT NULL DEFAULT 'user',
        \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE \`users\`')
  }
}
```

说明：MySQL 无 `gen_random_uuid()` 与独立 enum 类型——`id` 用 `char(36)`（uuid 由 TypeORM 应用层生成后写入），`role` 用内联 `enum(...)` 列，`created_at` 用 `timestamp(6)` + `CURRENT_TIMESTAMP(6)`（与 `@CreateDateColumn` 在 MySQL 上的映射一致）。

- [ ] **Step 4: 写 `src/scripts/seed-admin.ts`（幂等）**

```ts
import bcrypt from 'bcryptjs'
import { User } from '../users/entities/user.entity'
import dataSource from '../data-source'

async function main() {
  await dataSource.initialize()
  const repo = dataSource.getRepository(User)
  const email = process.env.ADMIN_EMAIL ?? 'admin@fsai.dev'
  const exists = await repo.findOneBy({ email })
  if (exists) {
    console.log(`admin 已存在: ${email}，跳过`)
    return
  }
  await repo.insert({
    name: 'Admin',
    email,
    passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD ?? 'admin123456', 10),
    role: 'admin',
  })
  console.log(`admin 已创建: ${email}`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => void dataSource.destroy())
```

- [ ] **Step 5: `src/app.module.ts` 增加 UsersModule**

在 `imports` 数组的 `HealthModule` 后追加：

```ts
import { UsersModule } from './users/users.module'
```

```ts
    UsersModule,
```

- [ ] **Step 6: 执行迁移与种子并验证**

Run: `pnpm migration:run`
Expected: `CreateUsers1755300000001 executed`

Run: `pnpm seed:admin`
Expected: `admin 已创建: admin@fsai.dev`

Run: `docker exec fsai-mysql mysql -ufsai -pfsai_dev_password fsai -e "SELECT email, role FROM users;"`
Expected: 一行 `admin@fsai.dev | admin`

Run: `pnpm seed:admin`（再次执行）
Expected: `admin 已存在 ... 跳过`（幂等）

Run: `pnpm typecheck`
Expected: 退出码 0

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(service-app): users 模块 + migration + admin 幂等种子"
```

---

### Task 6: auth 模块（JWT + RBAC + 限流）

**Files:**
- Create: `src/auth/auth.module.ts`、`src/auth/auth.controller.ts`、`src/auth/auth.service.ts`、`src/auth/jwt.strategy.ts`
- Create: `src/auth/dto/login.dto.ts`
- Modify: `src/auth/jwt-auth.guard.ts`（补全 JwtAuthGuard 类）
- Create: `src/auth/roles.guard.ts`
- Modify: `src/app.module.ts`（ThrottlerModule + APP_GUARD ×2）
- Test: `src/auth/auth.service.spec.ts`

**Interfaces:**
- Consumes: Task 5 `UsersService.findByEmailWithHash`；Task 1 env（`JWT_SECRET`/`JWT_EXPIRES_IN`）；Task 2 `LoginRequest`/`LoginResponse`/`RequestUser`
- Produces:
  - `POST /api/auth/login`（Public，限流 5次/60s）→ `Result<LoginResponse>`
  - `GET /api/auth/profile`（需登录）→ `Result<RequestUser>`
  - `JwtAuthGuard`（全局，支持 `@Public()`）、`RolesGuard`（全局，支持 `@Roles()`）
  - `JwtStrategy.validate(payload) -> RequestUser`

- [ ] **Step 1: 写先失败的测试 `src/auth/auth.service.spec.ts`**

```ts
import { UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import bcrypt from 'bcryptjs'
import { AuthService } from './auth.service'
import { UsersService } from '../users/users.service'

describe('AuthService', () => {
  let service: AuthService
  let users: { findByEmailWithHash: jest.Mock }
  let jwt: { signAsync: jest.Mock }

  beforeEach(() => {
    users = { findByEmailWithHash: jest.fn() }
    jwt = { signAsync: jest.fn().mockResolvedValue('token-abc') }
    service = new AuthService(users as unknown as UsersService, jwt as unknown as JwtService)
  })

  it('密码正确时返回 accessToken 与 user', async () => {
    users.findByEmailWithHash.mockResolvedValue({
      id: 'u1',
      email: 'admin@fsai.dev',
      role: 'admin',
      name: 'Admin',
      passwordHash: bcrypt.hashSync('admin123456', 4),
    })
    const res = await service.login({ email: 'admin@fsai.dev', password: 'admin123456' })
    expect(res.accessToken).toBe('token-abc')
    expect(res.user).toEqual({ userId: 'u1', email: 'admin@fsai.dev', role: 'admin' })
  })

  it('密码错误时抛 401 且不泄漏具体原因', async () => {
    users.findByEmailWithHash.mockResolvedValue({
      id: 'u1',
      email: 'admin@fsai.dev',
      role: 'admin',
      passwordHash: bcrypt.hashSync('right-pass', 4),
    })
    await expect(
      service.login({ email: 'admin@fsai.dev', password: 'wrong-pass' }),
    ).rejects.toThrow(new UnauthorizedException('邮箱或密码错误'))
  })

  it('用户不存在时同样抛「邮箱或密码错误」', async () => {
    users.findByEmailWithHash.mockResolvedValue(null)
    await expect(
      service.login({ email: 'nobody@fsai.dev', password: 'whatever1' }),
    ).rejects.toThrow('邮箱或密码错误')
  })
})
```

- [ ] **Step 2: 运行确认失败**

Run: `pnpm test`
Expected: FAIL（`auth.service.ts` 不存在）

- [ ] **Step 3: 写 `src/auth/dto/login.dto.ts`**

```ts
import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MinLength } from 'class-validator'

export class LoginDto implements LoginRequest {}
```

上面是错误示例——DTO 需要真实字段与装饰器（class-validator 装饰器不能继承接口）：

```ts
import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsString, MinLength } from 'class-validator'

export class LoginDto {
  @ApiProperty({ example: 'admin@fsai.dev' })
  @IsEmail()
  email: string

  @ApiProperty({ example: 'admin123456' })
  @IsString()
  @MinLength(6)
  password: string
}
```

（实现时只保留第二段正确版本。）

- [ ] **Step 4: 写 `src/auth/auth.service.ts`**

```ts
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import bcrypt from 'bcryptjs'
import type { LoginResponse, UserRole } from '@fsai/shared-types'
import { UsersService } from '../users/users.service'
import type { LoginDto } from './dto/login.dto'

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.users.findByEmailWithHash(dto.email)
    const ok =
      user !== null && bcrypt.compareSync(dto.password, user.passwordHash)
    if (!ok) {
      throw new UnauthorizedException('邮箱或密码错误')
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role satisfies UserRole,
    })
    return {
      accessToken,
      user: { userId: user.id, email: user.email, role: user.role },
    }
  }
}
```

- [ ] **Step 5: 写 `src/auth/jwt.strategy.ts`**

```ts
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import type { RequestUser, UserRole } from '@fsai/shared-types'

export interface JwtPayload {
  sub: string
  email: string
  role: UserRole
  iat?: number
  exp?: number
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'fsai-dev-jwt-secret-change-me'),
    })
  }

  /** Passport 校验通过后挂载到 req.user */
  validate(payload: JwtPayload): RequestUser {
    return { userId: payload.sub, email: payload.email, role: payload.role }
  }
}
```

- [ ] **Step 6: 补全 `src/auth/jwt-auth.guard.ts`（在既有 Public 代码后追加类）**

```ts
import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AuthGuard } from '@nestjs/passport'

export const PUBLIC_KEY = 'isPublic'

/** 标注接口为公开，跳过 JWT 验证 */
export const Public = () => SetMetadata(PUBLIC_KEY, true)

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super()
  }

  canActivate(ctx: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ])
    if (isPublic) return true
    return super.canActivate(ctx)
  }

  handleRequest(_err: unknown, user: unknown) {
    if (!user) {
      throw new UnauthorizedException('请先登录，或 Token 已过期')
    }
    return user
  }
}
```

注意：`Public` 仍用 `SetMetadata`，文件头部需同时 import `SetMetadata`。即最终文件头两行为：

```ts
import { ExecutionContext, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
```

- [ ] **Step 7: 写 `src/auth/roles.guard.ts`**

```ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { RequestUser } from '@fsai/shared-types'
import { ROLES_KEY } from './roles.decorator'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [ctx.getHandler(), ctx.getClass()],
    )
    if (!requiredRoles || requiredRoles.length === 0) return true

    const request = ctx.switchToHttp().getRequest<{ user?: RequestUser }>()
    const user = request.user
    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        `此接口需要 [${requiredRoles.join(', ')}] 角色权限`,
      )
    }
    return true
  }
}
```

- [ ] **Step 8: 写 `src/auth/auth.controller.ts`**

```ts
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import type { RequestUser } from '@fsai/shared-types'
import type { Request } from 'express'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { Public } from './jwt-auth.guard'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** 登录是暴力破解高危入口，单独收紧限流：5 次/60s */
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录', description: '返回 accessToken 与用户信息' })
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto)
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '当前登录用户信息（鉴权链路演示）' })
  @Get('profile')
  profile(@Req() req: Request & { user: RequestUser }): RequestUser {
    return req.user
  }
}
```

- [ ] **Step 9: 写 `src/auth/auth.module.ts`**

```ts
import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { PassportModule } from '@nestjs/passport'
import { UsersModule } from '../users/users.module'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { JwtStrategy } from './jwt.strategy'

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET', 'fsai-dev-jwt-secret-change-me'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN', '2h') },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
```

- [ ] **Step 10: 更新 `src/app.module.ts`**

完整替换为：

```ts
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { TypeOrmModule } from '@nestjs/typeorm'
import { TypeOrmConfigFactory } from './common/typeorm.config-factory'
import { TransformInterceptor } from './common/transform.interceptor'
import { HttpExceptionFilter } from './common/http-exception.filter'
import { AuthModule } from './auth/auth.module'
import { JwtAuthGuard } from './auth/jwt-auth.guard'
import { RolesGuard } from './auth/roles.guard'
import { HealthModule } from './health/health.module'
import { UsersModule } from './users/users.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => new TypeOrmConfigFactory().create(config),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    HealthModule,
    UsersModule,
    AuthModule,
  ],
  providers: [
    { provide: 'APP_FILTER', useClass: HttpExceptionFilter },
    { provide: 'APP_INTERCEPTOR', useClass: TransformInterceptor },
    // 顺序：先认证，后鉴权
    { provide: 'APP_GUARD', useClass: JwtAuthGuard },
    { provide: 'APP_GUARD', useClass: ThrottlerGuard },
    { provide: 'APP_GUARD', useClass: RolesGuard },
  ],
})
export class AppModule {}
```

- [ ] **Step 11: 测试通过**

Run: `pnpm test`
Expected: AuthService 3 个用例 + TransformInterceptor 用例全部 PASS

- [ ] **Step 12: 启动并验证鉴权链路（四种场景）**

Run: `pnpm start:dev`（后台），等待启动日志后：

```bash
# 场景1：未带 token 访问受保护接口 → 401
curl -s http://localhost:8101/api/auth/profile
# 期望: {"code":401,"message":"请先登录，或 Token 已过期","data":null}

# 场景2：正确凭证登录 → 200 + accessToken
curl -s -X POST http://localhost:8101/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@fsai.dev","password":"admin123456"}'
# 期望: {"code":0,"message":"success","data":{"accessToken":"eyJ...","user":{"userId":"...","email":"admin@fsai.dev","role":"admin"}}}

# 场景3：带 token 访问 → 200
TOKEN=<用场景2返回的 accessToken>
curl -s http://localhost:8101/api/auth/profile -H "Authorization: Bearer $TOKEN"
# 期望: {"code":0,"message":"success","data":{"userId":"...","email":"admin@fsai.dev","role":"admin"}}

# 场景4：Public 接口无需 token → 200
curl -s http://localhost:8101/api/health | head -c 120
# 期望: {"code":0,"message":"success","data":{"status":"ok",...

# 场景5：连续 6 次错误登录 → 第 6 次起 429
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "%{http_code} " -X POST http://localhost:8101/api/auth/login \
    -H 'Content-Type: application/json' -d '{"email":"x@fsai.dev","password":"wrong12"}'
done
# 期望: 401 401 401 401 401 429
```

验证后停掉 watch 进程。

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat(service-app): JWT 鉴权——bcrypt 登录/@Public/@Roles RBAC/登录限流"
```

---

### Task 7: fe-admin（Rsbuild + React 18 + antd 6）

**Files:**
- Create: `packages/fe-admin/package.json`、`rsbuild.config.ts`、`tsconfig.json`
- Create: `src/index.tsx`、`src/App.tsx`、`src/router.tsx`
- Create: `src/api/client.ts`、`src/api/result.ts`、`src/api/auth.ts`
- Create: `src/stores/auth.ts`
- Create: `src/components/AdminLayout.tsx`、`src/components/RequireAuth.tsx`
- Create: `src/pages/Login.tsx`、`src/pages/Home.tsx`、`src/pages/Health.tsx`
- Test: `src/api/result.test.ts`

**Interfaces:**
- Consumes: `POST /api/auth/login`、`GET /api/auth/profile`、`GET /api/health`（Task 6/4）；`@fsai/shared-types`
- Produces: dev server `http://localhost:10001`；`/api` 代理到 `:8101`

- [ ] **Step 1: 写 `packages/fe-admin/package.json`**

```json
{
  "name": "@fsai/fe-admin",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "rsbuild dev",
    "build": "rsbuild build",
    "preview": "rsbuild preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "lint": "ultracite check",
    "format": "ultracite fix"
  },
  "dependencies": {
    "@fsai/shared-types": "workspace:*",
    "@rsbuild/core": "^2.1.13",
    "@rsbuild/plugin-react": "^2.1.0",
    "@tanstack/react-query": "^5.101.4",
    "antd": "^6.6.0",
    "axios": "^1.13.5",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router-dom": "^7.18.2",
    "zustand": "^5.0.15"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "typescript": "^5.9.0",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: 写 `rsbuild.config.ts`（端口 10001，代理 /api）**

```ts
import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

export default defineConfig({
  plugins: [pluginReact()],
  source: {
    alias: { '@': './src' },
  },
  html: { title: 'full-stack-ai 管理后台' },
  server: {
    port: 10001,
    proxy: {
      '/api': 'http://localhost:8101',
    },
  },
})
```

- [ ] **Step 3: 写 `tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "types": ["@rsbuild/core/types"],
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  },
  "include": ["src", "rsbuild.config.ts"]
}
```

- [ ] **Step 4: 写纯函数与测试（先测后实现）**

`src/api/result.test.ts`：

```ts
import { describe, expect, it } from 'vitest'
import { unwrapResult } from './result'

describe('unwrapResult', () => {
  it('解包 Result 取 data', () => {
    expect(unwrapResult({ code: 0, message: 'success', data: 42 })).toBe(42)
  })

  it('非 0 code 抛业务错误', () => {
    expect(() => unwrapResult({ code: 500, message: '服务器内部错误', data: null })).toThrowError(
      '服务器内部错误',
    )
  })
})
```

Run: `cd packages/fe-admin && pnpm install && pnpm test`
Expected: FAIL（`result.ts` 不存在）

`src/api/result.ts`：

```ts
import type { Result } from '@fsai/shared-types'

/** 从统一响应中取出 data；非 0 code 视为业务错误 */
export function unwrapResult<T>(result: Result<T>): T {
  if (result.code !== 0) {
    throw new Error(result.message)
  }
  return result.data
}
```

Run: `pnpm test`
Expected: PASS

- [ ] **Step 5: 写 `src/stores/auth.ts`（zustand + localStorage 持久化）**

```ts
import { create } from 'zustand'
import type { RequestUser } from '@fsai/shared-types'

const STORAGE_KEY = 'fsai-auth'

interface PersistedAuth {
  token: string | null
  user: RequestUser | null
}

function load(): PersistedAuth {
  try {
    return JSON.parse(globalThis.localStorage.getItem(STORAGE_KEY) ?? '{}') as PersistedAuth
  } catch {
    return { token: null, user: null }
  }
}

interface AuthState extends PersistedAuth {
  setAuth: (token: string, user: RequestUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: load().token,
  user: load().user,
  setAuth: (token, user) => {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
    set({ token, user })
  },
  logout: () => {
    globalThis.localStorage.removeItem(STORAGE_KEY)
    set({ token: null, user: null })
  },
}))
```

- [ ] **Step 6: 写 `src/api/client.ts` 与 `src/api/auth.ts`**

`client.ts`：

```ts
import axios from 'axios'
import type { Result } from '@fsai/shared-types'
import { useAuthStore } from '../stores/auth'

export const http = axios.create({ baseURL: '/api', timeout: 10_000 })

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (error: { response?: { status?: number } }) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      globalThis.location.href = '/login'
    }
    return Promise.reject(error)
  },
)
```

`auth.ts`：

```ts
import type { HealthResponse, LoginRequest, LoginResponse, RequestUser } from '@fsai/shared-types'
import { http } from './client'
import { unwrapResult } from './result'

export const api = {
  login: async (body: LoginRequest): Promise<LoginResponse> => {
    const res = await http.post<LoginResponse>('/auth/login', body)
    // 后端 Result 包装由 axios 泛型放宽，实际响应为 Result<LoginResponse>
    return unwrapResult(res.data as unknown as import('@fsai/shared-types').Result<LoginResponse>)
  },
  profile: async (): Promise<RequestUser> => {
    const res = await http.get<RequestUser>('/auth/profile')
    return unwrapResult(res.data as unknown as import('@fsai/shared-types').Result<RequestUser>)
  },
  health: async (): Promise<HealthResponse> => {
    const res = await http.get<HealthResponse>('/health')
    return unwrapResult(res.data as unknown as import('@fsai/shared-types').Result<HealthResponse>)
  },
}
```

- [ ] **Step 7: 写页面与布局**

`src/components/RequireAuth.tsx`：

```tsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'

export function RequireAuth() {
  const token = useAuthStore((s) => s.token)
  return token ? <Outlet /> : <Navigate to="/login" replace />
}
```

`src/components/AdminLayout.tsx`：

```tsx
import { Layout, Menu, Button, Space, Tag } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'

const items = [
  { key: '/', label: '工作台' },
  { key: '/system/health', label: '系统健康' },
]

export function AdminLayout() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider>
        <div style={{ color: '#fff', padding: 16, fontSize: 16 }}>full-stack-ai</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[pathname]}
          items={items}
          onClick={({ key }) => nav(key)}
        />
      </Layout.Sider>
      <Layout>
        <Layout.Header
          style={{
            background: '#fff',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingInline: 24,
          }}
        >
          <Space>
            <Tag color="blue">{user?.role ?? '-'}</Tag>
            <span>{user?.email ?? '-'}</span>
            <Button
              onClick={() => {
                logout()
                nav('/login')
              }}
            >
              退出
            </Button>
          </Space>
        </Layout.Header>
        <Layout.Content style={{ margin: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
```

`src/pages/Login.tsx`：

```tsx
import { Button, Card, Form, Input, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { api } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

export function Login() {
  const nav = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      const { accessToken, user } = await api.login(values)
      setAuth(accessToken, user)
      nav('/')
    } catch (err) {
      message.error(err instanceof Error ? err.message : '登录失败')
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Card title="full-stack-ai 管理后台" style={{ width: 360 }}>
        <Form onFinish={onFinish} layout="vertical" initialValues={{ email: 'admin@fsai.dev' }}>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="admin@fsai.dev" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}>
            <Input.Password placeholder="admin123456" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            登录
          </Button>
        </Form>
      </Card>
    </div>
  )
}
```

`src/pages/Home.tsx`：

```tsx
import { Card, Typography } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/auth'

export function Home() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: api.health,
    refetchInterval: 10_000,
  })

  return (
    <Card title="工作台">
      <Typography.Paragraph>full-stack-ai 全栈模板已就绪。</Typography.Paragraph>
      <Typography.Paragraph>
        后端状态：
        {isLoading && '检测中…'}
        {isError && '不可用'}
        {data && `${data.status}（database: ${data.info.database?.status ?? 'unknown'}）`}
      </Typography.Paragraph>
    </Card>
  )
}
```

`src/pages/Health.tsx`：

```tsx
import { Card, Descriptions, Tag } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/auth'

const statusTag = (s: 'up' | 'down' | undefined) =>
  s === 'up' ? <Tag color="success">up</Tag> : <Tag color="error">{s ?? 'unknown'}</Tag>

export function Health() {
  const { data } = useQuery({ queryKey: ['health'], queryFn: api.health, refetchInterval: 10_000 })

  return (
    <Card title="系统健康">
      <Descriptions column={1}>
        <Descriptions.Item label="整体状态">
          <Tag color={data?.status === 'ok' ? 'success' : 'error'}>{data?.status ?? '-'}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="数据库">
          {statusTag(data?.info.database?.status)}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  )
}
```

- [ ] **Step 8: 写 `src/router.tsx`、`src/App.tsx`、`src/index.tsx`**

`router.tsx`：

```tsx
import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from './components/AdminLayout'
import { RequireAuth } from './components/RequireAuth'
import { Health } from './pages/Health'
import { Home } from './pages/Home'
import { Login } from './pages/Login'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/system/health', element: <Health /> },
        ],
      },
    ],
  },
])
```

`App.tsx`：

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

const queryClient = new QueryClient()

export default function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  )
}
```

`index.tsx`：

```tsx
import { createRoot } from 'react-dom/client'
import App from './App'

const container = document.getElementById('root')
if (container) {
  createRoot(container).render(<App />)
}
```

`public/index.html` 由 Rsbuild 默认模板生成，无需手写；如需自定义再建 `src/index.html`。

- [ ] **Step 9: 验证（service-app 需在 8101 运行）**

Run: `pnpm typecheck`
Expected: 退出码 0

Run: `pnpm test`
Expected: unwrapResult 2 个用例 PASS

Run: `pnpm dev`（后台），等编译完成：
- 打开 `http://localhost:10001` → 自动跳转 `/login`
- 用 `admin@fsai.dev` / `admin123456` 登录 → 进入工作台，后端状态显示 `ok`
- 访问「系统健康」页 → 整体状态 up、数据库 up
- 点「退出」→ 回到登录页

Run: `curl -s -o /dev/null -w '%{http_code}' http://localhost:10001/api/health`
Expected: `200`（代理生效）

验证后停掉进程。

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat(fe-admin): Rsbuild+antd6 管理后台——登录/RBAC路由守卫/健康页"
```

---

### Task 8: fe-c（Next.js 15 + Tailwind 4 + shadcn 风格组件）

**Files:**
- Create: `packages/fe-c/package.json`、`next.config.ts`、`postcss.config.mjs`、`tsconfig.json`、`components.json`、`.env.local.example`
- Create: `src/app/layout.tsx`、`src/app/globals.css`、`src/app/page.tsx`、`src/app/favicon.ico`（可从 next 模板取任一 ico）
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/button.tsx`、`src/components/ui/card.tsx`
- Create: `public/robots.txt`
- Test: `src/lib/utils.test.ts`

**Interfaces:**
- Consumes: `GET /api/health`（Task 4）；`@fsai/shared-types` 的 `Result`/`HealthResponse`
- Produces: SSR 首页 `http://localhost:3000`，服务端直调后端；`cn()` 工具；shadcn `Button`/`Card`

- [ ] **Step 1: 写 `packages/fe-c/package.json`**

```json
{
  "name": "@fsai/fe-c",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start -p 3000",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "lint": "ultracite check",
    "format": "ultracite fix"
  },
  "dependencies": {
    "@fsai/shared-types": "workspace:*",
    "@radix-ui/react-slot": "^1.2.0",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.544.0",
    "next": "^15.5.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "tailwind-merge": "^3.3.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.1.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.9.0",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: 写 `next.config.ts`、`postcss.config.mjs`、`tsconfig.json`、`.env.local.example`、`components.json`、`public/robots.txt`**

`next.config.ts`：

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
}

export default nextConfig
```

`postcss.config.mjs`：

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

`tsconfig.json`：

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]
}
```

（`next-env.d.ts` 由 `next dev` 首次运行自动生成。）

`.env.local.example`：

```
API_URL=http://localhost:8101
NEXT_PUBLIC_API_URL=http://localhost:8101
```

复制一份为 `.env.local`（已被 .gitignore 忽略）。

`components.json`（供后续 shadcn CLI 增量添加组件）：

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

`public/robots.txt`：

```
User-agent: *
Allow: /
```

- [ ] **Step 3: 写先失败的测试 `src/lib/utils.test.ts`**

```ts
import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('合并类名并去重冲突', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('条件类名', () => {
    expect(cn('a', false && 'b', true && 'c')).toBe('a c')
  })
})
```

Run: `cd packages/fe-c && pnpm install && pnpm test`
Expected: FAIL（`utils.ts` 不存在）

`src/lib/utils.ts`：

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

Run: `pnpm test`
Expected: PASS

- [ ] **Step 4: 写 `src/app/globals.css`（Tailwind 4 + shadcn 变量，精简版）**

```css
@import 'tailwindcss';

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --radius-lg: var(--radius);
}

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --border: oklch(0.922 0 0);
  --radius: 0.625rem;
}

body {
  background: var(--background);
  color: var(--foreground);
}
```

- [ ] **Step 5: 写 `src/components/ui/button.tsx` 与 `src/components/ui/card.tsx`（shadcn 标准实现）**

`button.tsx`：

```tsx
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border border-border bg-background hover:bg-muted',
        ghost: 'hover:bg-muted',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
```

`card.tsx`：

```tsx
import type * as React from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-lg border border-border bg-card text-card-foreground shadow-sm', className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('font-semibold leading-none tracking-tight', className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6 pt-0', className)} {...props} />
}
```

- [ ] **Step 6: 写 `src/app/layout.tsx` 与 `src/app/page.tsx`（SSR 调后端）**

`layout.tsx`：

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'full-stack-ai',
  description: 'C 端演示（Next.js 15 + shadcn/ui）',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
```

`page.tsx`：

```tsx
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { HealthResponse, Result } from '@fsai/shared-types'

async function getHealth(): Promise<Result<HealthResponse> | null> {
  try {
    const res = await fetch(`${process.env.API_URL ?? 'http://localhost:8101'}/api/health`, {
      cache: 'no-store',
    })
    return (await res.json()) as Result<HealthResponse>
  } catch {
    return null
  }
}

export default async function Home() {
  const health = await getHealth()
  const ok = health?.data.status === 'ok'
  const db = health?.data.info.database?.status

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-2xl font-bold">full-stack-ai · C 端</h1>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>服务端渲染 · 后端健康状态</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            API 状态：
            <span className={ok ? 'text-green-600' : 'text-red-600'}>
              {ok ? ' ok' : ' 不可用'}
            </span>
          </p>
          <p>
            数据库：
            <span className={db === 'up' ? 'text-green-600' : 'text-red-600'}>
              {db === 'up' ? ' up' : ' unknown'}
            </span>
          </p>
        </CardContent>
      </Card>
      <Button variant="outline" asChild>
        <a href="http://localhost:10002">查看项目文档</a>
      </Button>
    </main>
  )
}
```

- [ ] **Step 7: 验证（service-app 需在 8101 运行）**

Run: `pnpm typecheck && pnpm test`
Expected: 均通过

Run: `pnpm dev`（后台），打开 `http://localhost:3000`
Expected: 页面显示「API 状态：ok」「数据库：up」（SSR 直调后端成功）

Run: `curl -s http://localhost:3000 | grep -o 'API 状态'`
Expected: 输出 `API 状态`（HTML 已含服务端渲染内容）

验证后停掉进程。

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(fe-c): Next15+Tailwind4+shadcn 风格组件，SSR 健康状态页"
```

---

### Task 9: docs（Rspress 文档站）

**Files:**
- 保留（已提前创建）：`docs/package.json`、`docs/.rspress-config/rspress.config.ts`、`docs/tsconfig.json`、`docs/index.md`、`docs/.gitignore`（root 为 `docs/` 本身，`superpowers/` 过程文档一并纳入站点；配置放 `.rspress-config/` 子目录——Rspress 1.47 中配置与站点根同目录会给配置文件生成幽灵空页，实测规避）
- 保留（已提前创建）：`docs/architecture/nestjs-vs-express.md`（技术选型：NestJS vs Express）
- Create: `docs/guide/quick-start.md`、`docs/guide/structure.md`、`docs/guide/conventions.md`
- Create: `docs/architecture/overview.md`
- 保留（已提前创建）：`docs/architecture/ports.md`（端口与访问地址，含 Swagger 入口）
- Create: `docs/implementation/index.md`

**Interfaces:**
- Produces: `pnpm dev:docs` → `http://localhost:10002`；`pnpm --filter @fsai/docs build` → `doc-dist/`

- [ ] **Step 1: `docs/package.json`（已提前创建；端口经 dev 脚本 `--port 10002` 传入——1.47 无 `server` 配置键，typecheck 会报错）**

```json
{
  "name": "@fsai/docs",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "rspress dev --config .rspress-config/rspress.config.ts --port 10002",
    "build": "rspress build --config .rspress-config/rspress.config.ts",
    "preview": "rspress preview --config .rspress-config/rspress.config.ts",
    "typecheck": "tsc --noEmit",
    "lint": "ultracite check",
    "format": "ultracite fix"
  },
  "dependencies": {
    "rspress": "^1.47.2"
  },
  "devDependencies": {
    "typescript": "^5.9.0"
  }
}
```

- [ ] **Step 2: `docs/.rspress-config/rspress.config.ts`（已提前创建；`root: '.'` 站点根即 docs/ 本身，`outDir: 'doc-dist'`）**

```ts
import { defineConfig } from 'rspress/config'

export default defineConfig({
  root: '.',
  outDir: 'doc-dist',
  lang: 'zh',
  title: 'full-stack-ai',
  description: '全栈模板 monorepo 文档站',
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/quick-start' },
      { text: '架构', link: '/architecture/overview' },
      { text: '实现记录', link: '/implementation/' },
      { text: '设计文档', link: '/superpowers/specs/2026-08-16-monorepo-init-design' },
      { text: '实施计划', link: '/superpowers/plans/2026-08-16-monorepo-init' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '快速开始', link: '/guide/quick-start' },
            { text: '目录结构', link: '/guide/structure' },
            { text: '开发规范', link: '/guide/conventions' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: '架构',
          items: [
            { text: '整体架构', link: '/architecture/overview' },
            { text: '端口与访问地址', link: '/architecture/ports' },
            { text: '技术选型：NestJS vs Express', link: '/architecture/nestjs-vs-express' },
          ],
        },
      ],
      '/implementation/': [
        { text: '实现记录', items: [{ text: '索引', link: '/implementation/' }] },
      ],
      '/superpowers/': [
        {
          text: '设计文档',
          items: [
            { text: 'Monorepo 初始化设计', link: '/superpowers/specs/2026-08-16-monorepo-init-design' },
          ],
        },
        {
          text: '实施计划',
          items: [
            { text: 'Monorepo 初始化实施计划', link: '/superpowers/plans/2026-08-16-monorepo-init' },
          ],
        },
      ],
    },
  },
})
```

- [ ] **Step 3: `docs/tsconfig.json`（已提前创建；`declaration: false` 覆盖 base——避免 TS2742，pnpm 严格布局下 `declaration: true` 无法命名 `@rspress/shared` 推断类型）**

```json
{
  "extends": "../tsconfig.base.json",
  "compilerOptions": {
    "module": "esnext",
    "moduleResolution": "bundler",
    "noEmit": true,
    "declaration": false
  },
  "include": [".rspress-config/rspress.config.ts", "**/*.tsx"]
}
```

- [ ] **Step 4: 写文档内容（每页简洁完整）**

`docs/index.md`（已提前创建简版导航页，届时合并为下方内容）：

```markdown
# full-stack-ai

全栈模板 monorepo：NestJS(TypeORM) 后端 + Rsbuild 管理后台 + Next.js C 端 + Rspress 文档。

## 快速开始

\`\`\`bash
pnpm install
pnpm docker:up   # mysql:5452 + redis:6392
pnpm migration:run --filter @fsai/service-app
pnpm dev         # mprocs 一键起 service-app / fe-admin / fe-c
\`\`\`

进入 [快速开始](/guide/quick-start) 了解全部命令。
```

`docs/guide/quick-start.md`：写常用命令表（`pnpm dev`、`pnpm dev:docs`、`pnpm docker:up/down`、`pnpm lint/format/typecheck/test/build`、`pnpm --filter @fsai/service-app migration:run|seed:admin`），并给出种子账号 `admin@fsai.dev / admin123456` 与三个访问入口（10001 / 3000 / 10002）。

`docs/guide/structure.md`：给出与仓库一致的目录树（packages/shared-types、service-app、fe-admin、fe-c、docs、env），逐包一句话职责。

`docs/guide/conventions.md`：三条核心约定——统一响应 `Result<T>`（code 0 成功）；新增接口先在 `@fsai/shared-types` 定义契约；commit 前 `pnpm lint && pnpm typecheck`。

`docs/architecture/overview.md`：描述数据流 fe-admin(proxy)/fe-c(直连) → service-app:8101/api → MySQL，及鉴权链路（JWT → @Public/@Roles）。

`docs/architecture/ports.md`：已提前创建（2026-08-16，端口总览 + service-app 访问入口/Swagger + 前端规划端口 + docker 基础设施，信息取自实际代码），直接保留。

`docs/architecture/nestjs-vs-express.md`：已提前创建（2026-08-16 选型评审，含逐项对比、评分、项目适配映射、风险对策），直接保留，验证侧边栏「技术选型：NestJS vs Express」可达。

`docs/implementation/index.md`：说明此目录沉淀 Trellis 任务实现文档（L3 四件套放这里，链接到 `.trellis/tasks/`）。

- [ ] **Step 5: 验证**

Run: `pnpm install && pnpm --filter @fsai/docs dev`（后台）
Expected: `http://localhost:10002` 打开显示首页；导航「指南/架构/实现记录」可切换；内置搜索可用

Run: `pnpm --filter @fsai/docs build && ls doc-dist`
Expected: 构建成功，`doc-dist/index.html` 存在（另应有 architecture/nestjs-vs-express、superpowers/plans、superpowers/specs 页面，无 `rspress.config.html` 幽灵页）

验证后停掉进程。注意：10002 若被参考项目 lowcode-platform 的 runtime（"LowCode Runtime"）占用，rspress 会静默落到 10003——验证前先 `lsof -nP -iTCP:10002` 确认空闲。

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(docs): Rspress 文档站（指南/架构/实现记录）"
```

---

### Task 10: mprocs 一键启动 + 全链路联调

**Files:**
- Create: `mprocs.yaml`

**Interfaces:**
- Consumes: Task 4-9 的全部包
- Produces: `pnpm dev` 一键起 service-app + fe-admin + fe-c（predev 自动先构建 shared-types）

- [ ] **Step 1: 写 `mprocs.yaml`**

```yaml
procs:
  service-app:
    shell: "pnpm --filter @fsai/service-app start:dev"
  fe-admin:
    shell: "pnpm --filter @fsai/fe-admin dev"
  fe-c:
    shell: "pnpm --filter @fsai/fe-c dev"
```

- [ ] **Step 2: 全新安装验证**

Run: `rm -rf node_modules packages/*/node_modules docs/node_modules && pnpm install`
Expected: 安装成功（含 workspace 链接）

Run: `pnpm lint && pnpm typecheck && pnpm test`
Expected: 全绿（typecheck 前置 shared-types 已由 test/install 依赖的 build 产出——若报找不到 dist，先 `pnpm build:shared` 再 typecheck，并在 DoD 复验）

Run: `pnpm docker:up`（如未启动）
Expected: mysql healthy

- [ ] **Step 3: 一键启动联调**

Run: `pnpm dev`（mprocs TUI；在 TUI 内确认三进程）
Expected:
- service-app → `http://localhost:8101/api` 就绪
- fe-admin → `localhost:10001` 可登录（admin@fsai.dev）
- fe-c → `localhost:3000` 显示 ok
- 另开终端 `pnpm dev:docs` → `localhost:10002` 文档可访问

按 `q` 退出 mprocs。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: mprocs 一键启动三应用"
```

---

### Task 11: Docker 生产部署

**Files:**
- Create: `packages/service-app/Dockerfile`、`packages/fe-admin/Dockerfile`、`packages/fe-admin/nginx.conf`
- Create: `packages/fe-c/Dockerfile`、`docs/Dockerfile`
- Create: `docker-compose.prod.yml`、`env/.env.prod.example`

**Interfaces:**
- Consumes: Task 1-10 全部构建产物
- Produces: `docker compose -f docker-compose.prod.yml up --build` 全栈（mysql/redis/service-app/fe-admin/fe-c/docs）

- [ ] **Step 1: 写 `packages/service-app/Dockerfile`（构建上下文 = 仓库根）**

```dockerfile
FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/service-app/package.json packages/service-app/
RUN pnpm install --no-frozen-lockfile
COPY packages/shared-types packages/shared-types
COPY packages/service-app packages/service-app
RUN pnpm --filter @fsai/shared-types build \
  && pnpm --filter @fsai/service-app build \
  && pnpm --filter @fsai/service-app deploy --prod /out

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /out ./
EXPOSE 8101
CMD ["node", "dist/main.js"]
```

- [ ] **Step 2: 写 `packages/fe-admin/Dockerfile` 与 `nginx.conf`**

`Dockerfile`：

```dockerfile
FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/fe-admin/package.json packages/fe-admin/
RUN pnpm install --no-frozen-lockfile
COPY packages/shared-types packages/shared-types
COPY packages/fe-admin packages/fe-admin
RUN pnpm --filter @fsai/shared-types build && pnpm --filter @fsai/fe-admin build

FROM nginx:alpine
COPY packages/fe-admin/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/packages/fe-admin/dist /usr/share/nginx/html
EXPOSE 80
```

`nginx.conf`：

```nginx
server {
  listen 80;

  location /api/ {
    proxy_pass http://service-app:8101;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location / {
    root /usr/share/nginx/html;
    index index.html;
    try_files $uri $uri/ /index.html;
  }
}
```

- [ ] **Step 3: 写 `packages/fe-c/Dockerfile`**

```dockerfile
FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/fe-c/package.json packages/fe-c/
RUN pnpm install --no-frozen-lockfile
COPY packages/shared-types packages/shared-types
COPY packages/fe-c packages/fe-c
RUN pnpm --filter @fsai/shared-types build && pnpm --filter @fsai/fe-c build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
ENV API_URL=http://service-app:8101
COPY --from=build /repo/packages/fe-c/.next/standalone ./
COPY --from=build /repo/packages/fe-c/.next/static ./.next/static
COPY --from=build /repo/packages/fe-c/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

- [ ] **Step 4: 写 `docs/Dockerfile`**

```dockerfile
FROM node:22-alpine AS build
WORKDIR /repo
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY docs/package.json docs/
RUN pnpm install --no-frozen-lockfile
COPY docs docs
RUN pnpm --filter @fsai/docs build

FROM nginx:alpine
COPY --from=build /repo/docs/doc-dist /usr/share/nginx/html
EXPOSE 80
```

- [ ] **Step 5: 写 `docker-compose.prod.yml` 与 `env/.env.prod.example`**

`docker-compose.prod.yml`：

```yaml
services:
  mysql:
    image: mysql:8
    command: ['--character-set-server=utf8mb4', '--collation-server=utf8mb4_unicode_ci']
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:?请在 .env.prod 设置}
      MYSQL_USER: ${MYSQL_USER:-fsai}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD:?请在 .env.prod 设置}
      MYSQL_DATABASE: ${MYSQL_DATABASE:-fsai}
    volumes:
      - fsai-prod-mysql:/var/lib/mysql
    healthcheck:
      test: ['CMD-SHELL', 'mysqladmin ping -h 127.0.0.1 --silent']
      interval: 5s
      timeout: 3s
      retries: 20

  redis:
    image: redis:7-alpine

  service-app:
    build:
      context: .
      dockerfile: packages/service-app/Dockerfile
    environment:
      PORT: '8101'
      DB_HOST: mysql
      DB_PORT: '3306'
      DB_USERNAME: ${MYSQL_USER:-fsai}
      DB_PASSWORD: ${MYSQL_PASSWORD}
      DB_DATABASE: ${MYSQL_DATABASE:-fsai}
      JWT_SECRET: ${JWT_SECRET:?请在 .env.prod 设置}
      JWT_EXPIRES_IN: 2h
      ADMIN_EMAIL: ${ADMIN_EMAIL:-admin@fsai.dev}
      ADMIN_PASSWORD: ${ADMIN_PASSWORD:?请在 .env.prod 设置}
    depends_on:
      mysql:
        condition: service_healthy
    ports:
      - '8101:8101'

  fe-admin:
    build:
      context: .
      dockerfile: packages/fe-admin/Dockerfile
    depends_on:
      - service-app
    ports:
      - '10001:80'

  fe-c:
    build:
      context: .
      dockerfile: packages/fe-c/Dockerfile
    depends_on:
      - service-app
    ports:
      - '3000:3000'

  docs:
    build:
      context: .
      dockerfile: docs/Dockerfile
    ports:
      - '10002:80'

volumes:
  fsai-prod-mysql:
```

`env/.env.prod.example`：

```
MYSQL_ROOT_PASSWORD=<强密码>
MYSQL_USER=fsai
MYSQL_PASSWORD=<强密码>
MYSQL_DATABASE=fsai
JWT_SECRET=<随机长串>
ADMIN_EMAIL=admin@fsai.dev
ADMIN_PASSWORD=<强密码>
```

- [ ] **Step 6: 生产构建验证**

Run: `cp env/.env.prod.example env/.env.prod && $EDITOR env/.env.prod`（临时填入任意强值；该文件已被 .gitignore 的 `.env*` 规则覆盖，若未覆盖则追加 `env/.env.prod` 到 .gitignore）

Run: `docker compose --env-file env/.env.prod -f docker-compose.prod.yml up --build -d`
Expected: 六个容器全部 Up；`docker compose -f docker-compose.prod.yml ps` 无 Restarting

Run: 首次启动后执行迁移与种子（一次性）：

```bash
docker compose -f docker-compose.prod.yml exec service-app node -e "
const {execSync} = require('child_process');
" # 占位——实际命令如下
docker run --rm --network fsai_full-stack-ai_default \
  -v "$PWD":/repo -w /repo/packages/service-app node:22-alpine \
  npx typeorm migration:run -d src/data-source.ts
```

上面一次性迁移命令的环境变量传递较繁琐，模板采用更简单的方式：`service-app` 启动脚本不变，迁移通过 `docker compose exec` 在容器内执行：

```bash
docker compose --env-file env/.env.prod -f docker-compose.prod.yml exec service-app \
  sh -c "cd .. 2>/dev/null; npx typeorm --version" || true
```

由于 prod 镜像未携带 typeorm CLI 与 ts 源（deploy --prod 只装运行时依赖），迁移改用**启动前自动执行**方案：在 `packages/service-app/src/main.ts` 的 `bootstrap()` 最前加入（仅当 `RUN_MIGRATIONS_ON_BOOT=1` 时）：

```ts
if (process.env.RUN_MIGRATIONS_ON_BOOT === '1') {
  const { default: dataSource } = await import('./data-source')
  await dataSource.initialize()
  await dataSource.runMigrations()
  await dataSource.destroy()
}
```

并在 `docker-compose.prod.yml` 的 service-app 增加 `RUN_MIGRATIONS_ON_BOOT: '1'`。admin 种子同法：把 `seed-admin.ts` 的核心逻辑抽为 `src/scripts/seed-admin-core.ts` 导出 `seedAdmin(dataSource)`，`main.ts` 在迁移后调用（幂等已保证）。dev 环境不受影响（未设该变量）。

验证：

```bash
curl -s http://localhost:8101/api/health
# 期望: {"code":0,...,"data":{"status":"ok",...}}
curl -s -o /dev/null -w '%{http_code}' http://localhost:10001/login   # 期望 200
curl -s http://localhost:3000 | grep -c 'API 状态'                     # 期望 1
curl -s -o /dev/null -w '%{http_code}' http://localhost:10002/        # 期望 200
curl -s -X POST http://localhost:8101/api/auth/login -H 'Content-Type: application/json' \
  -d "{\"email\":\"admin@fsai.dev\",\"password\":\"<ADMIN_PASSWORD>\"}" | head -c 80
# 期望: {"code":0,"message":"success","data":{"accessToken":"eyJ
```

Run: `docker compose -f docker-compose.prod.yml down -v`
Expected: 全部容器移除（验证后清理）

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(docker): 生产部署——四应用镜像 + compose 一键全栈（含启动自动迁移/种子）"
```

---

### Task 12: Trellis + codegraph 接入

**Files:**
- Create（由 trellis CLI 生成）: `.trellis/`、`.claude/`、`.cursor/`、`.codex/`、`.agents/`、`AGENTS.md`
- Modify: `.trellis/config.yaml`（注册已就位包）、`AGENTS.md`（追加项目简介与沟通原则）、`.claude/settings.json`（codegraph 工具放行）、`.gitignore`（`.codegraph/`）
- Create: `CLAUDE.md -> AGENTS.md`（软链）、`.mcp.json`（codegraph MCP）、`docs/implementation/index.md`（实现记录索引）

**Interfaces:**
- Consumes: 已就位的 workspace（Task 1-10）
- Produces: `trellis` 三平台命令（`/trellis-*`）、config.yaml 包注册、codegraph MCP 工具、文档站「实现记录」栏目

- [ ] **Step 1: 执行初始化**

Run: `trellis init --claude --cursor --codex -y --monorepo -u yunfan`
Expected: `.trellis/`、`.claude/`、`.cursor/`、`.codex/`、`.agents/`、`AGENTS.md` 生成；命令行无报错（CLI 全局版本 0.5.7）

- [ ] **Step 2: 修正 `.trellis/config.yaml` 包注册**

init 自动探测会把 `default_package` 设为 fe-admin，且 fe-c 尚未落地；改为（fe-c 注释占位，Task 11 落地后启用）：

```yaml
packages:
  fe-admin:
    path: packages/fe-admin
  # fe-c（规划中，monorepo 计划 Task 11 落地后取消注释启用）
  # fe-c:
  #   path: packages/fe-c
  service-app:
    path: packages/service-app
  shared-types:
    path: packages/shared-types
  docs:
    path: docs
default_package: service-app
```

- [ ] **Step 3: 完善 `AGENTS.md`（保留 TRELLIS 托管块，块外追加）**

追加「项目简介」（5 包职责与端口，链接 `docs/architecture/ports.md`）与「沟通原则」：

- 沟通语言中文；技术名词、代码标识符、包名保留英文
- Trellis 任务文档**全周期**沉淀 `docs/implementation/<YYYY-MM-DD>-<task-slug>/`：`trellis start` 产出需求 PRD / 技术方案随建档落盘，`/trellis-finish-work` 前补齐 plan.md / api-interface.md 并登记 index.md
- 新增接口先在 `@fsai/shared-types` 定义契约，再动各端实现
- commit 前本地过 `pnpm lint && pnpm typecheck`

- [ ] **Step 4: CLAUDE.md 软链**

```bash
rm -f CLAUDE.md
ln -s AGENTS.md CLAUDE.md
ls -l CLAUDE.md   # 期望: CLAUDE.md -> AGENTS.md
```

- [ ] **Step 5: codegraph 接入**

```bash
codegraph init        # 建索引 .codegraph/（SQLite，本地文件）
codegraph status      # 期望：文件/节点/边计数 > 0
```

根目录 `.mcp.json`：

```json
{ "mcpServers": { "codegraph": { "type": "stdio", "command": "codegraph", "args": ["serve", "--mcp"] } } }
```

`.claude/settings.json` 的 permissions.allow 合并 7 项 `mcp__codegraph__codegraph_*`（search/context/callers/callees/impact/node/status）；`.gitignore` 追加 `.codegraph/`。

- [ ] **Step 6: docs/implementation 实现记录目录**

Create `docs/implementation/index.md`（双阶段约定 + 索引表）；rspress.config.ts 挂 nav「实现记录」与 `/implementation/` 侧栏；`pnpm --filter @fsai/docs build` 验证 `doc-dist/implementation/index.html` 产出。

注意：站点根为 `.`，路由扫描默认含 js/ts——config 需 `route.exclude: ['doc-dist/**']`，否则残留构建产物会被当路由导致脏重建失败。

- [ ] **Step 7: 验证**

Run: `ls .claude/commands | head` / `ls .cursor` / `ls .codex`
Expected: 三平台目录均有 trellis 生成物（commands/skills/rules 等）

Run: `codegraph query "UsersService"`
Expected: 返回符号与位置信息

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore(trellis): 接入 Trellis 工作流与 codegraph 索引（4 包注册 + docs/implementation 沉淀约定）"
```

---

### Task 13: DoD 端到端验收

**Files:**
- 无新增；仅验证 + 可能的小修

- [ ] **Step 1: 冷启动全套验证**

```bash
pnpm install                                   # DoD-1
pnpm lint && pnpm typecheck && pnpm test       # DoD-1 全绿
pnpm docker:up && sleep 8                      # DoD-2 前置
pnpm --filter @fsai/service-app migration:run
pnpm --filter @fsai/service-app seed:admin
pnpm build                                     # DoD-1 构建全过
```

Expected: 每条命令退出码 0；迁移与种子输出正常

- [ ] **Step 2: dev 全链路（DoD-2/3/4/5/6/7）**

Run: `pnpm dev`（mprocs），随后：

```bash
curl -s http://localhost:8101/api/health | head -c 100          # API ok + DB up
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8101/api/docs   # 200
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:10001/login     # 200
curl -s http://localhost:3000 | grep -c 'API 状态'                        # ≥1
```

浏览器/手工确认：
- fe-admin 登录（admin@fsai.dev/admin123456）→ 工作台「后端状态 ok」→ 系统健康页 database up（DoD-3）
- fe-c 首页 SSR 卡片显示 ok（DoD-4）

Run: 另开终端 `pnpm dev:docs`，打开 `http://localhost:10002`（DoD-5）

- [ ] **Step 3: prod compose（DoD-9，如 Task 11 已验可快速复验）**

Run: `docker compose --env-file env/.env.prod -f docker-compose.prod.yml up --build -d` 后复验 4 个 URL + 登录接口，随后 `down -v`

- [ ] **Step 4: Trellis（DoD-8）**

确认 `.trellis/config.yaml` 4 包（fe-c 注释占位）、`CLAUDE.md` 软链、三平台命令目录、`.mcp.json` codegraph 与 `docs/implementation/index.md` 存在（Task 12 已验，此处汇总勾选）

- [ ] **Step 5: 收尾提交**

```bash
git add -A
git commit -m "chore: DoD 验收通过" --allow-empty
```

---

## Self-Review 记录

- **Spec 覆盖**：结构（T1/T2/T4/T7/T8/T9）、工具链（T1/T10）、infra+Docker（T3/T11）、鉴权（T5/T6）、文档站（T9）、Trellis（T12）、DoD（T13）✓；spec §10 YAGNI 未做项均有对应不做理由 ✓
- **类型一致性**：`Result`/`LoginResponse{accessToken,user}`/`RequestUser{userId,email,role}` 在 Task 2 定义、Task 6/7/8 消费一致 ✓；`unwrapResult` Task 7 定义并测试 ✓
- **端口一致性**：8101/10001/3000/10002/5452/6392 全文一致 ✓
- **已知风险**（执行者注意）：
  1. rspress ^1.47 / @rsbuild ^2 / antd ^6.6 均已 npm 校验存在；lucide-react ^0.544 需在安装时确认（`npm view lucide-react version`），不存在则改为最新 0.x
  2. Task 11 Step 6 中 main.ts 的 `RUN_MIGRATIONS_ON_BOOT` 分支需同步在 Task 11（而非 Task 4）实现，避免 dev 启动被未用到的动态 import 干扰 typecheck
  3. `pnpm --filter @fsai/service-app deploy --prod` 要求 pnpm ≥9（环境 10.34 ✓），若 deploy 报 workspace 协议问题，退化为全量 `pnpm install --prod` 后复制
