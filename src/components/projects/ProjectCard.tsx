import { Link } from 'react-router-dom'
import type { Project } from '../../types'
import { getProjectImage } from '../../utils/projects'
import { safeExternalUrl } from '../../utils/urls'

export default function ProjectCard({ project }: { project: Project }) {
  const image = getProjectImage(project.img)
  const link = safeExternalUrl(project.link)

  return (
    <article className="project-card">
      {image && (
        <div className="project-image">
          <img src={image} loading="lazy" alt={`Preview van ${project.name}`} />
        </div>
      )}
      <div className="project-info">
        <h4>
          <Link className="detail-link" to={`/projects/${project.id}`}>{project.name}</Link>
        </h4>
        {project.description && <p>{project.description}</p>}
        {link && (
          <a className="project-link" href={link} target="_blank" rel="noopener noreferrer">
            Check it out
          </a>
        )}
        {!link && (
          <Link className="project-link" to={`/projects/${project.id}`}>View details</Link>
        )}
      </div>
    </article>
  )
}
