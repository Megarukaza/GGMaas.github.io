import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import AccountDialog from './components/account/AccountDialog'
import AboutSection from './components/about/AboutSection'
import BlogSection from './components/blog/BlogSection'
import ContactSection from './components/contact/ContactSection'
import HomeSection from './components/home/HomeSection'
import ProjectsSection from './components/projects/ProjectsSection'
import usePortfolioContent from './hooks/usePortfolioContent'
import BlogPage from './pages/BlogPage'
import BlogpostDetailPage from './pages/BlogpostDetailPage'
import NotFoundPage from './pages/NotFoundPage'
import PersonalPage from './pages/PersonalPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectsPage from './pages/ProjectsPage'

export default function AppRoutes() {
  const [accountDialogOpen, setAccountDialogOpen] = useState(false)
  const {
    projects,
    blogposts,
    projectsLoading,
    blogpostsLoading,
    projectsError,
    blogpostsError,
    refreshPortfolioContent,
  } = usePortfolioContent()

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
                <AboutSection projectCount={projects.length} />
                <ProjectsSection
                  projects={projects}
                  isLoading={projectsLoading}
                  error={projectsError}
                />
                <BlogSection
                  blogposts={blogposts}
                  isLoading={blogpostsLoading}
                  error={blogpostsError}
                />
                <ContactSection />
              </>
            }
          />
          <Route
            path="/projects"
            element={
              <ProjectsPage
                projects={projects}
                isLoading={projectsLoading}
                error={projectsError}
              />
            }
          />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route
            path="/blog"
            element={
              <BlogPage
                blogposts={blogposts}
                isLoading={blogpostsLoading}
                error={blogpostsError}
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
          onClose={() => setAccountDialogOpen(false)}
          onContentChanged={refreshPortfolioContent}
        />
      )}
    </>
  )
}
