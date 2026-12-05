import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <section className="screen-container not-found-page">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <button className="cta-button" type="button" onClick={() => navigate(-1)}>
        Return to previous page
      </button>
    </section>
  )
}
