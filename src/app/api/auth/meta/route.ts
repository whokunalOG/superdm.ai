import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getMetaAuthUrl } from '@/lib/meta/auth'
import crypto from 'crypto'

/**
 * Initiate Meta OAuth flow
 * GET /api/auth/meta
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Generate a state parameter for CSRF protection
    const state = crypto.randomBytes(32).toString('hex')
    
    // Store state in a cookie for verification
    const authUrl = getMetaAuthUrl(state)
    
    const response = NextResponse.redirect(authUrl)
    
    // Set state cookie (valid for 10 minutes)
    response.cookies.set('meta_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600,
      path: '/',
    })

    // Store user ID in cookie to retrieve after OAuth
    response.cookies.set('meta_oauth_user_id', user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 600,
      path: '/',
    })

    return response
  } catch (error: any) {
    console.error('Meta OAuth initiation error:', error)
    return NextResponse.json(
      { error: 'Failed to initiate OAuth flow' },
      { status: 500 }
    )
  }
}
