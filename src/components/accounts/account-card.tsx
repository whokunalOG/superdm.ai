interface AccountCardProps {
  account: {
    id: string
    instagram_user_id: string
    instagram_username: string
    page_name: string
    profile_picture_url: string | null
    is_active: boolean
    webhook_subscribed: boolean
    token_expires_at: string
    automations: Array<{
      id: string
      keyword: string
      is_active: boolean
      trigger_count: number
    }>
  }
  onDelete: (id: string) => void
  onToggle: (id: string, isActive: boolean) => void
}

export function AccountCard({ account, onDelete, onToggle }: AccountCardProps) {
  const expiresAt = new Date(account.token_expires_at)
  const daysUntilExpiry = Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl font-bold">
          {account.profile_picture_url ? (
            <img
              src={account.profile_picture_url}
              alt={account.instagram_username}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            account.instagram_username.charAt(0).toUpperCase()
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              @{account.instagram_username}
            </h3>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                account.is_active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {account.is_active ? 'Active' : 'Paused'}
            </span>
          </div>
          
          <p className="text-sm text-gray-500 mt-1">
            Page: {account.page_name}
          </p>
          
          <div className="flex items-center gap-4 mt-3 text-sm">
            <span className="text-gray-500">
              {account.automations.length} automation{account.automations.length !== 1 ? 's' : ''}
            </span>
            <span className="text-gray-300">|</span>
            <span
              className={`${
                daysUntilExpiry < 7
                  ? 'text-red-600 font-medium'
                  : daysUntilExpiry < 30
                  ? 'text-yellow-600'
                  : 'text-green-600'
              }`}
            >
              Token expires in {daysUntilExpiry} days
            </span>
          </div>
          
          {!account.webhook_subscribed && (
            <div className="mt-3 text-xs text-yellow-700 bg-yellow-50 border border-yellow-200 rounded px-2 py-1">
              Webhook not subscribed - automations may not work
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
        <button
          onClick={() => onToggle(account.id, account.is_active)}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            account.is_active
              ? 'text-yellow-700 bg-yellow-50 hover:bg-yellow-100'
              : 'text-green-700 bg-green-50 hover:bg-green-100'
          }`}
        >
          {account.is_active ? 'Pause' : 'Activate'}
        </button>
        <button
          onClick={() => onDelete(account.id)}
          className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
        >
          Disconnect
        </button>
      </div>
    </div>
  )
}
