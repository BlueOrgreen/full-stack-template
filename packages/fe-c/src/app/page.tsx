import type { HealthResponse, Result } from '@fsai/shared-types'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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

export default async function Home(): Promise<ReactNode> {
  const health = await getHealth()
  // biome 的类型推断不建模 noUncheckedIndexedAccess（Record 索引访问恒带 undefined）、
  // 也解析不了本地 async 函数返回的 `| null` 联合，`?.` 链会被误报 noUnnecessaryConditions，
  // 故用显式空值守卫替代可选链（运行时行为与 `health?.data...database?.status` 一致）
  const database = health === null ? undefined : health.data.info.database
  const ok = health !== null && health.data.status === 'ok'
  const db = database?.status

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 p-8">
      <h1 className="font-bold text-2xl">full-stack-ai · C 端</h1>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>服务端渲染 · 后端健康状态</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            API 状态：
            <span className={ok ? 'text-green-600' : 'text-red-600'}>{ok ? ' ok' : ' 不可用'}</span>
          </p>
          <p>
            数据库：
            <span className={db === 'up' ? 'text-green-600' : 'text-red-600'}>
              {db === 'up' ? ' up' : ' unknown'}
            </span>
          </p>
        </CardContent>
      </Card>
      <Button asChild variant="outline">
        <a href="http://localhost:10002">查看项目文档</a>
      </Button>
    </main>
  )
}
