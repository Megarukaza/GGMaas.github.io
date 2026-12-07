import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { getCurrentAccount } from './api'
import AccountDialog from './components/account/AccountDialog'
import AboutSection from './components/about/AboutSection'
import BlogSection from './components/blog/BlogSection'
import ContactSection from './components/contact/ContactSection'
import HomeSection from './components/home/HomeSection'
import ProjectsSection from './components/projects/ProjectsSection'
import usePortfolioContent from './hooks/usePortfolioContent'
import { getErrorMessage } from './errorHandling'
import type { Account, ContentKind } from './types'
import BlogPage from './pages/BlogPage'
import BlogpostDetailPage from './pages/BlogpostDetailPage'
import NotFoundPage from './pages/NotFoundPage'
import PersonalPage from './pages/PersonalPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectsPage from './pages/ProjectsPage'

export default function AppRoutes() {
  const [accountDialogOpen, setAccountDialogOpen] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [accountLoading, setAccountLoading] = useState(true)
  const [accountError, setAccountError] = useState('')
  const [emptyPreviews, setEmptyPreviews] = useState<Record<ContentKind, boolean>>({
    projects: false,
    blogposts: false,
  })
  const {
    projects,
    blogposts,
    projectsLoading,
    blogpostsLoading,
    projectsError,
    blogpostsError,
    refreshPortfolioContent,
  } = usePortfolioContent()

  const displayedProjects = emptyPreviews.projects ? [] : projects
  const displayedBlogposts = emptyPreviews.blogposts ? [] : blogposts
  const displayedProjectsLoading = emptyPreviews.projects ? false : projectsLoading
  const displayedBlogpostsLoading = emptyPreviews.blogposts ? false : blogpostsLoading
  const displayedProjectsError = emptyPreviews.projects ? '' : projectsError
  const displayedBlogpostsError = emptyPreviews.blogposts ? '' : blogpostsError

  useEffect(() => {
    let active = true
    getCurrentAccount()
      .then((currentAccount) => {
        if (active) setAccount(currentAccount)
      })
      .catch((error: unknown) => {
        console.error('Could not check the current portfolio account:', error)
        if (active) {
          setAccountError(getErrorMessage(error, 'Could not check your sign-in status.'))
        }
      })
      .finally(() => {
        if (active) setAccountLoading(false)
      })
    return () => { active = false }
  }, [])

  function updateAccount(nextAccount: Account | null) {
    setAccount(nextAccount)
    setAccountError('')
    if (!nextAccount) {
      setEmptyPreviews({ projects: false, blogposts: false })
    }
  }

  function updateEmptyPreview(kind: ContentKind, enabled: boolean) {
    setEmptyPreviews((current) => ({ ...current, [kind]: enabled }))
  }

  return (
    <>
      <main>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <HomeSection
                  accountDialogOpen={accountDialogOpen}
                  onAccountClick={() => setAccountDialogOpen(true)}
                />
                <AboutSection projectCount={displayedProjects.length} />
                <ProjectsSection
                  projects={displayedProjects}
                  isLoading={displayedProjectsLoading}
                  error={displayedProjectsError}
                />
                <BlogSection
                  blogposts={displayedBlogposts}
                  isLoading={displayedBlogpostsLoading}
                  error={displayedBlogpostsError}
                />
                <ContactSection />
              </>
            }
          />
          <Route
            path="/projects"
            element={
              <ProjectsPage
                projects={displayedProjects}
                isLoading={displayedProjectsLoading}
                error={displayedProjectsError}
              />
            }
          />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route
            path="/blog"
            element={
              <BlogPage
                blogposts={displayedBlogposts}
                isLoading={displayedBlogpostsLoading}
                error={displayedBlogpostsError}
              />
            }
          />
          <Route path="/blog/:id" element={<BlogpostDetailPage />} />
          <Route path="/personal" element={<PersonalPage />} />
          <Route path="/personal-page" element={<PersonalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {accountDialogOpen && (
        <AccountDialog
          account={account}
          accountLoading={accountLoading}
          accountError={accountError}
          onAccountChange={updateAccount}
          onClose={() => setAccountDialogOpen(false)}
          onContentChanged={refreshPortfolioContent}
          emptyPreviews={emptyPreviews}
          onEmptyPreviewChange={updateEmptyPreview}
        />
      )}
    </>
  )
}
