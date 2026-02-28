import { Metadata } from 'next'
import { DashboardNav } from '@/components/dashboard/nav'
import { UserNav } from '@/components/dashboard/user-nav'

export const metadata: Metadata = {
  title: 'Dashboard - SuperDM',
  description: 'Manage your Instagram DM automations',
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-white">
        <div className="flex h-16 items-center px-4 md:px-8">
          <div className="flex items-center gap-2 font-bold text-xl">
            <span className="text-pink-600">Super</span>
            <span>DM</span>
          </div>
          <DashboardNav className="mx-6" />
          <div className="ml-auto flex items-center space-x-4">
            <UserNav />
          </div>
        </div>
      </header>
      <main className="flex-1 bg-gray-50">
        <div className="container mx-auto px-4 py-8 md:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
