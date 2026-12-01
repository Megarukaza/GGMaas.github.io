import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, getProject } from '../api'
import { getErrorMessage } from '../errorHandling'
import type { Project } from '../types'
import { getProjectImage } from '../utils/projects'
import { safeExternalUrl } from '../utils/urls'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [status, setStatus] = useState('Loading project...')

  useEffect(() => {
    let active = true
    const projectId = Number(id)
    setProject(null)
    if (!Number.isSafeInteger(projectId) || projectId < 1) {
      setStatus('Project not found.')
      return () => { active = false }
    }
    setStatus('Loading project...')

    getProject(projectId)
      .then((item) => {
        if (active) {
          setProject(item)
          setStatus('')
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 404) {
          setStatus('Project not found.')
          return
        }
        console.error('Could not load project details:', error)
        setStatus(getErrorMessage(error, 'Could not load this project. Make sure the portfolio API is running.'))
      })

    return () => { active = false }
  }, [id])

  const image = project ? getProjectImage(project.img) : null
  const externalLink = project ? safeExternalUrl(project.link) : null

  return (
    <section className="route-page detail-page">
      <Link className="back-link" to="/projects">← Back to projects</Link>
      {project ? (
        <article className="detail-card">
          {image && <img className="detail-image" src={image} alt={`Preview of ${project.name}`} />}
          <div className="detail-content">
            <p className="detail-meta">{project.year}</p>
            <h1>{project.name}</h1>
            <p>{project.description || 'No description available.'}</p>
            {externalLink && (
              <a className="project-link" href={externalLink} target="_blank" rel="noopener noreferrer">
                Visit project
              </a>
            )}
          </div>
        </article>
      ) : (
        <p role="status">{status}</p>
      )}
    </section>
  )
}
