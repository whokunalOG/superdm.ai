'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

interface Analytics {
  totalDmsSent: number
  totalAutomations: number
  activeAccounts: number
  monthlyGrowth: number
  recentActivity: Array<{
    id: string
    type: string
    message: string
    created_at: string
  }>
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setError('User not authenticated')
        return
      }

      // Fetch analytics data
      const [dmLogsResult, automationsResult, accountsResult] = await Promise.all([
        supabase
          .from('dm_logs')
          .select('id, created_at, status, recipient_username')
          .eq('status', 'sent')
          .gte('created_at', new Date(new Date().setDate(new Date().getDate() - 30)).toISOString()),
        
        supabase
          .from('automations')
          .select('id, is_active, created_at')
          .eq('user_id', user.id),
        
        supabase
          .from('instagram_accounts')
          .select('id, is_active, created_at')
          .eq('user_id', user.id)
      ])

      const totalDmsSent = dmLogsResult.data?.length || 0
      const totalAutomations = automationsResult.data?.length || 0
      const activeAccounts = accountsResult.data?.filter((acc: any) => acc.is_active).length || 0

      // Calculate monthly growth (mock data for now)
      const monthlyGrowth = 12.5

      // Create recent activity
      const recentActivity = [
        ...(dmLogsResult.data?.slice(0, 3).map((log: any) => ({
          id: log.id,
          type: 'dm_sent',
          message: `DM sent to @${log.recipient_username}`,
          created_at: log.created_at
        })) || []),
        ...(automationsResult.data?.slice(0, 2).map((auto: any) => ({
          id: auto.id,
          type: 'automation_created',
          message: `New automation created`,
          created_at: auto.created_at
        })) || [])
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5)

      setAnalytics({
        totalDmsSent,
        totalAutomations,
        activeAccounts,
        monthlyGrowth,
        recentActivity
      })
    } catch (err) {
      setError('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-1/3 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-800 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-800 rounded"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Analytics</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Total DMs Sent</span>
            <span className="text-2xl">📤</span>
          </div>
          <p className="text-3xl font-bold text-white">{analytics?.totalDmsSent || 0}</p>
          <p className="text-green-400 text-sm mt-2">Last 30 days</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Active Automations</span>
            <span className="text-2xl">🤖</span>
          </div>
          <p className="text-3xl font-bold text-white">{analytics?.totalAutomations || 0}</p>
          <p className="text-blue-400 text-sm mt-2">Running now</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Connected Accounts</span>
            <span className="text-2xl">📱</span>
          </div>
          <p className="text-3xl font-bold text-white">{analytics?.activeAccounts || 0}</p>
          <p className="text-purple-400 text-sm mt-2">Instagram Business</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400 text-sm">Monthly Growth</span>
            <span className="text-2xl">📈</span>
          </div>
          <p className="text-3xl font-bold text-white">+{analytics?.monthlyGrowth || 0}%</p>
          <p className="text-green-400 text-sm mt-2">vs last month</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {analytics?.recentActivity.length ? (
            analytics.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between py-3 border-b border-gray-800 last:border-b-0">
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {activity.type === 'dm_sent' ? '📤' : '🤖'}
                  </span>
                  <span className="text-gray-300">{activity.message}</span>
                </div>
                <span className="text-gray-500 text-sm">
                  {new Date(activity.created_at).toLocaleDateString()}
                </span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  )
}
