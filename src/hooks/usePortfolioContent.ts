import { useCallback, useEffect, useState } from 'react'
import { getBlogposts, getProjects } from '../api'
import type { Blogpost, Project } from '../types'

export default function usePortfolioContent() {
  const [projects, setProjects] = useState<Project[]>([])
  const [blogposts, setBlogposts] = useState<Blogpost[]>([])
  const [projectsError, setProjectsError] = useState('')
  const [blogpostsError, setBlogpostsError] = useState('')

  const refreshPortfolioContent = useCallback(async () => {
    const [projectResult, blogResult] = await Promise.allSettled([
      getProjects(),
      getBlogposts(),
    ])

    if (projectResult.status === 'fulfilled') {
      setProjects(projectResult.value)
      setProjectsError('')
    } else {
      console.error('Could not load portfolio projects:', projectResult.reason)
      setProjectsError('Projects could not be loaded. Backend isnt running.')
    }

    if (blogResult.status === 'fulfilled') {
      setBlogposts(blogResult.value)
      setBlogpostsError('')
    } else {
      console.error('Could not load portfolio blogposts:', blogResult.reason)
      setBlogpostsError('Blogposts could not be loaded. Backend isnt running.')
    }
  }, [])

  useEffect(() => {
    void refreshPortfolioContent()
  }, [refreshPortfolioContent])

  return {
    projects,
    blogposts,
    projectsError,
    blogpostsError,
    refreshPortfolioContent,
  }
}
