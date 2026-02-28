'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const navItems = [
  {
    title: 'Automations',
    href: '/dashboard/automations',
  },
  {
    title: 'Accounts',
    href: '/dashboard/accounts',
  },
]

interface DashboardNavProps {
  className?: string
}

export function DashboardNav({ className }: DashboardNavProps) {
  const pathname = usePathname()

  return (
    <nav className={cn('flex items-center space-x-4 lg:space-x-6', className)}>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'text-sm font-medium transition-colors hover:text-pink-600',
            pathname === item.href
              ? 'text-pink-600'
              : 'text-gray-500'
          )}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  )
}
