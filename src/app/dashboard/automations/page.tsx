'use client'

import { useEffect, useState } from 'react'
import { AutomationList } from '@/components/automations/automation-list'
import { CreateAutomationButton } from '@/components/automations/create-automation-button'
import { Automation } from '@/types/automation'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

export default function AutomationsPage() {
  const [automations, setAutomations] = useState<Automation[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch automations
      const autoRes = await fetch('/api/automations')
      if (!autoRes.ok) throw new Error('Failed to fetch automations')
      const autoData = await autoRes.json()
      setAutomations(autoData.automations || [])

      // Fetch accounts for the create button
      const accRes = await fetch('/api/accounts')
      if (!accRes.ok) throw new Error('Failed to fetch accounts')
      const accData = await accRes.json()
      setAccounts(accData.accounts || [])
      
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/automations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive }),
      })
      
      if (!res.ok) throw new Error('Failed to toggle automation')
      fetchData() // Refresh data
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automation?')) return
    
    try {
      const res = await fetch(`/api/automations/${id}`, {
        method: 'DELETE',
      })
      
      if (!res.ok) throw new Error('Failed to delete automation')
      fetchData() // Refresh data
    } catch (err: any) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded">
        Error: {error}
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Automations</h1>
          <p className="text-gray-400 mt-1">
            Create keyword triggers to automatically send DMs
          </p>
        </div>
        <CreateAutomationButton 
          accounts={accounts}
          onCreated={fetchData}
        />
      </div>

      {accounts.length === 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-lg p-4 mb-6">
          <p className="text-yellow-400">
            You need to connect an Instagram account first.{' '}
            <a href="/dashboard/accounts" className="underline font-medium text-yellow-300">
              Connect an account
            </a>
          </p>
        </div>
      )}

      <AutomationList
        automations={automations}
        onDelete={handleDelete}
        onToggle={handleToggle}
      />
    </div>
  )
}
