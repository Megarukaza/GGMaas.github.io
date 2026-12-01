import { Link } from 'react-router-dom'

export default function AboutSection() {
  return (
    <section className="screen-container" id="about-me">
      <div className="content-box">
        <h2 className="intro-text">Hello, I&apos;m Guido van der Maas</h2>
        <br />
        <p>
          I&apos;m a student at The Hague University of Applied Sciences, studying
          Software Engineering. Currently I&apos;m in my second year.
        </p>
        <p>
          Fascinated by technology, I like how it is able to solve many
          problems and make life more interesting and enjoyable.
        </p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">20</span>
          <span className="stat-label">years old</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">1</span>
          <span className="stat-label">year of experience</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">2</span>
          <span className="stat-label">projects worked on</span>
        </div>
      </div>
      <div className="cta-wrapper">
        <p>Want to see more of my personal life? Click this button!</p>
        <Link to="/personal" className="cta-button">More About Me</Link>
      </div>
    </section>
  )
}
