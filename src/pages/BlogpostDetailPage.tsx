import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError, getBlogpost } from '../api'
import { getErrorMessage } from '../errorHandling'
import type { Blogpost } from '../types'

export default function BlogpostDetailPage() {
  const { id } = useParams()
  const [blogpost, setBlogpost] = useState<Blogpost | null>(null)
  const [status, setStatus] = useState('Loading blog post...')

  useEffect(() => {
    let active = true
    const blogpostId = Number(id)
    setBlogpost(null)
    if (!Number.isSafeInteger(blogpostId) || blogpostId < 1) {
      setStatus('Blog post not found.')
      return () => { active = false }
    }
    setStatus('Loading blog post...')

    getBlogpost(blogpostId)
      .then((item) => {
        if (active) {
          setBlogpost(item)
          setStatus('')
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 404) {
          setStatus('Blog post not found.')
          return
        }
        console.error('Could not load blog post details:', error)
        setStatus(getErrorMessage(error, 'Could not load this blog post. Make sure the portfolio API is running.'))
      })

    return () => { active = false }
  }, [id])

  return (
    <section className="route-page detail-page">
      <Link className="back-link" to="/blog">← Back to blog</Link>
      {blogpost ? (
        <article className="detail-card detail-content">
          <p className="detail-meta">{blogpost.date.slice(0, 10)}</p>
          <h1>{blogpost.title}</h1>
          <p>{blogpost.description}</p>
        </article>
      ) : (
        <p role="status">{status}</p>
      )}
    </section>
  )
}
