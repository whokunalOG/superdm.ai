export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      instagram_accounts: {
        Row: {
          id: string
          user_id: string
          instagram_user_id: string
          instagram_username: string
          page_id: string
          page_name: string
          page_access_token: string
          token_expires_at: string
          profile_picture_url: string | null
          is_active: boolean
          webhook_subscribed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          instagram_user_id: string
          instagram_username: string
          page_id: string
          page_name: string
          page_access_token: string
          token_expires_at: string
          profile_picture_url?: string | null
          is_active?: boolean
          webhook_subscribed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          instagram_user_id?: string
          instagram_username?: string
          page_id?: string
          page_name?: string
          page_access_token?: string
          token_expires_at?: string
          profile_picture_url?: string | null
          is_active?: boolean
          webhook_subscribed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      automations: {
        Row: {
          id: string
          user_id: string
          instagram_account_id: string
          keyword: string
          dm_message: string
          is_active: boolean
          trigger_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          instagram_account_id: string
          keyword: string
          dm_message: string
          is_active?: boolean
          trigger_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          instagram_account_id?: string
          keyword?: string
          dm_message?: string
          is_active?: boolean
          trigger_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      dm_logs: {
        Row: {
          id: string
          automation_id: string
          recipient_id: string
          recipient_username: string
          comment_id: string | null
          message_sent: string
          status: 'sent' | 'failed' | 'pending'
          error_message: string | null
          sent_at: string
          created_at: string
        }
        Insert: {
          id?: string
          automation_id: string
          recipient_id: string
          recipient_username: string
          comment_id?: string | null
          message_sent: string
          status?: 'sent' | 'failed' | 'pending'
          error_message?: string | null
          sent_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          automation_id?: string
          recipient_id?: string
          recipient_username?: string
          comment_id?: string | null
          message_sent?: string
          status?: 'sent' | 'failed' | 'pending'
          error_message?: string | null
          sent_at?: string
          created_at?: string
        }
      }
      webhook_events: {
        Row: {
          id: string
          event_type: string
          payload: Json
          processed: boolean
          processed_at: string | null
          error_message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          event_type: string
          payload: Json
          processed?: boolean
          processed_at?: string | null
          error_message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          event_type?: string
          payload?: Json
          processed?: boolean
          processed_at?: string | null
          error_message?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
