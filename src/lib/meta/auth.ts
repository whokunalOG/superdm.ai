/**
 * Meta OAuth Configuration and Utilities
 * Uses Facebook Login with Instagram Graph API permissions
 */

export const META_OAUTH_CONFIG = {
  authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  scopes: [
    'instagram_basic',
    'instagram_manage_messages',
    'instagram_manage_comments',
    'pages_manage_metadata',
    'pages_read_engagement',
    'pages_messaging',
  ],
}

export interface MetaTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface MetaLongLivedTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface MetaPage {
  id: string
  name: string
  access_token: string
  instagram_business_account?: {
    id: string
  }
}

export interface MetaInstagramAccount {
  id: string
  username: string
  name?: string
  profile_picture_url?: string
}

/**
 * Generate Meta OAuth authorization URL
 */
export function getMetaAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/meta/callback`,
    scope: META_OAUTH_CONFIG.scopes.join(','),
    response_type: 'code',
    state,
  })

  return `${META_OAUTH_CONFIG.authUrl}?${params.toString()}`
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(code: string): Promise<MetaTokenResponse> {
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/meta/callback`,
    code,
  })

  const response = await fetch(`${META_OAUTH_CONFIG.tokenUrl}?${params.toString()}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Token exchange failed: ${error.error?.message || response.statusText}`)
  }

  return response.json()
}

/**
 * Exchange short-lived token for long-lived token (60 days)
 */
export async function exchangeForLongLivedToken(shortLivedToken: string): Promise<MetaLongLivedTokenResponse> {
  const params = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    fb_exchange_token: shortLivedToken,
  })

  const response = await fetch(`https://graph.facebook.com/v18.0/oauth/access_token?${params.toString()}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Long-lived token exchange failed: ${error.error?.message || response.statusText}`)
  }

  return response.json()
}

/**
 * Refresh a long-lived token (extends expiry to 60 days from refresh)
 */
export async function refreshLongLivedToken(token: string): Promise<MetaLongLivedTokenResponse> {
  const params = new URLSearchParams({
    grant_type: 'fb_refresh_token',
    client_id: process.env.META_APP_ID!,
    client_secret: process.env.META_APP_SECRET!,
    fb_exchange_token: token,
  })

  const response = await fetch(`https://graph.facebook.com/v18.0/oauth/access_token?${params.toString()}`)
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Token refresh failed: ${error.error?.message || response.statusText}`)
  }

  return response.json()
}

/**
 * Get Facebook Pages associated with the user
 */
export async function getUserPages(accessToken: string): Promise<MetaPage[]> {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}&fields=id,name,access_token,instagram_business_account`
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to fetch pages: ${error.error?.message || response.statusText}`)
  }

  const data = await response.json()
  return data.data || []
}

/**
 * Get Instagram Business Account details
 */
export async function getInstagramAccount(
  instagramAccountId: string,
  pageAccessToken: string
): Promise<MetaInstagramAccount> {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/${instagramAccountId}?access_token=${pageAccessToken}&fields=id,username,name,profile_picture_url`
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to fetch Instagram account: ${error.error?.message || response.statusText}`)
  }

  return response.json()
}

/**
 * Subscribe page to webhooks
 */
export async function subscribePageToWebhooks(pageId: string, pageAccessToken: string): Promise<void> {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/${pageId}/subscribed_apps`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_token: pageAccessToken,
        subscribed_fields: ['messages', 'messaging_postbacks', 'mention', 'comments'],
      }),
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(`Failed to subscribe to webhooks: ${error.error?.message || response.statusText}`)
  }
}
