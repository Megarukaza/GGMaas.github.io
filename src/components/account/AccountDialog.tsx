import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ApiError,
  getAuthorizationDemo,
  getCurrentAccount,
  login,
  register,
} from '../../api'
import { apiStatusMeanings, getErrorMessage } from '../../errorHandling'
import type { Account, ContentKind } from '../../types'
import AccountLoginView from './AccountLoginView'
import AccountWorkspace from './AccountWorkspace'
import type { AuthorizationEndpointControlProps } from './AuthorizationEndpointControl'

type Props = {
  account: Account | null
  accountLoading: boolean
  accountError: string
  emptyPreviews: Record<ContentKind, boolean>
  onAccountChange: (account: Account | null) => void
  onClose: () => void
  onContentChanged: () => Promise<void>
  onEmptyPreviewChange: (kind: ContentKind, enabled: boolean) => void
}

export default function AccountDialog({
  account,
  accountLoading,
  accountError,
  emptyPreviews,
  onAccountChange,
  onClose,
  onContentChanged,
  onEmptyPreviewChange,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [loginFeedback, setLoginFeedback] = useState('')
  const [loginIsError, setLoginIsError] = useState(false)
  const [loginKind, setLoginKind] = useState<'guest' | 'admin' | null>(null)
  const [registrationFeedback, setRegistrationFeedback] = useState('')
  const [registrationIsError, setRegistrationIsError] = useState(false)
  const [registrationPending, setRegistrationPending] = useState(false)
  const [loginPending, setLoginPending] = useState(false)
  const [authorizationTestPending, setAuthorizationTestPending] = useState(false)
  const [authorizationTestFeedback, setAuthorizationTestFeedback] = useState('')
  const [authorizationTestIsError, setAuthorizationTestIsError] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  async function submitLogin(event: FormEvent<HTMLFormElement>, kind: 'guest' | 'admin') {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')
    setLoginKind(kind)
    setLoginPending(true)
    setLoginFeedback('Signing in…')
    setLoginIsError(false)
    try {
      await login(email, password)
      const currentAccount = await getCurrentAccount()
      if (!currentAccount) throw new Error('Login succeeded, but the account session could not be loaded.')
      onAccountChange(currentAccount)
      setLoginFeedback('')
    } catch (error) {
      console.error('Portfolio login failed:', error)
      setLoginFeedback(getErrorMessage(error, 'Could not connect to the portfolio API.'))
      setLoginIsError(true)
    } finally {
      setLoginPending(false)
    }
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')
    setRegistrationPending(true)
    setRegistrationFeedback('Creating guest account…')
    setRegistrationIsError(false)
    try {
      await register({
        email,
        password,
        ...(name ? { name } : {}),
      })
      setRegistrationFeedback('Guest account created. You can now sign in.')
    } catch (error) {
      console.error('Guest account registration failed:', error)
      setRegistrationFeedback(getErrorMessage(error, 'Could not create a guest account.'))
      setRegistrationIsError(true)
    } finally {
      setRegistrationPending(false)
    }
  }

  async function testAuthorizationEndpoint() {
    setAuthorizationTestPending(true)
    setAuthorizationTestFeedback('Checking the protected endpoint…')
    setAuthorizationTestIsError(false)
    try {
      const result = await getAuthorizationDemo()
      setAuthorizationTestFeedback(`HTTP 200 OK — ${result.message}`)
    } catch (error) {
      console.error('Authorization demo endpoint check failed:', error)
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setAuthorizationTestFeedback(
          `HTTP ${error.status} — ${apiStatusMeanings[error.status]}`,
        )
      } else {
        setAuthorizationTestFeedback(
          getErrorMessage(error, 'Could not check the authorization endpoint.'),
        )
      }
      setAuthorizationTestIsError(true)
    } finally {
      setAuthorizationTestPending(false)
    }
  }

  function dismissDialog() {
    if (dialogRef.current?.open) dialogRef.current.close()
    onClose()
  }

  const authorizationTest: AuthorizationEndpointControlProps = {
    disabled: accountLoading,
    feedback: authorizationTestFeedback,
    feedbackIsError: authorizationTestIsError,
    pending: authorizationTestPending,
    onTest: () => { void testAuthorizationEndpoint() },
  }

  return (
    <dialog
      className="account-dialog"
      id="account-dialog"
      aria-labelledby={account ? 'account-workspace-title' : 'account-dialog-title'}
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        dismissDialog()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismissDialog()
      }}
    >
      <div className="account-dialog-panel">
        <button
          type="button"
          className="account-close-btn"
          aria-label="Close account window"
          onClick={dismissDialog}
        >
          &times;
        </button>

        {account ? (
          <AccountWorkspace
            account={account}
            accountLoading={accountLoading}
            emptyPreviews={emptyPreviews}
            authorizationTest={authorizationTest}
            onAccountChange={onAccountChange}
            onContentChanged={onContentChanged}
            onEmptyPreviewChange={onEmptyPreviewChange}
            onSignedOut={() => {
              setLoginFeedback('You are now logged out.')
              setLoginIsError(false)
            }}
          />
        ) : (
          <AccountLoginView
            accountLoading={accountLoading}
            accountError={accountError}
            loginFeedback={loginFeedback}
            loginIsError={loginIsError}
            loginKind={loginKind}
            loginPending={loginPending}
            registrationFeedback={registrationFeedback}
            registrationIsError={registrationIsError}
            registrationPending={registrationPending}
            authorizationTest={authorizationTest}
            onLogin={(event, kind) => { void submitLogin(event, kind) }}
            onRegister={(event) => { void submitRegistration(event) }}
          />
        )}
      </div>
    </dialog>
  )
}
