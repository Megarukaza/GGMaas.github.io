import type { FormEvent } from 'react'
import type { AuthorizationEndpointControlProps } from './AuthorizationEndpointControl'
import AuthorizationEndpointControl from './AuthorizationEndpointControl'

type Props = {
  accountLoading: boolean
  accountError: string
  loginFeedback: string
  loginIsError: boolean
  loginKind: 'guest' | 'admin' | null
  loginPending: boolean
  registrationFeedback: string
  registrationIsError: boolean
  registrationPending: boolean
  authorizationTest: AuthorizationEndpointControlProps
  onLogin: (event: FormEvent<HTMLFormElement>, kind: 'guest' | 'admin') => void
  onRegister: (event: FormEvent<HTMLFormElement>) => void
}

export default function AccountLoginView({
  accountLoading,
  accountError,
  loginFeedback,
  loginIsError,
  loginKind,
  loginPending,
  registrationFeedback,
  registrationIsError,
  registrationPending,
  authorizationTest,
  onLogin,
  onRegister,
}: Props) {
  return (
    <section id="account-login-view">
      <h2 id="account-dialog-title">Sign in</h2>
      <p
        className={`account-feedback account-auth-status${accountError ? ' is-error' : ''}`}
        role="status"
        aria-live="polite"
      >
        {accountLoading ? 'Checking your sign-in status…' : accountError}
      </p>
      <div className="account-auth-columns">
        <section className="account-auth-panel" aria-labelledby="guest-account-heading">
          <h3 id="guest-account-heading">Guest</h3>
          <p>Register or sign in as a guest. Guest accounts cannot manage projects or blog posts.</p>

          <form
            className="account-login-form"
            onSubmit={(event) => onLogin(event, 'guest')}
          >
            <h4>Already have a guest account?</h4>
            <label htmlFor="guest-login-email">Email</label>
            <input
              id="guest-login-email"
              name="email"
              type="email"
              autoComplete="username"
              required
            />
            <label htmlFor="guest-login-password">Password</label>
            <input
              id="guest-login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {loginKind === 'guest' && (
              <p
                className={`account-feedback${loginIsError ? ' is-error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {loginFeedback}
              </p>
            )}
            <button
              type="submit"
              className="account-primary-btn"
              disabled={accountLoading || loginPending || registrationPending}
            >
              {loginPending && loginKind === 'guest' ? 'Signing in…' : 'Log in as guest'}
            </button>
          </form>

          <div className="account-form-divider"><span>or register</span></div>

          <form className="account-login-form" onSubmit={onRegister}>
            <h4>Create a guest account</h4>
            <label htmlFor="guest-register-name">Name (optional)</label>
            <input
              id="guest-register-name"
              name="name"
              autoComplete="name"
            />
            <label htmlFor="guest-register-email">Email</label>
            <input
              id="guest-register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
            <label htmlFor="guest-register-password">Password</label>
            <input
              id="guest-register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
            <p
              className={`account-feedback${registrationIsError ? ' is-error' : ''}`}
              role="status"
              aria-live="polite"
            >
              {registrationFeedback}
            </p>
            <button
              type="submit"
              className="account-primary-btn"
              disabled={accountLoading || loginPending || registrationPending}
            >
              {registrationPending ? 'Creating account…' : 'Register as guest'}
            </button>
          </form>
        </section>

        <div className="account-auth-divider" aria-hidden="true" />

        <section className="account-auth-panel" aria-labelledby="admin-account-heading">
          <h3 id="admin-account-heading">Editor / Admin</h3>
          <p>Sign in with an existing account that has content-management access.</p>
          <form
            className="account-login-form"
            onSubmit={(event) => onLogin(event, 'admin')}
          >
            <label htmlFor="admin-account-email">Email</label>
            <input
              id="admin-account-email"
              name="email"
              type="email"
              autoComplete="username"
              required
            />
            <label htmlFor="admin-account-password">Password</label>
            <input
              id="admin-account-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {loginKind === 'admin' && (
              <p
                className={`account-feedback${loginIsError ? ' is-error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {loginFeedback}
              </p>
            )}
            <button
              type="submit"
              className="account-primary-btn"
              disabled={accountLoading || loginPending || registrationPending}
            >
              {loginPending && loginKind === 'admin' ? 'Signing in…' : 'Log in'}
            </button>
            <AuthorizationEndpointControl {...authorizationTest} />
          </form>
        </section>
      </div>
    </section>
  )
}
