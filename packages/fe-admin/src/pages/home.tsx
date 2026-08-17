import { useQuery } from '@tanstack/react-query'
import { Card, Typography } from 'antd'
import { healthApi } from '@/api/health'

export function Home() {
  const { data, isError } = useQuery({
    queryFn: healthApi.health,
    queryKey: ['health'],
    refetchInterval: 10_000,
  })

  let backendStatus = '检测中…'
  if (isError) {
    backendStatus = '不可用'
  } else if (data) {
    backendStatus = `${data.status}（database: ${data.info.database?.status ?? 'unknown'}）`
  }

  return (
    <Card title="工作台">
      <Typography.Paragraph>full-stack-ai 全栈模板已就绪。</Typography.Paragraph>
      <Typography.Paragraph>后端状态：{backendStatus}</Typography.Paragraph>
    </Card>
  )
}
