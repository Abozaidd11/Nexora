import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { AdminProvider } from '../AdminContext'

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <AdminProvider>
      <div className="flex h-screen overflow-hidden bg-gradient-to-br from-background via-primary/[0.04] to-blue-500/[0.06]">
        <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen((s) => !s)} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="relative z-50 shrink-0">
            <Topbar onMenuToggle={() => setSidebarOpen((s) => !s)} />
          </div>
          <main className="min-h-0 flex-1 overflow-y-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminProvider>
  )
}
