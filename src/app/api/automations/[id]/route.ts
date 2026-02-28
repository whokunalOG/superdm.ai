import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteParams {
  params: {
    id: string
  }
}

/**
 * Update an automation
 * PATCH /api/automations/:id
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = createClient()
    const { id } = params
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { keyword, dm_message, is_active } = body

    // Build update object with only provided fields
    const updates: any = {}
    if (keyword !== undefined) {
      if (keyword.length < 1 || keyword.length > 50) {
        return NextResponse.json(
          { error: 'Keyword must be between 1 and 50 characters' },
          { status: 400 }
        )
      }
      updates.keyword = keyword.toLowerCase().trim()
    }
    
    if (dm_message !== undefined) {
      if (dm_message.length < 1 || dm_message.length > 1000) {
        return NextResponse.json(
          { error: 'Message must be between 1 and 1000 characters' },
          { status: 400 }
        )
      }
      updates.dm_message = dm_message.trim()
    }
    
    if (is_active !== undefined) {
      updates.is_active = is_active
    }

    updates.updated_at = new Date().toISOString()

    // Verify ownership and update
    const { data: automation, error } = await supabase
      .from('automations')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'An automation with this keyword already exists' },
          { status: 409 }
        )
      }

      console.error('Failed to update automation:', error)
      return NextResponse.json(
        { error: 'Failed to update automation' },
        { status: 500 }
      )
    }

    if (!automation) {
      return NextResponse.json(
        { error: 'Automation not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ automation })
  } catch (error: any) {
    console.error('Update automation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Delete an automation
 * DELETE /api/automations/:id
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const supabase = createClient()
    const { id } = params
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { error } = await supabase
      .from('automations')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Failed to delete automation:', error)
      return NextResponse.json(
        { error: 'Failed to delete automation' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete automation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
