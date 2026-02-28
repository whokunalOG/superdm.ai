import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import {
  exchangeCodeForToken,
  exchangeForLongLivedToken,
  getUserPages,
  getInstagramAccount,
  subscribePageToWebhooks,
} from '@/lib/meta/auth'
import { encryptToken } from '@/lib/encryption'
import { Database } from '@/types/database'

// Initialize Supabase admin client lazily
let supabaseAdmin: ReturnType<typeof createClient<Database>>

function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    
    if (!url || !key) {
      throw new Error('Supabase environment variables are required')
    }
    
    supabaseAdmin = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return supabaseAdmin
}

/**
 * Meta OAuth Callback Handler
 * GET /api/auth/meta/callback
 */
export async function GET(request: NextRequest) {
  const cookieStore = cookies()
  
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')
    const errorDescription = searchParams.get('error_description')

    // Get stored state from cookie
    const storedState = cookieStore.get('meta_oauth_state')?.value
    const userId = cookieStore.get('meta_oauth_user_id')?.value

    // Handle OAuth errors
    if (error) {
      console.error('Meta OAuth error:', error, errorDescription)
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=${encodeURIComponent(errorDescription || error)}`
      )
    }

    // Validate state parameter (CSRF protection)
    if (!state || state !== storedState) {
      console.error('Invalid state parameter')
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=invalid_state`
      )
    }

    if (!code) {
      console.error('No authorization code received')
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=no_code`
      )
    }

    if (!userId) {
      console.error('No user ID found in session')
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/login?error=session_expired`
      )
    }

    // Step 1: Exchange code for short-lived token
    console.log('Exchanging code for token...')
    const tokenResponse = await exchangeCodeForToken(code)

    // Step 2: Exchange for long-lived token (60 days)
    console.log('Exchanging for long-lived token...')
    const longLivedToken = await exchangeForLongLivedToken(
      tokenResponse.access_token
    )

    // Step 3: Get user's Facebook Pages
    console.log('Fetching user pages...')
    const pages = await getUserPages(longLivedToken.access_token)

    if (pages.length === 0) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=no_pages`
      )
    }

    // Step 4: Find pages with Instagram Business Accounts
    const pagesWithInstagram = pages.filter(
      (page) => page.instagram_business_account
    )

    if (pagesWithInstagram.length === 0) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=no_instagram_account`
      )
    }

    const supabase = getSupabaseAdmin()
    
    // Step 5: Process each connected Instagram account
    const connectedAccounts = []
    
    for (const page of pagesWithInstagram) {
      const instagramAccountId = page.instagram_business_account!.id

      // Get Instagram account details
      const instagramAccount = await getInstagramAccount(
        instagramAccountId,
        page.access_token
      )

      // Calculate token expiry
      const tokenExpiresAt = new Date()
      tokenExpiresAt.setSeconds(
        tokenExpiresAt.getSeconds() + longLivedToken.expires_in
      )

      // Encrypt the page access token
      const encryptedToken = encryptToken(page.access_token)

      // Store in database
      const { data: accountData, error: dbError } = await (supabase
        .from('instagram_accounts') as any)
        .upsert(
          {
            user_id: userId,
            instagram_user_id: instagramAccountId,
            instagram_username: instagramAccount.username,
            page_id: page.id,
            page_name: page.name,
            page_access_token: encryptedToken,
            token_expires_at: tokenExpiresAt.toISOString(),
            profile_picture_url: instagramAccount.profile_picture_url,
            is_active: true,
            webhook_subscribed: false,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'user_id,instagram_user_id',
          }
        )
        .select()
        .single()

      if (dbError) {
        console.error('Failed to store account:', dbError)
        continue
      }

      // Subscribe page to webhooks
      try {
        await subscribePageToWebhooks(page.id, page.access_token)
        
        // Update webhook subscription status
        await (supabase
          .from('instagram_accounts') as any)
          .update({ webhook_subscribed: true })
          .eq('id', accountData.id)
      } catch (webhookError) {
        console.error('Failed to subscribe to webhooks:', webhookError)
      }

      connectedAccounts.push({
        username: instagramAccount.username,
        pageName: page.name,
      })
    }

    // Clear OAuth cookies
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?success=true`
    )
    response.cookies.delete('meta_oauth_state')
    response.cookies.delete('meta_oauth_user_id')

    console.log('Meta OAuth completed successfully:', connectedAccounts)
    return response
  } catch (error: any) {
    console.error('Meta OAuth callback error:', error)
    
    // Clear OAuth cookies on error
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`
    )
    response.cookies.delete('meta_oauth_state')
    response.cookies.delete('meta_oauth_user_id')
    
    return response
  }
}
