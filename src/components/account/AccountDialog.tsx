import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  deleteContent,
  getBlogposts,
  getCurrentAccount,
  getProjects,
  login,
  logout,
  saveBlogpost,
  saveProject,
} from '../../api'
import type { Account, Blogpost, ContentKind, Project } from '../../types'

type Props = {
  onClose: () => void
  onContentChanged: () => Promise<void>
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

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function AdminManager({ onContentChanged }: { onContentChanged: Props['onContentChanged'] }) {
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
      setStatus(errorMessage(error, `Could not load ${kind}.`))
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
      setStatus(errorMessage(error, 'Could not save blogpost.'))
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
      setStatus(errorMessage(error, 'Could not save project.'))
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
      setStatus(errorMessage(error, `Could not delete ${kind}.`))
      setStatusIsError(true)
    } finally {
      setDeletingId(null)
    }
  }

  const isBlogposts = activeTab === 'blogposts'

  return (
    <div id="content-admin">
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

export default function AccountDialog({ onClose, onContentChanged }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [account, setAccount] = useState<Account | null>(null)
  const [checkingAccount, setCheckingAccount] = useState(true)
  const [loginFeedback, setLoginFeedback] = useState('')
  const [loginIsError, setLoginIsError] = useState(false)
  const [loginPending, setLoginPending] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [workspaceMessage, setWorkspaceMessage] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()

    let active = true
    getCurrentAccount()
      .then((currentAccount) => {
        if (active) setAccount(currentAccount)
      })
      .catch((error: unknown) => {
        console.error('Could not check the current portfolio account:', error)
        if (active) {
          setLoginFeedback('Could not connect to the portfolio API. Make sure the backend is running.')
          setLoginIsError(true)
        }
      })
      .finally(() => {
        if (active) setCheckingAccount(false)
      })

    return () => {
      active = false
      if (dialog.open) dialog.close()
    }
  }, [])

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')
    setLoginPending(true)
    setLoginFeedback('Signing in…')
    setLoginIsError(false)
    try {
      await login(email, password)
      const currentAccount = await getCurrentAccount()
      if (!currentAccount) throw new Error('Login succeeded, but the account session could not be loaded.')
      setAccount(currentAccount)
      setLoginFeedback('')
    } catch (error) {
      console.error('Portfolio login failed:', error)
      setLoginFeedback(errorMessage(error, 'Could not connect to the portfolio API.'))
      setLoginIsError(true)
    } finally {
      setLoginPending(false)
    }
  }

  async function signOut() {
    setLogoutPending(true)
    setWorkspaceMessage('')
    try {
      await logout()
      setAccount(null)
      setLoginFeedback('You are now logged out.')
      setLoginIsError(false)
    } catch (error) {
      console.error('Portfolio logout failed:', error)
      setWorkspaceMessage(errorMessage(error, 'Could not log out.'))
    } finally {
      setLogoutPending(false)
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
            <form className="account-login-form" onSubmit={(event) => void submitLogin(event)}>
              <label htmlFor="account-email">Email</label>
              <input
                id="account-email"
                name="email"
                type="email"
                autoComplete="username"
                required
              />
              <label htmlFor="account-password">Password</label>
              <input
                id="account-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
              <p
                className={`account-feedback${loginIsError ? ' is-error' : ''}`}
                role="status"
                aria-live="polite"
              >
                {checkingAccount ? 'Checking sign-in…' : loginFeedback}
              </p>
              <button
                type="submit"
                className="account-primary-btn"
                disabled={checkingAccount || loginPending}
              >
                {loginPending ? 'Signing in…' : 'Log in'}
              </button>
            </form>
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
                  : 'This account does not have content access.')}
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
            {canManageContent && (
              <AdminManager onContentChanged={onContentChanged} />
            )}
          </section>
        )}
      </div>
    </dialog>
  )
}
