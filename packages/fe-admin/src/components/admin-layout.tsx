import { Layout, Menu } from 'antd'
import { useCallback } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

const items = [
  { key: '/', label: '工作台' },
  { key: '/system/health', label: '系统健康' },
]

export function AdminLayout() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const handleMenuClick = useCallback(({ key }: { key: string }) => nav(key), [nav])

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Sider>
        <div style={{ color: '#fff', fontSize: 16, padding: 16 }}>full-stack-ai</div>
        <Menu
          items={items}
          mode="inline"
          onClick={handleMenuClick}
          selectedKeys={[pathname]}
          theme="dark"
        />
      </Layout.Sider>
      <Layout>
        <Layout.Header
          style={{
            alignItems: 'center',
            background: '#fff',
            display: 'flex',
            justifyContent: 'flex-end',
            paddingInline: 24,
          }}
        >
          <span style={{ color: '#999' }}>管理后台（鉴权待接入）</span>
        </Layout.Header>
        <Layout.Content style={{ margin: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
