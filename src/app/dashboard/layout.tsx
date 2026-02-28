import { Metadata } from 'next'
import { Sidebar } from '@/components/dashboard/sidebar'

export const metadata: Metadata = {
  title: 'Dashboard - SuperDM',
  description: 'Manage your Instagram DM automations',
}

// Force dynamic rendering to avoid build issues
export const dynamic = 'force-dynamic'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-[#0f0f0f]">
      <Sidebar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
