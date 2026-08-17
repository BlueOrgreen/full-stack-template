# PRD：mprocs 一键启动（pnpm dev）

## 需求来源

用户（2026-08-17）：「配置 mprocs.yaml 文件使得可以通过 pnpm run dev 启动相关服务，参考 /Users/heytea/Desktop/yunfan/lowcode-platform/mprocs.yaml」

## 背景

- 根 `package.json` 已有 `"dev": "LANG=zh_CN.UTF-8 mprocs -c mprocs.yaml"`、`predev`（先构建 shared-types）、`mprocs ^0.9.6` 依赖、`.mprocs-logs/` 已 gitignore——**唯独缺 `mprocs.yaml` 文件**
- 对应 monorepo 实施计划 Task 10（mprocs 一键启动），计划中的最小版只列了三应用进程；本任务按参考项目风格补齐基础资源与文档进程
- fe-c 初版未落地，先注释占位；包落地后（2026-08-17）已启用进程（Next.js :3000）

## 需求

1. 新建 `mprocs.yaml`，`pnpm dev` 一键拉起本地开发所需进程
2. 组织方式参考 lowcode-platform/mprocs.yaml：
   - `proc_log` 落 `.mprocs-logs/`（truncate 模式），`scrollback: 5000`
   - 基础资源（mysql:5452 / redis:6392）由 docker compose 前台托管，mprocs 退出时自动 stop（`$select: os` 兼容 windows）
   - NestJS 后端 `stop: SIGINT`（nest start:dev 需优雅退出）
   - 按需进程（docs 文档站）`autostart: false`

## 进程清单

| 进程 | 命令 | autostart | 端口 |
|---|---|---|---|
| mysql | `docker compose -f env/docker-compose.infra.yml up mysql`（trap stop） | true | 5452 |
| redis | 同上 `up redis` | true | 6392 |
| service-app | `pnpm --filter @fsai/service-app start:dev` | true | 8101 |
| fe-admin | `pnpm --filter @fsai/fe-admin dev` | true | 10001 |
| fe-c | `pnpm --filter @fsai/fe-c dev` | true | 3000 |
| docs | `pnpm --filter @fsai/docs dev` | false | 10002 |

## 验收标准

1. `pnpm dev` 启动后：mysql/redis/service-app/fe-admin/fe-c 五进程就绪，`http://localhost:8101/api/health` 返回 200，fe-admin `:10001` 与 fe-c `:3000` 可访问
2. `.mprocs-logs/` 生成各进程日志文件
3. 退出 mprocs 时 docker 基础资源自动 stop
4. `pnpm lint` 不因本文件报错

## 非目标

- 不改动各包内部脚本与 service-app 代码（DB 连接重试等另行任务）
- 不做 TEST 环境进程组（参考项目的 `TEST|*` 分组暂无对应场景）
