import { useCallback, useEffect, useRef, useState } from 'react'
import { getBlogposts, getProjects } from '../api'
import { getErrorMessage } from '../errorHandling'
import type { Blogpost, Project } from '../types'

export default function usePortfolioContent() {
  const [projects, setProjects] = useState<Project[]>([])
  const [blogposts, setBlogposts] = useState<Blogpost[]>([])


  const [projectsLoading, setProjectsLoading] = useState(true)
  const [blogpostsLoading, setBlogpostsLoading] = useState(true)


  const [projectsError, setProjectsError] = useState('')
  const [blogpostsError, setBlogpostsError] = useState('')


  const projectsRequestId = useRef(0)
  const blogpostsRequestId = useRef(0)


  
  const refreshPortfolioContent = useCallback(async () => {
    const projectRequestId = ++projectsRequestId.current
    const blogpostRequestId = ++blogpostsRequestId.current
    setProjectsLoading(true)
    setBlogpostsLoading(true)
    setProjectsError('')
    setBlogpostsError('')

    const loadProjects = async () => {
      try {
        const result = await getProjects()
        if (projectRequestId !== projectsRequestId.current) return
        setProjects(result)
        setProjectsError('')
      } catch (error) {
        if (projectRequestId !== projectsRequestId.current) return
        console.error('Could not load portfolio projects:', error)
        setProjectsError(getErrorMessage(error, 'Projects could not be loaded.'))
      } finally {
        if (projectRequestId === projectsRequestId.current) setProjectsLoading(false)
      }
    }

    const loadBlogposts = async () => {
      try {
        const result = await getBlogposts()
        if (blogpostRequestId !== blogpostsRequestId.current) return
        setBlogposts(result)
        setBlogpostsError('')
      } catch (error) {
        if (blogpostRequestId !== blogpostsRequestId.current) return
        console.error('Could not load portfolio blogposts:', error)
        setBlogpostsError(getErrorMessage(error, 'Blogposts could not be loaded.'))
      } finally {
        if (blogpostRequestId === blogpostsRequestId.current) setBlogpostsLoading(false)
      }
    }

    await Promise.all([loadProjects(), loadBlogposts()])
  }, [])

  useEffect(() => {
    void refreshPortfolioContent()
  }, [refreshPortfolioContent])

  return {
    projects,
    blogposts,
    projectsLoading,
    blogpostsLoading,
    projectsError,
    blogpostsError,
    refreshPortfolioContent,
  }
}
