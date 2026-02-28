export interface Automation {
  id: string
  user_id: string
  instagram_account_id: string
  keyword: string
  dm_message: string
  is_active: boolean
  trigger_count: number
  created_at: string
  updated_at: string
  instagram_account?: {
    instagram_username: string
    instagram_user_id: string
  }
}
