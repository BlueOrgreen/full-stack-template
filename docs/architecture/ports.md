# 端口与访问地址

- 更新：2026-08-16
- 范围：`packages/` 下各服务的本地开发端口与访问入口；信息取自当前代码（`env/.env-backend.js`、`packages/service-app/src/main.ts`），非规划稿

## 端口总览

| 服务 | 端口 | 状态 | 本地访问地址 |
|---|---|---|---|
| service-app（后端 API） | 8101 | 已就位 | `http://localhost:8101/api` |
| fe-admin（管理后台） | 10001 | 规划中 | `http://localhost:10001` |
| fe-c（C 端） | 3000 | 规划中 | `http://localhost:3000` |
| docs（本文档站） | 10002 | 已就位 | `http://localhost:10002` |
| MySQL 8 | 5452 | docker | `127.0.0.1:5452` |
| Redis 7 | 6392 | docker | `127.0.0.1:6392` |

> 端口为全局约束（避开参考项目 lowcode-platform 占用的 5442-5444 / 6381-6383 / 8001-8004 / 9001-9003 / 10000）。注意：若参考项目 runtime 占用 10002，rspress 会自动落到 10003。

## service-app（@fsai/service-app）

后端单体（NestJS 10 + TypeORM + MySQL 8），全局前缀 `/api`，CORS 放行 fe-admin（10001）与 fe-c（3000）来源。

| 入口 | 地址 | 鉴权 | 说明 |
|---|---|---|---|
| **Swagger 文档** | `http://localhost:8101/api/docs` | 浏览器直接打开 | OpenAPI 3，已启用 Bearer Auth 调试 |
| 健康检查 | `http://localhost:8101/api/health` | 公开（`@Public`） | GET，含 DB 探活 |
| 业务接口 | `http://localhost:8101/api/*` | Bearer JWT（实现中） | 登录 `POST /api/auth/login` 在鉴权模块中 |

- 启动：`pnpm --filter @fsai/service-app start:dev`（DEV，:8101）；`start:test`（TEST，**:8102**，库名 `fsai_test`）；PROD 容器内 `mysql:3306` 直连
- Swagger 调试受保护接口：`POST /api/auth/login` 取 `accessToken` → 页面右上角 **Authorize** 填 `Bearer <token>`
- 种子账号（`seed:admin`）：`admin@fsai.dev` / `admin123456`（role: admin）
- 鉴权链路（JWT 登录、全局 JwtAuthGuard、`@Roles` RBAC、登录限流）实现中；就绪后除 `/api/health` 与 `/api/auth/login` 外均需 Bearer token

## fe-admin（@fsai/fe-admin，规划中）

- Rsbuild + React 18 + antd 6；dev 端口 **10001**（rsbuild.config `server.port` 覆盖默认 3000）
- `/api` 经 dev proxy 转发至 `http://localhost:8101`，浏览器侧无跨域

## fe-c（@fsai/fe-c，规划中）

- Next.js 15 App Router；dev 端口 **3000**
- 服务端组件经 `API_URL` 直连 service-app，客户端经 `NEXT_PUBLIC_API_URL`

## 基础设施（docker）

| 项 | 地址 | 说明 |
|---|---|---|
| MySQL 8 | `127.0.0.1:5452` | `env/docker-compose.infra.yml`，utf8mb4，带 healthcheck |
| Redis 7 | `127.0.0.1:6392` | 同上 |

启动/停止：`pnpm docker:up` / `pnpm docker:down`
