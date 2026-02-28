'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useState, useEffect } from 'react'

interface SidebarItem {
  href: string
  label: string
  icon: string
}

const sidebarItems: SidebarItem[] = [
  { href: '/dashboard/automations', label: 'Automations', icon: '🤖' },
  { href: '/dashboard/accounts', label: 'Instagram Accounts', icon: '📱' },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '📊' },
  { href: '/dashboard/billing', label: 'Billing', icon: '💳' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

export function Sidebar() {
  const pathname = usePathname()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUserEmail(user?.email || null)
    }
    getUser()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 min-h-screen p-4">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-2">SuperDM</h2>
        <p className="text-sm text-gray-400">Instagram DM Automation</p>
      </div>

      <nav className="space-y-2 mb-8">
        {sidebarItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              pathname === item.href
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-800 pt-4">
        <div className="px-3 py-2">
          <p className="text-sm text-gray-400 truncate">{userEmail}</p>
          <button
            onClick={handleSignOut}
            className="text-sm text-red-400 hover:text-red-300 mt-2"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}
