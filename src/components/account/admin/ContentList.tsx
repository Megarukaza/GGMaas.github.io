import type { Blogpost, ContentKind, Project } from '../../../types'

type Props = {
  activeTab: ContentKind
  blogposts: Blogpost[]
  projects: Project[]
  status: string
  deletingId: number | null
  onEditBlogpost: (blogpost: Blogpost) => void
  onEditProject: (project: Project) => void
  onDelete: (kind: ContentKind, id: number, title: string) => void
}

export default function ContentList({
  activeTab,
  blogposts,
  projects,
  status,
  deletingId,
  onEditBlogpost,
  onEditProject,
  onDelete,
}: Props) {
  const isBlogposts = activeTab === 'blogposts'

  return (
    <ul className="content-list" aria-label={isBlogposts ? 'Blogposts' : 'Projects'}>
      {isBlogposts
        ? blogposts.map((item) => (
            <li className="content-list-item" key={item.id}>
              <strong>{item.title}</strong>
              <div className="content-item-actions">
                <button
                  type="button"
                  className="account-secondary-btn"
                  aria-label={`Edit ${item.title}`}
                  onClick={() => onEditBlogpost(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="content-delete-btn"
                  aria-label={`Delete ${item.title}`}
                  disabled={deletingId === item.id}
                  onClick={() => onDelete('blogposts', item.id, item.title)}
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
                  onClick={() => onEditProject(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="content-delete-btn"
                  aria-label={`Delete ${item.name}`}
                  disabled={deletingId === item.id}
                  onClick={() => onDelete('projects', item.id, item.name)}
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
  )
}
