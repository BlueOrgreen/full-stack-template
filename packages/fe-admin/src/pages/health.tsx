import { useQuery } from '@tanstack/react-query'
import { Card, Descriptions, Tag } from 'antd'
import { healthApi } from '@/api/health'

const statusTag = (s: 'up' | 'down' | undefined) =>
  s === 'up' ? <Tag color="success">up</Tag> : <Tag color="error">{s ?? 'unknown'}</Tag>

export function Health() {
  const { data } = useQuery({
    queryFn: healthApi.health,
    queryKey: ['health'],
    refetchInterval: 10_000,
  })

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
