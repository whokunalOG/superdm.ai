import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { InstagramGraphAPI } from '@/lib/meta/graph-api'
import { decryptToken } from '@/lib/encryption'
import { Database } from '@/types/database'

// Initialize Supabase admin client lazily to avoid build-time errors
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
 * Webhook Verification (GET request)
 * Meta sends a verification request when setting up the webhook
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  // Verify the mode and token
  if (mode === 'subscribe' && token === process.env.META_VERIFY_TOKEN) {
    console.log('Webhook verified successfully')
    // Return the challenge to confirm verification
    return new NextResponse(challenge, { status: 200 })
  }

  console.error('Webhook verification failed')
  return NextResponse.json({ error: 'Verification failed' }, { status: 403 })
}

/**
 * Webhook Event Handler (POST request)
 * Receives all webhook events from Meta
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Webhook received:', JSON.stringify(body, null, 2))

    const supabase = getSupabaseAdmin()
    
    // Store the webhook event for debugging and replay
    const { data: eventRecord, error: eventError } = await supabase
      .from('webhook_events')
      .insert({
        event_type: body.object || 'unknown',
        payload: body as any,
        processed: false,
      } as any)
      .select()
      .single()

    if (eventError) {
      console.error('Failed to store webhook event:', eventError)
    }

    // Process the webhook based on the object type
    if (body.object === 'instagram') {
      await processInstagramWebhook(body)
    } else if (body.object === 'page') {
      await processPageWebhook(body)
    }

    // Mark event as processed
    if (eventRecord) {
      await (supabase
        .from('webhook_events') as any)
        .update({ processed: true, processed_at: new Date().toISOString() })
        .eq('id', (eventRecord as any).id)
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Webhook processing error:', error)
    // Still return 200 to prevent Meta from retrying
    return NextResponse.json({ success: true }, { status: 200 })
  }
}

/**
 * Process Instagram-specific webhook events
 */
async function processInstagramWebhook(body: any) {
  const entries = body.entry || []

  for (const entry of entries) {
    const changes = entry.changes || []

    for (const change of changes) {
      const { field, value } = change

      switch (field) {
        case 'mentions':
          // Handle mentions
          await handleMention(value)
          break
        case 'story_insights':
          // Handle story insights (not needed for DM automation)
          break
        default:
          console.log(`Unhandled Instagram field: ${field}`)
      }
    }
  }
}

/**
 * Process Page webhook events
 * This is where we receive comments and messages
 */
async function processPageWebhook(body: any) {
  const entries = body.entry || []

  for (const entry of entries) {
    const pageId = entry.id
    const changes = entry.changes || []

    for (const change of changes) {
      const { field, value } = change

      switch (field) {
        case 'feed':
          // Handle comments on posts
          if (value.item === 'comment' && value.verb === 'add') {
            await handleComment(value, pageId)
          }
          break
        case 'messages':
          // Handle incoming messages (optional: auto-reply)
          await handleMessage(value, pageId)
          break
        case 'messaging_postbacks':
          // Handle postback events
          await handlePostback(value, pageId)
          break
        default:
          console.log(`Unhandled Page field: ${field}`)
      }
    }
  }
}

/**
 * Handle a new comment on an Instagram post
 */
async function handleComment(commentData: any, pageId: string) {
  try {
    const {
      comment_id,
      sender_name,
      sender_id,
      post_id,
      message: commentText,
    } = commentData

    console.log(`New comment from ${sender_name}: ${commentText}`)

    const supabase = getSupabaseAdmin()
    
    // Find the Instagram account associated with this page
    const { data: account, error: accountError } = await supabase
      .from('instagram_accounts')
      .select('*')
      .eq('page_id', pageId)
      .eq('is_active', true)
      .single()

    if (accountError || !account) {
      console.error('No Instagram account found for page:', pageId)
      return
    }

    // Get all active automations for this account
    const { data: automations, error: automationError } = await supabase
      .from('automations')
      .select('*')
      .eq('instagram_account_id', (account as any).id)
      .eq('is_active', true)

    if (automationError || !automations || automations.length === 0) {
      console.log('No active automations found for account:', (account as any).id)
      return
    }

    // Check if comment matches any keyword
    const lowerComment = commentText.toLowerCase()
    
    for (const automation of automations as any[]) {
      const keyword = automation.keyword.toLowerCase()
      
      // Check for exact match or contains
      if (lowerComment.includes(keyword)) {
        console.log(`Keyword "${automation.keyword}" matched! Sending DM...`)
        
        // Send the DM
        await sendDirectMessage(
          account,
          sender_id,
          sender_name,
          automation.dm_message,
          comment_id,
          automation.id
        )

        // Increment trigger count
        await (supabase
          .from('automations') as any)
          .update({ 
            trigger_count: automation.trigger_count + 1,
            updated_at: new Date().toISOString()
          })
          .eq('id', automation.id)

        // Only trigger the first matching automation
        break
      }
    }
  } catch (error) {
    console.error('Error handling comment:', error)
  }
}

/**
 * Send a direct message via Instagram Graph API
 */
async function sendDirectMessage(
  account: any,
  recipientId: string,
  recipientUsername: string,
  message: string,
  commentId: string,
  automationId: string
) {
  try {
    // Decrypt the access token
    const accessToken = decryptToken(account.page_access_token)

    // Initialize the Graph API client
    const graphAPI = new InstagramGraphAPI(accessToken)

    // Send the message
    const result = await graphAPI.sendMessageFromComment(
      account.instagram_user_id,
      recipientId,
      message
    )

    console.log('DM sent successfully:', result)

    const supabase = getSupabaseAdmin()
    
    // Log the successful DM
    await (supabase.from('dm_logs') as any).insert({
      automation_id: automationId,
      recipient_id: recipientId,
      recipient_username: recipientUsername,
      comment_id: commentId,
      message_sent: message,
      status: 'sent',
      sent_at: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Failed to send DM:', error)

    const supabase = getSupabaseAdmin()
    
    // Log the failed DM
    await (supabase.from('dm_logs') as any).insert({
      automation_id: automationId,
      recipient_id: recipientId,
      recipient_username: recipientUsername,
      comment_id: commentId,
      message_sent: message,
      status: 'failed',
      error_message: error.message || 'Unknown error',
      sent_at: new Date().toISOString(),
    })
  }
}

/**
 * Handle a mention on Instagram
 */
async function handleMention(mentionData: any) {
  console.log('Mention received:', mentionData)
  // Implement mention handling if needed
}

/**
 * Handle an incoming message
 */
async function handleMessage(messageData: any, pageId: string) {
  console.log('Message received:', messageData)
  // Implement auto-reply or message handling if needed
}

/**
 * Handle a messaging postback
 */
async function handlePostback(postbackData: any, pageId: string) {
  console.log('Postback received:', postbackData)
  // Implement postback handling if needed
}
