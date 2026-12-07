import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  deleteContent,
  getBlogposts,
  getProjects,
  saveBlogpost,
  saveProject,
} from '../../../api'
import { getErrorMessage } from '../../../errorHandling'
import type { Blogpost, ContentKind, Project } from '../../../types'
import BlogpostEditorForm from './BlogpostEditorForm'
import ContentList from './ContentList'
import EmptyListPreviewControls from './EmptyListPreviewControls'
import ProjectEditorForm from './ProjectEditorForm'
import type { BlogpostFormValues, ProjectFormValues } from './adminTypes'

const emptyProject: ProjectFormValues = {
  name: '',
  description: '',
  img: '',
  link: '',
  year: String(new Date().getFullYear()),
}

const emptyBlogpost: BlogpostFormValues = { title: '', description: '' }

type Props = {
  emptyPreviews: Record<ContentKind, boolean>
  onContentChanged: () => Promise<void>
  onEmptyPreviewChange: (kind: ContentKind, enabled: boolean) => void
}

export default function AdminManager({
  emptyPreviews,
  onContentChanged,
  onEmptyPreviewChange,
}: Props) {
  const [activeTab, setActiveTab] = useState<ContentKind>('blogposts')
  const [blogposts, setBlogposts] = useState<Blogpost[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [blogpostForm, setBlogpostForm] = useState<BlogpostFormValues>(emptyBlogpost)
  const [projectForm, setProjectForm] = useState<ProjectFormValues>(emptyProject)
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

  function updateBlogpostForm(field: keyof BlogpostFormValues, value: string) {
    setBlogpostForm((current) => ({ ...current, [field]: value }))
  }

  function updateProjectForm(field: keyof ProjectFormValues, value: string) {
    setProjectForm((current) => ({ ...current, [field]: value }))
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
      <EmptyListPreviewControls
        emptyPreviews={emptyPreviews}
        onEmptyPreviewChange={onEmptyPreviewChange}
      />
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
            <BlogpostEditorForm
              value={blogpostForm}
              editing={editingId !== null}
              saving={saving}
              status={status}
              statusIsError={statusIsError}
              onChange={updateBlogpostForm}
              onSubmit={(event) => void submitBlogpost(event)}
              onCancel={resetForm}
            />
          ) : (
            <ProjectEditorForm
              value={projectForm}
              editing={editingId !== null}
              saving={saving}
              status={status}
              statusIsError={statusIsError}
              onChange={updateProjectForm}
              onSubmit={(event) => void submitProject(event)}
              onCancel={resetForm}
            />
          )}
          <ContentList
            activeTab={activeTab}
            blogposts={blogposts}
            projects={projects}
            status={status}
            deletingId={deletingId}
            onEditBlogpost={editBlogpost}
            onEditProject={editProject}
            onDelete={(kind, id, title) => void removeItem(kind, id, title)}
          />
        </div>
      </section>
    </div>
  )
}
