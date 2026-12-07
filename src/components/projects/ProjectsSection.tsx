import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project, ProjectSort } from '../../types'
import { groupProjects, sortProjects } from '../../utils/projects'
import ProjectCard from './ProjectCard'

export default function ProjectsSection({
  projects,
  isLoading,
  error,
  showOverviewLink = true,
}: {
  projects: Project[]
  isLoading: boolean
  error: string
  showOverviewLink?: boolean
})

{
  const [sortBy, setSortBy] = useState<ProjectSort>('year-desc')
  const [randomSeed, setRandomSeed] = useState(0)
  const sortedProjects = useMemo(
    () => sortProjects(projects, sortBy),
    [projects, sortBy, randomSeed],
  )
  const groups = useMemo(() => groupProjects(sortedProjects, sortBy), [sortedProjects, sortBy])

  return (
    <section className="screen-container" id="projects">
      <div className="section-heading">
        <h2>Projects</h2>
        {showOverviewLink && (
          <Link className="overview-link" to="/projects">Open projects page</Link>
        )}
      </div>
      <div className="filter-wrapper">
        <label className="sort-label" htmlFor="project-sort-select">Sort projects:</label>
        <select
          className="sort-dropdown"
          id="project-sort-select"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as ProjectSort)}
        >
          <option value="year-desc">Year (Newest first)</option>
          <option value="year-asc">Year (Oldest first)</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="random">Random</option>
        </select>
        {sortBy === 'random' && (
          <button
            className="randomize-btn"
            type="button"
            onClick={() => setRandomSeed((seed) => seed + 1)}
          >
            Randomize
          </button>
        )}
      </div>
      <div className="years-wrapper" id="years-wrapper" aria-busy={isLoading}>
        {error ? (
          <p role="status">{error}</p>
        ) : isLoading && projects.length === 0 ? (
          <p role="status">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p>No projects yet.</p>
        ) : sortBy === 'random' ? (
          <div className="projects-grid">
            {sortedProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
          </div>
        ) : (
          groups.map(([heading, items]) => (
            <div className={sortBy.startsWith('year') ? 'year-block' : 'letter-block'} key={heading}>
              <h3 className={sortBy.startsWith('year') ? 'year-title' : 'letter-title'}>
                {heading}
              </h3>
              <div className="projects-grid">
                {items.map((project) => <ProjectCard key={project.id} project={project} />)}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
