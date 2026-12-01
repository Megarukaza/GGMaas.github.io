import { Link } from 'react-router-dom'
import type { Project } from '../types'
import ProjectsSection from '../components/projects/ProjectsSection'

export default function ProjectsPage({
  projects,
  error,
}: {
  projects: Project[]
  error: string
}) {
  return (
    <div className="route-page">
      <Link className="back-link" to="/">← Back to portfolio</Link>
      <ProjectsSection projects={projects} error={error} showOverviewLink={false} />
    </div>
  )
}
