import { Automation } from '@/types/automation'

interface AutomationListProps {
  automations: Automation[]
  onDelete: (id: string) => void
  onToggle: (id: string, isActive: boolean) => void
}

export function AutomationList({ automations, onDelete, onToggle }: AutomationListProps) {
  if (automations.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
        <div className="mx-auto w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-white mb-2">
          No automations yet
        </h3>
        <p className="text-gray-400">
          Create your first automation to start sending automatic DMs
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {automations.map((automation) => (
        <div
          key={automation.id}
          className="bg-gray-900 border border-gray-800 rounded-lg p-6 hover:bg-gray-800 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">
                  @{automation.instagram_account?.instagram_username}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    automation.is_active
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {automation.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
              
              <div className="mb-3">
                <span className="text-sm text-gray-400">Trigger keyword:</span>
                <span className="ml-2 font-mono text-sm bg-gray-800 px-2 py-1 rounded text-purple-400">
                  {automation.keyword}
                </span>
              </div>
              
              <div className="mb-3">
                <span className="text-sm text-gray-400">DM Message:</span>
                <p className="mt-1 text-gray-300 whitespace-pre-wrap">
                  {automation.dm_message}
                </p>
              </div>
              
              <div className="text-sm text-gray-500">
                Triggered {automation.trigger_count} times
              </div>
            </div>
            
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => onToggle(automation.id, automation.is_active)}
                className={`p-2 rounded-lg transition-colors ${
                  automation.is_active
                    ? 'text-yellow-400 hover:bg-yellow-500/10'
                    : 'text-green-400 hover:bg-green-500/10'
                }`}
                title={automation.is_active ? 'Pause' : 'Activate'}
              >
                {automation.is_active ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </button>
              
              <button
                onClick={() => onDelete(automation.id)}
                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Delete"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
