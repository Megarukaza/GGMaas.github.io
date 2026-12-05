import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  deleteContent,
  getAuthorizationDemo,
  getBlogposts,
  getCurrentAccount,
  getProjects,
  login,
  logout,
  register,
  saveBlogpost,
  saveProject,
  ApiError,
} from '../../api'
import { apiStatusMeanings, getErrorMessage } from '../../errorHandling'
import type { Account, Blogpost, ContentKind, Project } from '../../types'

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

type ProjectForm = {
  name: string
  description: string
  img: string
  link: string
  year: string
}

type BlogpostForm = {
  title: string
  description: string
}

const emptyProject: ProjectForm = {
  name: '',
  description: '',
  img: '',
  link: '',
  year: String(new Date().getFullYear()),
}

const emptyBlogpost: BlogpostForm = { title: '', description: '' }

function AdminManager({
  emptyPreviews,
  onContentChanged,
  onEmptyPreviewChange,
}: {
  emptyPreviews: Props['emptyPreviews']
  onContentChanged: Props['onContentChanged']
  onEmptyPreviewChange: Props['onEmptyPreviewChange']
}) {
  const [activeTab, setActiveTab] = useState<ContentKind>('blogposts')
  const [blogposts, setBlogposts] = useState<Blogpost[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [blogpostForm, setBlogpostForm] = useState<BlogpostForm>(emptyBlogpost)
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProject)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [statusIsError, setStatusIsError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const refreshItems = useCallback(async (kind: ContentKind): Promise<boolean> => {
    setStatus('Loading…')
    setStatusIsError(false)
    try {
      if (kind === 'blogposts') {
        setBlogposts(await getBlogposts())
      } else {
        setProjects(await getProjects())
      }
      setStatus('')
      return true
    } catch (error) {
      console.error(`Could not load ${kind}:`, error)
      setStatus(getErrorMessage(error, `Could not load ${kind}.`))
      setStatusIsError(true)
      return false
    }
  }, [])

  useEffect(() => {
    void refreshItems(activeTab)
  }, [activeTab, refreshItems])

  function resetForm() {
    setEditingId(null)
    setBlogpostForm(emptyBlogpost)
    setProjectForm(emptyProject)
  }

  function editBlogpost(item: Blogpost) {
    setEditingId(item.id)
    setBlogpostForm({ title: item.title, description: item.description })
    setStatus('')
  }

  function editProject(item: Project) {
    setEditingId(item.id)
    setProjectForm({
      name: item.name,
      description: item.description,
      img: item.img,
      link: item.link,
      year: String(item.year),
    })
    setStatus('')
  }

  async function submitBlogpost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setStatus(editingId === null ? 'Creating…' : 'Saving changes…')
    setStatusIsError(false)
    try {
      await saveBlogpost(
        {
          title: blogpostForm.title.trim(),
          description: blogpostForm.description.trim(),
        },
        editingId ?? undefined,
      )
      resetForm()
      await onContentChanged()
      const refreshed = await refreshItems('blogposts')
      setStatus(refreshed ? 'Blogpost saved.' : 'Blogpost saved, but the list could not be refreshed.')
      setStatusIsError(!refreshed)
    } catch (error) {
      console.error('Could not save blogpost:', error)
      setStatus(getErrorMessage(error, 'Could not save blogpost.'))
      setStatusIsError(true)
    } finally {
      setSaving(false)
    }
  }

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setStatus(editingId === null ? 'Creating…' : 'Saving changes…')
    setStatusIsError(false)
    try {
      await saveProject(
        {
          name: projectForm.name.trim(),
          description: projectForm.description.trim(),
          img: projectForm.img.trim(),
          link: projectForm.link.trim(),
          year: Number(projectForm.year),
        },
        editingId ?? undefined,
      )
      resetForm()
      await onContentChanged()
      const refreshed = await refreshItems('projects')
      setStatus(refreshed ? 'Project saved.' : 'Project saved, but the list could not be refreshed.')
      setStatusIsError(!refreshed)
    } catch (error) {
      console.error('Could not save project:', error)
      setStatus(getErrorMessage(error, 'Could not save project.'))
      setStatusIsError(true)
    } finally {
      setSaving(false)
    }
  }

  async function removeItem(kind: ContentKind, id: number, title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return

    setDeletingId(id)
    setStatus('')
    setStatusIsError(false)
    try {
      await deleteContent(kind, id)
      if (editingId === id) resetForm()
      await onContentChanged()
      const refreshed = await refreshItems(kind)
      const label = kind === 'blogposts' ? 'Blogpost' : 'Project'
      setStatus(refreshed ? `${label} deleted.` : `${label} deleted, but the list could not be refreshed.`)
      setStatusIsError(!refreshed)
    } catch (error) {
      console.error(`Could not delete ${kind}:`, error)
      setStatus(getErrorMessage(error, `Could not delete ${kind}.`))
      setStatusIsError(true)
    } finally {
      setDeletingId(null)
    }
  }

  const isBlogposts = activeTab === 'blogposts'

  return (
    <div id="content-admin">
      <section className="empty-preview-controls" aria-labelledby="empty-preview-heading">
        <h3 id="empty-preview-heading">Preview empty lists</h3>
        <p>These previews only hide items in this app. They do not change the database.</p>
        <div className="content-form-actions">
          <button
            type="button"
            className="account-secondary-btn"
            aria-pressed={emptyPreviews.projects}
            onClick={() => onEmptyPreviewChange('projects', !emptyPreviews.projects)}
          >
            {emptyPreviews.projects ? 'Restore projects list' : 'Preview empty projects list'}
          </button>
          <button
            type="button"
            className="account-secondary-btn"
            aria-pressed={emptyPreviews.blogposts}
            onClick={() => onEmptyPreviewChange('blogposts', !emptyPreviews.blogposts)}
          >
            {emptyPreviews.blogposts ? 'Restore blog list' : 'Preview empty blog list'}
          </button>
        </div>
        <p className="content-status" role="status" aria-live="polite">
          {emptyPreviews.projects || emptyPreviews.blogposts
            ? 'Empty-list preview is active. Turn it off to show the actual list again.'
            : 'Preview is off. Your saved content is unchanged.'}
        </p>
      </section>
      <div className="admin-tabs" role="tablist" aria-label="Content type">
        <button
          type="button"
          className={`admin-tab${isBlogposts ? ' is-active' : ''}`}
          role="tab"
          aria-selected={isBlogposts}
          aria-controls="blogposts-panel"
          onClick={() => { setActiveTab('blogposts'); resetForm(); setStatus('') }}
        >
          Blogposts
        </button>
        <button
          type="button"
          className={`admin-tab${!isBlogposts ? ' is-active' : ''}`}
          role="tab"
          aria-selected={!isBlogposts}
          aria-controls="projects-panel"
          onClick={() => { setActiveTab('projects'); resetForm(); setStatus('') }}
        >
          Projects
        </button>
      </div>

      <section
        className="content-panel"
        id={isBlogposts ? 'blogposts-panel' : 'projects-panel'}
        role="tabpanel"
      >
        <div className="content-manager-grid">
          {isBlogposts ? (
            <form className="content-form" onSubmit={(event) => void submitBlogpost(event)}>
              <h3>{editingId === null ? 'Add blogpost' : 'Edit blogpost'}</h3>
              <label htmlFor="blogpost-title">Title</label>
              <input
                id="blogpost-title"
                name="title"
                required
                value={blogpostForm.title}
                onChange={(event) => setBlogpostForm({ ...blogpostForm, title: event.target.value })}
              />
              <label htmlFor="blogpost-description">Description</label>
              <textarea
                id="blogpost-description"
                name="description"
                rows={4}
                required
                value={blogpostForm.description}
                onChange={(event) => setBlogpostForm({ ...blogpostForm, description: event.target.value })}
              />
              <div className="content-form-actions">
                <button className="account-primary-btn" type="submit" disabled={saving}>
                  Save blogpost
                </button>
                {editingId !== null && (
                  <button className="account-secondary-btn" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
              <p className={`content-status${statusIsError ? ' is-error' : ''}`} role="status">
                {status}
              </p>
            </form>
          ) : (
            <form className="content-form" onSubmit={(event) => void submitProject(event)}>
              <h3>{editingId === null ? 'Add project' : 'Edit project'}</h3>
              <label htmlFor="project-name">Name</label>
              <input
                id="project-name"
                name="name"
                required
                value={projectForm.name}
                onChange={(event) => setProjectForm({ ...projectForm, name: event.target.value })}
              />
              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                name="description"
                rows={3}
                value={projectForm.description}
                onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })}
              />
              <label htmlFor="project-image">Image filename</label>
              <input
                id="project-image"
                name="img"
                value={projectForm.img}
                onChange={(event) => setProjectForm({ ...projectForm, img: event.target.value })}
              />
              <label htmlFor="project-link">Link</label>
              <input
                id="project-link"
                name="link"
                type="url"
                value={projectForm.link}
                onChange={(event) => setProjectForm({ ...projectForm, link: event.target.value })}
              />
              <label htmlFor="project-year">Year</label>
              <input
                id="project-year"
                name="year"
                type="number"
                min="1900"
                max="2200"
                step="1"
                required
                value={projectForm.year}
                onChange={(event) => setProjectForm({ ...projectForm, year: event.target.value })}
              />
              <div className="content-form-actions">
                <button className="account-primary-btn" type="submit" disabled={saving}>
                  Save project
                </button>
                {editingId !== null && (
                  <button className="account-secondary-btn" type="button" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
              <p className={`content-status${statusIsError ? ' is-error' : ''}`} role="status">
                {status}
              </p>
            </form>
          )}

          <ul
            className="content-list"
            aria-label={isBlogposts ? 'Blogposts' : 'Projects'}
          >
            {isBlogposts
              ? blogposts.map((item) => (
                  <li className="content-list-item" key={item.id}>
                    <strong>{item.title}</strong>
                    <div className="content-item-actions">
                      <button
                        type="button"
                        className="account-secondary-btn"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => editBlogpost(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="content-delete-btn"
                        aria-label={`Delete ${item.title}`}
                        disabled={deletingId === item.id}
                        onClick={() => void removeItem('blogposts', item.id, item.title)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))
              : projects.map((item) => (
                  <li className="content-list-item" key={item.id}>
                    <strong>{item.name}</strong>
                    <div className="content-item-actions">
                      <button
                        type="button"
                        className="account-secondary-btn"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => editProject(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="content-delete-btn"
                        aria-label={`Delete ${item.name}`}
                        disabled={deletingId === item.id}
                        onClick={() => void removeItem('projects', item.id, item.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
            {status === '' && (isBlogposts ? blogposts : projects).length === 0 && (
              <li className="content-list-item">
                No {isBlogposts ? 'blogposts' : 'projects'} yet.
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  )
}

function AuthorizationEndpointControl({
  disabled,
  feedback,
  feedbackIsError,
  pending,
  onTest,
}: {
  disabled: boolean
  feedback: string
  feedbackIsError: boolean
  pending: boolean
  onTest: () => void
}) {
  return (
    <div className="authorization-endpoint-test">
      <button
        type="button"
        className="account-secondary-btn"
        disabled={disabled || pending}
        onClick={onTest}
      >
        {pending ? 'Testing endpoint…' : 'Test protected endpoint'}
      </button>
      <p
        className={`authorization-endpoint-feedback${feedbackIsError ? ' is-error' : ''}`}
        role="status"
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  )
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
  const [logoutPending, setLogoutPending] = useState(false)
  const [workspaceMessage, setWorkspaceMessage] = useState('')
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
    const form = event.currentTarget
    const formData = new FormData(form)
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

  async function signOut() {
    setLogoutPending(true)
    setWorkspaceMessage('')
    try {
      await logout()
      onAccountChange(null)
      setLoginFeedback('You are now logged out.')
      setLoginIsError(false)
    } catch (error) {
      console.error('Portfolio logout failed:', error)
      setWorkspaceMessage(getErrorMessage(error, 'Could not log out.'))
    } finally {
      setLogoutPending(false)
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

  const canManageContent = account?.roles.some((role) => role === 'Admin' || role === 'Editor') ?? false

  function dismissDialog() {
    if (dialogRef.current?.open) dialogRef.current.close()
    onClose()
  }

  return (
    <dialog
      className="account-dialog"
      id="account-dialog"
      aria-labelledby="account-dialog-title"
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

        {!account ? (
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
                  onSubmit={(event) => void submitLogin(event, 'guest')}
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

                <form className="account-login-form" onSubmit={(event) => void submitRegistration(event)}>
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
                  onSubmit={(event) => void submitLogin(event, 'admin')}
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
                  <AuthorizationEndpointControl
                    disabled={accountLoading}
                    feedback={authorizationTestFeedback}
                    feedbackIsError={authorizationTestIsError}
                    pending={authorizationTestPending}
                    onTest={() => void testAuthorizationEndpoint()}
                  />
                </form>
              </section>
            </div>
          </section>
        ) : (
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
              disabled={accountLoading}
              feedback={authorizationTestFeedback}
              feedbackIsError={authorizationTestIsError}
              pending={authorizationTestPending}
              onTest={() => void testAuthorizationEndpoint()}
            />
            {canManageContent && (
              <AdminManager
                emptyPreviews={emptyPreviews}
                onContentChanged={onContentChanged}
                onEmptyPreviewChange={onEmptyPreviewChange}
              />
            )}
          </section>
        )}
      </div>
    </dialog>
  )
}
