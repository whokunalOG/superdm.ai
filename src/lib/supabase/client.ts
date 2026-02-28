import { createBrowserClient } from '@supabase/ssr'

// Mock client for when env vars are missing
const mockClient = {
  auth: {
    getUser: () => Promise.resolve({ data: { user: null }, error: null }),
    signInWithPassword: () => Promise.resolve({ error: new Error('Supabase not configured') }),
    signUp: () => Promise.resolve({ error: new Error('Supabase not configured') }),
    signOut: () => Promise.resolve({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ data: null, error: null }),
  }),
} as any

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  // Check if env vars are missing or still have placeholder values
  const isValidUrl = url && url.startsWith('http') && !url.includes('your_')
  const isValidKey = key && key.length > 10 && !key.includes('your_')
  
  if (!isValidUrl || !isValidKey) {
    console.warn('Supabase environment variables not configured - using mock client')
    return mockClient
  }
  
  return createBrowserClient(url, key)
}
