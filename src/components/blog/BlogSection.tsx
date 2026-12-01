import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Blogpost, BlogSort } from '../../types'

export default function BlogSection({
  blogposts,
  isLoading,
  error,
  showOverviewLink = true,
}: {
  blogposts: Blogpost[]
  isLoading: boolean
  error: string
  showOverviewLink?: boolean
}) {
  const [sortBy, setSortBy] = useState<BlogSort>('date-desc')
  const sortedBlogposts = useMemo(() => {
    const sorted = [...blogposts]
    return sorted.sort((a, b) => {
      const direction = sortBy === 'date-desc' ? -1 : 1
      return direction * (new Date(a.date).getTime() - new Date(b.date).getTime())
    })
  }, [blogposts, sortBy])

  return (
    <section className="screen-container" id="blog">
      <div className="section-heading">
        <h2>Blog</h2>
        {showOverviewLink && (
          <Link className="overview-link" to="/blog">Open blog page</Link>
        )}
      </div>
      <div className="filter-wrapper">
        <label className="sort-label" htmlFor="blog-sort-select">Sort blog posts:</label>
        <select
          className="sort-dropdown"
          id="blog-sort-select"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as BlogSort)}
        >
          <option value="date-desc">Newest</option>
          <option value="date-asc">Oldest</option>
        </select>
      </div>
      <div className="blog-timeline" id="blog-timeline" aria-busy={isLoading}>
        {error ? (
          <p role="status">{error}</p>
        ) : isLoading && sortedBlogposts.length === 0 ? (
          <p role="status">Loading blog posts...</p>
        ) : sortedBlogposts.length === 0 ? (
          <p>No blogposts yet.</p>
        ) : (
          sortedBlogposts.map((blogpost) => {
            const date = blogpost.date.slice(0, 10)
            const isFuture = date !== '' && new Date(date) > new Date()
            return (
              <article
                className={`blog-card${isFuture ? ' future-post' : ''}`}
                key={blogpost.id}
              >
                <span className="blog-date">{date}</span>
                <h3>
                  <Link className="detail-link" to={`/blog/${blogpost.id}`}>
                    {blogpost.title}
                  </Link>
                </h3>
                <p>{blogpost.description}</p>
              </article>
            )
          })
        )}
      </div>
    </section>
  )
}
