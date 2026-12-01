import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="screen-container not-found-page">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link className="cta-button" to="/">Return to portfolio</Link>
    </section>
  )
}
