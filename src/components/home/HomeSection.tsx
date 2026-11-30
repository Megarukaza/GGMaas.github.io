import { useEffect, useState } from 'react'
import heroImage from '../../../img/Homepage1.jpg'
import heroGif from '../../../img/Homepage1.gif'
import GitHubAccounts from './GitHubAccounts'
import VisitorWidget from './VisitorWidget'

type Props = {
  accountDialogOpen: boolean
  onAccountClick: () => void
}

export default function HomeSection({ accountDialogOpen, onAccountClick }: Props) {
  const [currentHero, setCurrentHero] = useState(heroImage)

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentHero(heroGif), 800)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section className="screen-container homepage" id="homepage">
      <header className="homepage-header">
        <a href="#homepage" className="logo-name">
          Guido<span className="accent-text">vandermaas</span>
        </a>
        <img
          src={currentHero}
          id="homepage-gif"
          alt="Animated JavaScript-themed portfolio artwork"
        />
        <a href="#contact-form" className="contact-btn">Contact Me</a>
        <button
          type="button"
          className="account-btn"
          id="account-button"
          aria-label="Open account login"
          aria-haspopup="dialog"
          aria-controls="account-dialog"
          aria-expanded={accountDialogOpen}
          title="Account"
          onClick={onAccountClick}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20c.5-3.5 3.2-5.5 7-5.5s6.5 2 7 5.5" />
          </svg>
        </button>
      </header>

      <div className="homepage-outerbox">
        <div className="homepage-box">
          <GitHubAccounts />
          <div className="homepage-sidebar">
            <nav className="nav-section">
              <h2>Explore my portfolio</h2>
              <ul>
                <li><a href="#about-me" className="orange-link">About me</a></li>
                <li><a href="#projects" className="orange-link">Projects</a></li>
                <li><a href="#blog" className="orange-link">Blog</a></li>
              </ul>
            </nav>
            <VisitorWidget />
          </div>
        </div>
      </div>
    </section>
  )
}
