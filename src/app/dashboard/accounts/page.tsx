'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { AccountCard } from '@/components/accounts/account-card'
import { ConnectButton } from '@/components/accounts/connect-button'

interface InstagramAccount {
  id: string
  instagram_user_id: string
  instagram_username: string
  page_name: string
  profile_picture_url: string | null
  is_active: boolean
  webhook_subscribed: boolean
  token_expires_at: string
  automations: Array<{
    id: string
    keyword: string
    is_active: boolean
    trigger_count: number
  }>
}

function AccountsContent() {
  const searchParams = useSearchParams()
  const [accounts, setAccounts] = useState<InstagramAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const success = searchParams.get('success')
  const errorParam = searchParams.get('error')

  useEffect(() => {
    if (success) {
      setMessage({ type: 'success', text: 'Instagram account connected successfully!' })
    } else if (errorParam) {
      const errorMessages: Record<string, string> = {
        'no_pages': 'No Facebook pages found. Please create a Facebook page first.',
        'no_instagram_account': 'No Instagram Business account found. Please connect an Instagram Business account to your Facebook page.',
        'invalid_state': 'Invalid session. Please try again.',
        'no_code': 'Authorization failed. Please try again.',
        'session_expired': 'Your session has expired. Please log in again.',
      }
      setMessage({ 
        type: 'error', 
        text: errorMessages[errorParam] || `Connection failed: ${errorParam}` 
      })
    }
  }, [success, errorParam])

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/accounts')
      if (!res.ok) throw new Error('Failed to fetch accounts')
      const data = await res.json()
      setAccounts(data.accounts || [])
      setError(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to disconnect this account? This will also delete all associated automations.')) {
      return
    }

    try {
      const res = await fetch(`/api/accounts?id=${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) throw new Error('Failed to disconnect account')

      setAccounts(accounts.filter((a) => a.id !== id))
      setMessage({ type: 'success', text: 'Account disconnected successfully' })
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const handleToggle = async (_id: string, _isActive: boolean) => {
    fetchAccounts()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Connected Accounts</h1>
          <p className="text-gray-500 mt-1">
            Manage your connected Instagram Business accounts
          </p>
        </div>
        <ConnectButton />
      </div>

      {message && (
        <div
          className={`rounded-lg p-4 ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error: {error}
        </div>
      )}

      {accounts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No accounts connected
          </h3>
          <p className="text-gray-500 mb-4">
            Connect your Instagram Business account to start automating DMs
          </p>
          <ConnectButton />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onDelete={handleDelete}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8">
        <h4 className="font-medium text-blue-900 mb-2">Requirements</h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Instagram Business or Creator account</li>
          <li>Connected to a Facebook Page</li>
          <li>Admin access to the Facebook Page</li>
        </ul>
      </div>
    </div>
  )
}

export default function AccountsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    }>
      <AccountsContent />
    </Suspense>
  )
}
