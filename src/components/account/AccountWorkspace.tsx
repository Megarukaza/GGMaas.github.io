import { useState } from 'react'
import { getErrorMessage } from '../../errorHandling'
import { logout } from '../../api'
import type { Account, ContentKind } from '../../types'
import AdminManager from './admin/AdminManager'
import AuthorizationEndpointControl from './AuthorizationEndpointControl'
import type { AuthorizationEndpointControlProps } from './AuthorizationEndpointControl'

type Props = {
  account: Account
  accountLoading: boolean
  emptyPreviews: Record<ContentKind, boolean>
  authorizationTest: AuthorizationEndpointControlProps
  onAccountChange: (account: Account | null) => void
  onContentChanged: () => Promise<void>
  onEmptyPreviewChange: (kind: ContentKind, enabled: boolean) => void
  onSignedOut: () => void
}

export default function AccountWorkspace({
  account,
  accountLoading,
  emptyPreviews,
  authorizationTest,
  onAccountChange,
  onContentChanged,
  onEmptyPreviewChange,
  onSignedOut,
}: Props) {
  const [logoutPending, setLogoutPending] = useState(false)
  const [workspaceMessage, setWorkspaceMessage] = useState('')
  const canManageContent = account.roles.some((role) => role === 'Admin' || role === 'Editor')

  async function signOut() {
    setLogoutPending(true)
    setWorkspaceMessage('')
    try {
      await logout()
      onAccountChange(null)
      onSignedOut()
    } catch (error) {
      console.error('Portfolio logout failed:', error)
      setWorkspaceMessage(getErrorMessage(error, 'Could not log out.'))
    } finally {
      setLogoutPending(false)
    }
  }

  return (
    <section id="account-workspace-view">
      <div className="account-workspace-header">
        <h2 id="account-workspace-title">
          {canManageContent ? 'Content manager' : 'Account'}
        </h2>
        <p id="account-workspace-message" role="status" aria-live="polite">
          {workspaceMessage || (canManageContent
            ? `Signed in as ${account.email}.`
            : 'This account does not have content-management permissions.')}
        </p>
        <button
          type="button"
          className="account-secondary-btn"
          disabled={logoutPending}
          onClick={() => void signOut()}
        >
          {logoutPending ? 'Logging out…' : 'Log out'}
        </button>
      </div>
      <AuthorizationEndpointControl
        {...authorizationTest}
        disabled={accountLoading}
      />
      {canManageContent && (
        <AdminManager
          emptyPreviews={emptyPreviews}
          onContentChanged={onContentChanged}
          onEmptyPreviewChange={onEmptyPreviewChange}
        />
      )}
    </section>
  )
}
