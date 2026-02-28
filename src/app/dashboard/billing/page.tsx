'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// Force dynamic rendering
export const dynamic = 'force-dynamic'
import { PLANS, type PlanId } from '@/lib/stripe'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface Subscription {
  id: string
  plan_id: PlanId
  status: string
  current_period_end: string
  cancel_at_period_end: boolean
  dm_limit_per_month: number
  automation_limit: number
}

interface Usage {
  dms_sent: number
  automations_active: number
  dm_limit: number
  automation_limit: number
  plan_id: PlanId
}

export default function BillingPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [usage, setUsage] = useState<Usage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBillingData()
  }, [])

  const fetchBillingData = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setError('User not authenticated')
        return
      }

      // Fetch subscription
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single()

      setSubscription(subData)

      // Fetch usage
      const { data: usageData } = await supabase
        .rpc('get_current_usage', { p_user_id: user.id })
        .single()

      setUsage(usageData)
    } catch (err) {
      setError('Failed to load billing data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpgrade = async (planId: PlanId) => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, userId: user.id })
      })

      const { sessionId } = await response.json()
      
      const stripe = await stripePromise
      stripe?.redirectToCheckout({ sessionId })
    } catch (err) {
      setError('Failed to initiate checkout')
    }
  }

  const handleManageSubscription = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) return

      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      })

      const { url } = await response.json()
      window.location.href = url
    } catch (err) {
      setError('Failed to open billing portal')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-800 rounded w-1/3 mb-8"></div>
            <div className="h-64 bg-gray-800 rounded mb-8"></div>
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-96 bg-gray-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Billing & Plans</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Current Plan & Usage */}
        {subscription && usage && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-2xl font-bold text-purple-400 capitalize">
                  {subscription.plan_id}
                </p>
                <p className="text-gray-400">
                  Status: <span className="capitalize">{subscription.status}</span>
                </p>
                {subscription.cancel_at_period_end && (
                  <p className="text-yellow-400 text-sm mt-1">
                    Cancels at period end
                  </p>
                )}
              </div>
              {subscription.plan_id !== 'free' && (
                <button
                  onClick={handleManageSubscription}
                  className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors"
                >
                  Manage Subscription
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
              <div>
                <p className="text-gray-400 text-sm">DMs Used</p>
                <p className="text-lg font-semibold">
                  {usage.dms_sent} / {usage.dm_limit === -1 ? '∞' : usage.dm_limit}
                </p>
                <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                  <div 
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ 
                      width: `${usage.dm_limit === -1 ? 100 : (usage.dms_sent / usage.dm_limit) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Active Automations</p>
                <p className="text-lg font-semibold">
                  {usage.automations_active} / {usage.automation_limit === -1 ? '∞' : usage.automation_limit}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Plans */}
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(PLANS).map(([planId, plan]) => {
            const isCurrentPlan = subscription?.plan_id === planId
            const isUpgrade = subscription && (
              (planId === 'starter' && subscription.plan_id === 'free') ||
              (planId === 'pro' && subscription.plan_id !== 'pro')
            )

            return (
              <div
                key={planId}
                className={`bg-gray-900 border rounded-lg p-6 ${
                  isCurrentPlan 
                    ? 'border-purple-500' 
                    : 'border-gray-800 hover:border-gray-700'
                } transition-colors`}
              >
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className="text-3xl font-bold mb-4">
                  ${plan.price / 100}
                  <span className="text-gray-400 text-base font-normal">/month</span>
                </p>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-300">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
                      {feature}
                    </li>
                  ))}
                </ul>

                {isCurrentPlan ? (
                  <button
                    disabled
                    className="w-full bg-purple-600 text-white py-2 rounded-lg opacity-50 cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                ) : planId === 'free' ? (
                  <button
                    disabled
                    className="w-full bg-gray-800 text-gray-400 py-2 rounded-lg cursor-not-allowed"
                  >
                    Downgrade
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpgrade(planId as PlanId)}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    {isUpgrade ? 'Upgrade' : 'Subscribe'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
