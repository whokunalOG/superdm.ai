/**
 * Instagram Graph API Client
 * Handles all interactions with Meta's Instagram Graph API
 */

import { decryptToken } from '@/lib/encryption'

export interface SendMessageRequest {
  recipientId: string
  message: string
}

export interface SendMessageResponse {
  recipient_id: string
  message_id: string
}

export interface InstagramConversation {
  id: string
  participants: {
    data: Array<{
      id: string
      username: string
      name?: string
    }>
  }
  updated_time: string
}

export interface InstagramMessage {
  id: string
  from: {
    id: string
    username: string
  }
  message: string
  created_time: string
}

export class InstagramGraphAPI {
  private baseUrl = 'https://graph.facebook.com/v18.0'
  private accessToken: string

  constructor(accessToken: string, isEncrypted: boolean = false) {
    this.accessToken = isEncrypted ? decryptToken(accessToken) : accessToken
  }

  /**
   * Send a direct message to an Instagram user
   * POST /{ig-user-id}/messages
   */
  async sendMessage(
    instagramUserId: string,
    recipientId: string,
    message: string
  ): Promise<SendMessageResponse> {
    const response = await fetch(
      `${this.baseUrl}/${instagramUserId}/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: { id: recipientId },
          message: { text: message },
          access_token: this.accessToken,
        }),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to send message: ${error.error?.message || response.statusText}`
      )
    }

    return response.json()
  }

  /**
   * Send a message reply to a comment
   * This creates a conversation thread with the commenter
   */
  async sendMessageFromComment(
    instagramUserId: string,
    commenterId: string,
    message: string
  ): Promise<SendMessageResponse> {
    // First, get or create a conversation with the commenter
    const conversationId = await this.getOrCreateConversation(
      instagramUserId,
      commenterId
    )

    // Then send the message in that conversation
    return this.sendMessage(instagramUserId, commenterId, message)
  }

  /**
   * Get conversations for the Instagram account
   */
  async getConversations(instagramUserId: string): Promise<InstagramConversation[]> {
    const response = await fetch(
      `${this.baseUrl}/${instagramUserId}/conversations?access_token=${this.accessToken}&fields=participants,updated_time`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to fetch conversations: ${error.error?.message || response.statusText}`
      )
    }

    const data = await response.json()
    return data.data || []
  }

  /**
   * Get or create a conversation with a specific user
   */
  private async getOrCreateConversation(
    instagramUserId: string,
    userId: string
  ): Promise<string> {
    const conversations = await this.getConversations(instagramUserId)
    
    const existingConversation = conversations.find((conv) =>
      conv.participants.data.some((p) => p.id === userId)
    )

    if (existingConversation) {
      return existingConversation.id
    }

    // If no conversation exists, we'll create one by sending the first message
    // The conversation will be created automatically
    return ''
  }

  /**
   * Get messages from a conversation
   */
  async getMessages(conversationId: string): Promise<InstagramMessage[]> {
    const response = await fetch(
      `${this.baseUrl}/${conversationId}/messages?access_token=${this.accessToken}&fields=id,from,message,created_time`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to fetch messages: ${error.error?.message || response.statusText}`
      )
    }

    const data = await response.json()
    return data.data || []
  }

  /**
   * Get comment details
   */
  async getComment(commentId: string): Promise<{
    id: string
    from: { id: string; username: string }
    message: string
    created_time: string
  }> {
    const response = await fetch(
      `${this.baseUrl}/${commentId}?access_token=${this.accessToken}&fields=id,from,message,created_time`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to fetch comment: ${error.error?.message || response.statusText}`
      )
    }

    return response.json()
  }

  /**
   * Reply to a comment (public reply, not DM)
   */
  async replyToComment(commentId: string, message: string): Promise<{ id: string }> {
    const response = await fetch(
      `${this.baseUrl}/${commentId}/replies`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          access_token: this.accessToken,
        }),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to reply to comment: ${error.error?.message || response.statusText}`
      )
    }

    return response.json()
  }

  /**
   * Hide/Unhide a comment
   */
  async hideComment(commentId: string, hide: boolean = true): Promise<boolean> {
    const response = await fetch(
      `${this.baseUrl}/${commentId}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hide,
          access_token: this.accessToken,
        }),
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to hide/unhide comment: ${error.error?.message || response.statusText}`
      )
    }

    const result = await response.json()
    return result.success
  }

  /**
   * Delete a comment
   */
  async deleteComment(commentId: string): Promise<boolean> {
    const response = await fetch(
      `${this.baseUrl}/${commentId}?access_token=${this.accessToken}`,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to delete comment: ${error.error?.message || response.statusText}`
      )
    }

    const result = await response.json()
    return result.success
  }

  /**
   * Get Instagram account insights (analytics)
   */
  async getAccountInsights(
    instagramUserId: string,
    metrics: string[] = ['impressions', 'reach', 'profile_views']
  ): Promise<Array<{ name: string; values: Array<{ value: number }> }>> {
    const response = await fetch(
      `${this.baseUrl}/${instagramUserId}/insights?access_token=${this.accessToken}&metric=${metrics.join(',')}&period=day`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to fetch insights: ${error.error?.message || response.statusText}`
      )
    }

    const data = await response.json()
    return data.data || []
  }

  /**
   * Validate token and get token metadata
   */
  async debugToken(): Promise<{
    data: {
      app_id: string
      type: string
      application: string
      data_access_expires_at: number
      expires_at: number
      is_valid: boolean
      scopes: string[]
      user_id: string
    }
  }> {
    const appToken = `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}`
    const response = await fetch(
      `${this.baseUrl}/debug_token?input_token=${this.accessToken}&access_token=${appToken}`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(
        `Failed to debug token: ${error.error?.message || response.statusText}`
      )
    }

    return response.json()
  }
}
