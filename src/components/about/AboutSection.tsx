import { Link } from 'react-router-dom'

const birthDate = new Date(2006, 8, 24)
const experienceStartYear = 2025

function calculateAge(today: Date): number {
  const birthdayHasPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() >= birthDate.getDate())

  return today.getFullYear() - birthDate.getFullYear() - Number(!birthdayHasPassed)
}

function calculateExperienceYears(today: Date): number {
  return Math.max(0, today.getFullYear() - experienceStartYear)
}

export default function AboutSection({ projectCount }: { projectCount: number }) {
  const today = new Date()
  const age = calculateAge(today)
  const experienceYears = calculateExperienceYears(today)

  return (
    <section className="screen-container" id="about-me">
      <div className="about-panel">
        <div className="about-copy">
          <h2>
            Hello, I&apos;m <span>Guido van der Maas</span>
          </h2>
          <p>
            I&apos;m a Software Engineering student at The Hague University of
            Applied Sciences, currently in my second year.
          </p>
          <p>
            I&apos;m fascinated by technology and how thoughtful software can
            solve problems and make everyday life more interesting.
          </p>
          <Link to="/personal" className="about-link">
            More about me <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="about-stats" aria-label="Portfolio facts">
        <div className="about-stat">
          <span className="about-stat-number">{age}</span>
          <span className="about-stat-label">Years old</span>
        </div>
        <div className="about-stat">
          <span className="about-stat-number">{experienceYears}</span>
          <span className="about-stat-label">Years of experience</span>
        </div>
        <div className="about-stat">
          <span className="about-stat-number">{projectCount}</span>
          <span className="about-stat-label">
            {projectCount === 1 ? 'Project worked on' : 'Projects worked on'}
          </span>
        </div>
      </div>
    </section>
  )
}
