'use client'

import { useEffect, useState } from 'react'
import { AutomationList } from '@/components/automations/automation-list'
import { CreateAutomationButton } from '@/components/automations/create-automation-button'
import { Automation } from '@/types/automation'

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

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automation?')) return
    
    try {
      const res = await fetch(`/api/automations/${id}`, {
        method: 'DELETE',
      })
      
      if (!res.ok) throw new Error('Failed to delete automation')
      
      setAutomations(automations.filter((a) => a.id !== id))
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/automations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive }),
      })
      
      if (!res.ok) throw new Error('Failed to update automation')
      
      const data = await res.json()
      setAutomations(
        automations.map((a) => (a.id === id ? data.automation : a))
      )
    } catch (err: any) {
      alert(err.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        Error: {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automations</h1>
          <p className="text-gray-500 mt-1">
            Create keyword triggers to automatically send DMs
          </p>
        </div>
        <CreateAutomationButton 
          accounts={accounts}
          onCreated={fetchData}
        />
      </div>

      {accounts.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">
            You need to connect an Instagram account first.{' '}
            <a href="/dashboard/accounts" className="underline font-medium">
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
