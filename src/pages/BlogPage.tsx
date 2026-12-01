import { Link } from 'react-router-dom'
import type { Blogpost } from '../types'
import BlogSection from '../components/blog/BlogSection'

export default function BlogPage({
  blogposts,
  isLoading,
  error,
}: {
  blogposts: Blogpost[]
  isLoading: boolean
  error: string
}) {
  return (
    <div className="route-page">
      <Link className="back-link" to="/">← Back to portfolio</Link>
      <BlogSection
        blogposts={blogposts}
        isLoading={isLoading}
        error={error}
        showOverviewLink={false}
      />
    </div>
  )
}
