import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from './components/admin-layout'
import { Health } from './pages/health'
import { Home } from './pages/home'

export const router = createBrowserRouter([
  {
    children: [
      { element: <Home />, path: '/' },
      { element: <Health />, path: '/system/health' },
    ],
    element: <AdminLayout />,
  },
])
