import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = headers().get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any
        const userId = session.metadata.userId
        const planId = session.metadata.planId

        // Get plan details
        const { data: plan } = await supabase
          .from('pricing_plans')
          .select('*')
          .eq('id', planId)
          .single()

        if (!plan) {
          throw new Error(`Plan not found: ${planId}`)
        }

        // Update or create subscription
        await supabase
          .from('subscriptions')
          .upsert({
            user_id: userId,
            stripe_customer_id: session.customer,
            stripe_subscription_id: session.subscription,
            plan_id: planId,
            status: 'active',
            current_period_start: new Date(session.created * 1000).toISOString(),
            current_period_end: new Date(session.created * 1000).toISOString(), // Will be updated by subscription.updated
            dm_limit_per_month: plan.dm_limit_per_month,
            automation_limit: plan.automation_limit,
          })

        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as any
        const subscriptionId = invoice.subscription

        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          
          // Update subscription in database
          await supabase
            .from('subscriptions')
            .update({
              status: subscription.status,
              current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
              current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
              cancel_at_period_end: subscription.cancel_at_period_end,
            })
            .eq('stripe_subscription_id', subscriptionId)
        }

        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any
        
        // Update subscription in database
        await supabase
          .from('subscriptions')
          .update({
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
          })
          .eq('stripe_subscription_id', subscription.id)

        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any
        
        // Update subscription in database
        await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
            stripe_subscription_id: null, // Clear subscription ID
          })
          .eq('stripe_subscription_id', subscription.id)

        // Reset to free plan
        await supabase
          .from('subscriptions')
          .update({
            plan_id: 'free',
            dm_limit_per_month: 100,
            automation_limit: 1,
          })
          .eq('stripe_subscription_id', null)
          .eq('status', 'canceled')

        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
