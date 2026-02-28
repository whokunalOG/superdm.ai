import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Get all automations for the current user
 * GET /api/automations
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { data: automations, error } = await supabase
      .from('automations')
      .select(`
        *,
        instagram_account:instagram_account_id (
          instagram_username,
          instagram_user_id
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch automations:', error)
      return NextResponse.json(
        { error: 'Failed to fetch automations' },
        { status: 500 }
      )
    }

    return NextResponse.json({ automations })
  } catch (error: any) {
    console.error('Get automations error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Create a new automation
 * POST /api/automations
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { instagram_account_id, keyword, dm_message } = body

    // Validate required fields
    if (!instagram_account_id || !keyword || !dm_message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate keyword length
    if (keyword.length < 1 || keyword.length > 50) {
      return NextResponse.json(
        { error: 'Keyword must be between 1 and 50 characters' },
        { status: 400 }
      )
    }

    // Validate message length
    if (dm_message.length < 1 || dm_message.length > 1000) {
      return NextResponse.json(
        { error: 'Message must be between 1 and 1000 characters' },
        { status: 400 }
      )
    }

    // Verify the Instagram account belongs to the user
    const { data: account, error: accountError } = await supabase
      .from('instagram_accounts')
      .select('id')
      .eq('id', instagram_account_id)
      .eq('user_id', user.id)
      .single()

    if (accountError || !account) {
      return NextResponse.json(
        { error: 'Invalid Instagram account' },
        { status: 403 }
      )
    }

    // Create the automation
    const { data: automation, error } = await supabase
      .from('automations')
      .insert({
        user_id: user.id,
        instagram_account_id,
        keyword: keyword.toLowerCase().trim(),
        dm_message: dm_message.trim(),
        is_active: true,
        trigger_count: 0,
      })
      .select()
      .single()

    if (error) {
      // Handle unique constraint violation
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'An automation with this keyword already exists for this account' },
          { status: 409 }
        )
      }

      console.error('Failed to create automation:', error)
      return NextResponse.json(
        { error: 'Failed to create automation' },
        { status: 500 }
      )
    }

    return NextResponse.json({ automation }, { status: 201 })
  } catch (error: any) {
    console.error('Create automation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
