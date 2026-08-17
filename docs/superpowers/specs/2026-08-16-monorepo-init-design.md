# full-stack-ai Monorepo 初始化设计

- 日期：2026-08-16
- 状态：待审阅
- 参考：`/Users/heytea/Desktop/yunfan/lowcode-platform`（工具链与工程约定来源）

## 1. 背景与目标

搭建一个通用全栈模板项目 `full-stack-ai`（不含业务代码），采用 pnpm monorepo，模仿参考项目 `lowcode-platform` 的 `packages/*` 多服务结构与工程化体系，并接入 Trellis 工作流。

**目标**：

1. 一条命令拉起全部应用（`pnpm dev`），全链路（前端 → 后端 → 数据库）可验证打通
2. 前后端契约以共享类型包为 SSOT，编译期保证一致
3. 文档站（Rspress）网页可查
4. Trellis 全平台接入（Claude Code / Cursor / Codex），workspace 包注册进任务系统
5. Docker 一键部署全栈

## 2. 已确认决策

| 决策点 | 结论 | 备注 |
|---|---|---|
| 项目定位 | 通用全栈模板 | 不含业务代码 |
| 结构 | `packages/*` 多服务（模仿参考项目） | 覆盖最初的 front/backend 两目录方案 |
| 后端 ORM | **TypeORM**（非 Prisma） | **MySQL 8**（mysql2 驱动，与 my-firstnest 同源） |
| 鉴权 | JWT（Passport）+ RBAC，参考 `my-firstnest` | bcrypt 真实密码校验、`@Public`/`@Roles`、登录限流 |
| 管理后台 | **Rsbuild** + React 18 + antd 6 + zustand + react-query | 构建工具用 Rsbuild（与 docs 的 Rspress 同族） |
| C 端 | Next.js 15 + React 19 + Tailwind + **shadcn/ui** | App Router |
| 文档站 | **Rspress** | 组织方式参考参考项目 docs 体系 |
| npm scope | `@fsai` | @fsai/shared-types 等 |
| 部署 | Docker（docker-compose） | mysql + redis + 4 个应用 |
| Trellis 平台 | Claude Code + Cursor + Codex | CLI 已全局安装（0.5.7） |
| 沟通语言 | 中文 | 写入 AGENTS.md |

## 3. 整体结构

```
full-stack-ai/
├── package.json                # @fsai/root：workspace 脚本、husky
├── pnpm-workspace.yaml         # packages: ["packages/*", "docs"]
├── tsconfig.base.json          # 严格模式 + @fsai/* 路径别名
├── biome.jsonc                 # ultracite（biome）lint/format 配置
├── lint-staged.config.js
├── mprocs.yaml                 # 一键起 service-app + fe-admin + fe-c
├── mise.toml / .node-version / .npmrc
├── env/
│   ├── docker-compose.infra.yml   # mysql:8(:5452) + redis:7(:6392)
│   └── .env-backend.js            # env-cmd 多环境（DEV/TEST/PROD）
├── docker-compose.prod.yml    # 一键部署全栈
├── AGENTS.md                   # TRELLIS 块 + 项目说明（CLAUDE.md 软链至此）
├── docs/                       # 【文档站】Rspress（:10002）
└── packages/
    ├── shared-types/       # 【基础设施】共享 DTO/枚举/常量
    ├── service-app/        # 【后端】NestJS 10 + TypeORM        :8101
    ├── fe-admin/           # 【管理后台】Rsbuild + React 18 + antd :10001
    └── fe-c/               # 【C 端】Next.js 15 + shadcn/ui      :3000
```

**数据流**：fe-admin（Rsbuild proxy `/api`）与 fe-c（直连）→ `service-app :8101/api/*` → MySQL。三端共同引用 `@fsai/shared-types`。

### 端口分配（避开参考项目占用的 5442-5444/6381-6383/8001-8004/9001-9003/10000）

| 服务 | 端口 | 说明 |
|---|---|---|
| MySQL | 5452 | docker infra |
| Redis | 6392 | docker infra |
| service-app | 8101 | NestJS API |
| fe-admin | 10001 | Vite dev |
| fe-c | 3000 | Next dev |
| docs | 10002 | Rspress dev |

## 4. 各包设计

### 4.1 @fsai/shared-types（基础设施-契约）

- 纯 TypeScript 类型与常量：API 请求/响应 DTO、枚举、统一响应结构 `Result<T>`、分页类型
- `tsc` 构建（d.ts + js），三端以 `workspace:*` 引用
- 模板内容：`Result<T>`、`HealthResponse`、`LoginRequest`/`LoginResponse`、`RequestUser`、`UserRole` 枚举、分页泛型 —— 支撑各端演示页与鉴权

### 4.2 @fsai/service-app（后端）

- NestJS 10 + `@nestjs/config`（env-cmd 加载 `env/.env-backend.js`，DEV/TEST/PROD）
- TypeORM：`synchronize: false`，migrations 放 `src/migrations/`，提供 `migration:generate` / `migration:run` / `migration:revert` 脚本
- `@nestjs/swagger`：`/api/docs`
- `@nestjs/terminus`：`/api/health`（含 `TypeOrmHealthIndicator` ping DB）
- 全局前缀 `/api`；模块：AppModule、Health、Auth、Users（鉴权属模板基础设施，非业务模块）
- 公共能力直接放包内 `src/common/`：TypeORM 配置工厂、全局 `HttpExceptionFilter`（异常映射为 `Result<T>`）、`TransformInterceptor`（成功响应包装 `Result<T>`）、ValidationPipe/Swagger 基础配置

#### 鉴权设计（参考 `my-firstnest` 的 gateway/auth，同构移植进单服务）

参考实现是 gateway → user-service 微服务架构且学习阶段无密码校验；本模板为单体，做两处升级：**直连 TypeORM 查用户**（去掉服务间 HTTP 跳转）、**bcrypt 真实密码校验**（补齐参考实现自述的生产缺口）。

- 依赖：`@nestjs/jwt`、`@nestjs/passport`、`passport-jwt`、`bcrypt`、`@nestjs/throttler`
- `src/users/`：
  - `User` 实体：uuid 主键、name、unique email、`passwordHash`（bcrypt, select: false）、`role` 枚举 `'user' | 'admin'`、createdAt
  - users 表 migration + admin 种子脚本（邮箱/密码由环境变量 `ADMIN_EMAIL`/`ADMIN_PASSWORD` 注入，dev 默认 `admin@fsai.dev`）
- `src/auth/`：
  - `POST /api/auth/login`：查用户 → `bcrypt.compare` 校验 → 签发 JWT `{ sub, email, role }`；有效期 `JWT_EXPIRES_IN`（默认 2h）；秘钥 `JWT_SECRET`（env 注入）
  - `JwtStrategy`（Passport）：Bearer 解析 → 挂载 `req.user: RequestUser { userId, email, role }`
  - `JwtAuthGuard` 全局注册（APP_GUARD）+ `@Public()` 装饰器跳过 —— `/api/health`、`/api/auth/login` 标注 Public
  - `RolesGuard` + `@Roles('admin')`：RBAC；无 `@Roles` = 所有登录用户可访问
  - 登录接口限流 `@Throttle(5 次/60s)`（全局 Throttler 100 次/60s）防暴力破解
- fe-c 暂不接鉴权（C 端公开，未来按需加登录态）

### 4.3 @fsai/fe-admin（管理后台）

- Rsbuild + React 18 + TS + antd 6 + zustand + react-query + axios + react-router
- rsbuild.config.ts：`server.proxy` 将 `/api → http://localhost:8101`；**`server.port: 10001`**（覆盖 Rsbuild 默认端口 3000，避免与 fe-c 冲突）
- antd Layout 骨架（侧边栏 + 顶栏）路由：`/login` 登录页（antd Form 调 `/api/auth/login`）、`/` 工作台首页、`/system/health` 系统健康页（react-query 调 `/api/health`，展示 API 与 DB 状态）—— 验证全链路
- 鉴权接入：zustand 存 token + 用户信息（localStorage 持久化）；axios 请求拦截器附 `Authorization: Bearer <token>`，响应拦截器 401 时清凭证跳 `/login`；`/login` 外的路由有守卫

### 4.4 @fsai/fe-c（C 端）

- Next.js 15 App Router + React 19 + Tailwind CSS + shadcn/ui（初始化 components.json + button/card 等基础组件）
- 首页为服务端组件，服务端直调 `service-app /api/health` 渲染状态卡片 —— 验证 SSR 链路
- 环境变量：`API_URL`（服务端）、`NEXT_PUBLIC_API_URL`（客户端）

### 4.5 @fsai/docs（文档站）

- Rspress（根级 `docs/` workspace 包，参考项目做法；`rspress@^1.47` 当前稳定版，npm 上无 2.x），站点根为 `docs/` 本身（同参考项目：配置与内容同级，`superpowers/` 过程文档可在站内查看）
- 站点语言中文，含搜索（Rspress 内置）
- 内容组织（借鉴参考项目 docs 体系）：

```
docs/
├── package.json          # @fsai/docs
├── rspress.config.ts     # 导航 + 侧边栏（root 为 docs/ 本身）
├── index.md              # 首页
├── guide/                # 快速开始、目录结构、开发规范、环境变量
├── architecture/         # 整体架构、端口分配、技术选型
├── implementation/       # Trellis 任务文档沉淀（start 需求/方案 + 收尾计划/契约）
└── superpowers/          # 过程文档（specs 设计 / plans 计划），一并纳入站点
```

## 5. 工具链

| 项 | 方案 | 说明 |
|---|---|---|
| 包管理 | pnpm 10 / Node 22 | volta + .node-version + mise.toml 三处对齐 |
| lint/format | ultracite（biome） | 与参考一致；root `pnpm lint` / `pnpm format` |
| Git hooks | husky + lint-staged | pre-commit 对暂存文件 ultracite fix |
| 进程管理 | mprocs | `pnpm dev` 同屏起 3 个应用 |
| 多环境 | env-cmd + env/ | 后端三环境；前端用各自框架 env 机制 |
| 测试 | Jest（service-app）/ Vitest（fe-admin、fe-c） | 每包至少 1 个冒烟测试证明管线可用 |

根 package.json 主要脚本：`dev`、`dev:docs`、`build`、`lint`、`format`、`typecheck`、`test`、`docker:up` / `docker:down`、`prepare`（husky）。

## 6. Docker 部署

- **基础设施**（本地开发）：`env/docker-compose.infra.yml` — mysql:8（:5452，utf8mb4，带 healthcheck）、redis:7-alpine（:6392）、命名卷持久化
- **应用镜像**：
  - service-app：多阶段构建（build → node:22-alpine 运行 dist）
  - fe-admin：rsbuild build → nginx:alpine 托管静态文件，`/api` 反代 service-app
  - fe-c：`output: 'standalone'` → node:22-alpine
  - docs：rspress build → nginx:alpine
- **一键部署**：`docker-compose.prod.yml` 起 mysql、redis、service-app、fe-admin、fe-c、docs（depends_on + healthcheck 保证启动顺序）

## 7. Trellis + codegraph 接入流程

顺序关键：**先建好 workspace 结构，再 trellis init**（init 自动探测 monorepo）。

1. `git init`（husky 依赖 git）
2. 搭建完整 monorepo 结构并 `pnpm install` 通过
3. `trellis init --claude --cursor --codex -y --monorepo -u yunfan`
4. 编辑 `.trellis/config.yaml`：注册已就位的 4 个包并设默认包（fe-c 规划中，注释占位、Task 11 落地后启用）：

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

5. AGENTS.md：保留 TRELLIS 托管块，块外追加「项目简介（5 包职责与端口）」与「沟通原则」（中文沟通、任务文档全周期沉淀、接口先改 `@fsai/shared-types`、commit 前过 lint/typecheck）；`ln -s AGENTS.md CLAUDE.md`
6. **Trellis 任务文档全周期沉淀到 `docs/implementation/<YYYY-MM-DD>-<task-slug>/`**：`trellis start` 建任务产出的需求 PRD / 技术方案随建档落盘；`/trellis-finish-work` 前补齐 `plan.md`（接口任务另加 `api-interface.md`），并在 `docs/implementation/index.md` 索引表登记——文档站「实现记录」栏目可查
7. codegraph 代码索引：`codegraph init` 建 `.codegraph/` SQLite 索引（gitignore）；根 `.mcp.json` 注册 `codegraph serve --mcp`（stdio）；`.claude/settings.json` 放行 7 个 `mcp__codegraph__*` 工具（search/context/callers/callees/impact/node/status）
8. 全部完成后 git commit（trellis init 产生的 `.trellis/.gitignore` 自行管理运行时文件）

版本说明：全局 CLI 0.5.7，参考项目 0.5.9；初始化后可用 `trellis update` 升级。

## 8. 错误处理约定

- 后端：异常 → `HttpExceptionFilter` → `Result<T>{ code, message, data }`；业务成功 → `TransformInterceptor` 包装；HTTP 状态码保留语义（4xx/5xx）
- 鉴权错误约定：401（未登录/Token 过期）→ fe-admin 清凭证跳 `/login`；403（角色不足）→ 提示无权限
- 前端：axios 响应拦截器统一解包 `Result<T>`，非 0 code 走统一错误提示（antd message / shadcn toast）

## 9. 验收标准（DoD）

1. `pnpm install` 零错误；`pnpm lint`、`pnpm typecheck`、`pnpm test` 全绿
2. `pnpm docker:up` 起 mysql/redis；`pnpm dev` 一键起 3 个应用
3. fe-admin `/system/health` 页显示 API ✅ + DB ✅
4. fe-c 首页 SSR 渲染出健康状态卡片
5. `pnpm dev:docs` 打开 Rspress 文档站（:10002）
6. 鉴权链路：未带 token 访问受保护接口返回 401；`admin@fsai.dev` 种子账号在 fe-admin `/login` 登录成功后，携带 token 访问受保护接口 200；`/api/health` 无需 token 可访问；登录接口连续错误调用触发 429 限流
7. `swagger /api/docs` 可访问
8. `.trellis/` 存在且 config.yaml 注册 4 包（fe-c 注释占位）；`.claude/ .cursor/ .codex/` 命令就位；CLAUDE.md 软链生效；`.mcp.json` 含 codegraph 且 `codegraph status` 正常
9. `docker compose -f docker-compose.prod.yml up --build` 全栈可起

## 10. 明确不做（YAGNI）

- 业务模块（鉴权属模板基础设施，已包含）
- Refresh Token / 多端登出 / 验证码（模板用单 access_token 机制足够）
- 后端公共包 shared-be-common（单后端服务时不拆分，出现第二个后端服务时再从 service-app 提取）
- CI 流水线（后续按 GitLab CI 需求加）
- fe-c 与 fe-admin 的共享 UI 包（两端 UI 体系不同，仅共享类型）
- PM2（mprocs 足够，参考项目也是 PM2 可选、mprocs 兼容）
