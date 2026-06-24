import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/common/Sidebar'
import { Header } from '@/components/common/Header'

export function MainLayout() {
  return (
    <div className="flex h-svh overflow-hidden" style={{ background: 'var(--bg)' }}>
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {/* 32px horizontal, 32px vertical — consistent throughout */}
          <div style={{ padding: '32px' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
