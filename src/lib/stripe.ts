import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    dmLimit: 100,
    automationLimit: 1,
    features: ['100 DMs/month', '1 automation', 'Basic support']
  },
  starter: {
    name: 'Starter',
    price: 600, // $6.00 in cents
    dmLimit: 1000,
    automationLimit: 5,
    features: ['1,000 DMs/month', '5 automations', 'Priority support', 'Advanced analytics']
  },
  pro: {
    name: 'Pro',
    price: 1800, // $18.00 in cents
    dmLimit: 10000,
    automationLimit: -1, // unlimited
    features: ['Unlimited DMs/month', 'Unlimited automations', '24/7 support', 'Custom features']
  }
} as const

export type PlanId = keyof typeof PLANS

export { stripe }
