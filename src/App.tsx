import { useCallback, useEffect, useState } from 'react'
import AccountDialog from './components/account/AccountDialog'
import AboutSection from './components/about/AboutSection'
import BlogSection from './components/blog/BlogSection'
import ContactSection from './components/contact/ContactSection'
import HomeSection from './components/home/HomeSection'
import ProjectsSection from './components/projects/ProjectsSection'
import PersonalPage from './pages/PersonalPage'
import { getBlogposts, getProjects } from './api'
import type { Blogpost, Project } from './types'

export default function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [blogposts, setBlogposts] = useState<Blogpost[]>([])
  const [projectsError, setProjectsError] = useState('')
  const [blogpostsError, setBlogpostsError] = useState('')
  const [accountDialogOpen, setAccountDialogOpen] = useState(false)
  const [personalPage, setPersonalPage] = useState(window.location.hash === '#personal-page')

  const refreshPortfolioContent = useCallback(async () => {
    const [projectResult, blogResult] = await Promise.allSettled([getProjects(), getBlogposts()])
    if (projectResult.status === 'fulfilled') {
      setProjects(projectResult.value)
      setProjectsError('')
    } else {
      console.error('Could not load portfolio projects:', projectResult.reason)
      setProjectsError('Projects could not be loaded. Make sure the portfolio API is running.')
    }

    if (blogResult.status === 'fulfilled') {
      setBlogposts(blogResult.value)
      setBlogpostsError('')
    } else {
      console.error('Could not load portfolio blogposts:', blogResult.reason)
      setBlogpostsError('Blogposts could not be loaded. Make sure the portfolio API is running.')
    }
  }, [])

  useEffect(() => {
    void refreshPortfolioContent()
    const updateRoute = () => setPersonalPage(window.location.hash === '#personal-page')
    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [refreshPortfolioContent])

  if (personalPage) return <PersonalPage />

  return (
    <>
      <main>
        <HomeSection
          accountDialogOpen={accountDialogOpen}
          onAccountClick={() => setAccountDialogOpen(true)}
        />
        <AboutSection />
        <ProjectsSection projects={projects} error={projectsError} />
        <BlogSection blogposts={blogposts} error={blogpostsError} />
        <ContactSection />
      </main>
      <footer className="footer">2026</footer>
      {accountDialogOpen && (
        <AccountDialog
          onClose={() => setAccountDialogOpen(false)}
          onContentChanged={refreshPortfolioContent}
        />
      )}
    </>
  )
}
