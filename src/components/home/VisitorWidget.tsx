import { useEffect, useState } from 'react'
import type { VisitorInfo } from '../../types'
import { getVisitorInfo } from '../../services/visitor'

export default function VisitorWidget() {
  const [visitor, setVisitor] = useState<VisitorInfo | null>(null)
  const [status, setStatus] = useState('Finding your approximate location...')
  const [copyStatus, setCopyStatus] = useState('Click to copy.')

  useEffect(() => {
    let active = true
    getVisitorInfo()
      .then((info) => {
        if (active) {
          setVisitor(info)
          setStatus('')
        }
      })
      .catch((error: unknown) => {
        console.error('Could not load visitor details:', error)
        if (active) setStatus('Visitor details could not be loaded.')
      })
    return () => { active = false }
  }, [])

  async function copyIp() {
    if (!visitor) return
    try {
      await navigator.clipboard.writeText(visitor.ip)
      setCopyStatus('IP address copied.')
    } catch (error) {
      console.error('Could not copy visitor IP address:', error)
      setCopyStatus('Could not copy. Check clipboard permissions.')
    }
  }

  return (
    <div className="visitor-widget" id="visitorInfo-widget-container">
      <div className="visitor-widget-heading">
        <span className="visitor-widget-icon" aria-hidden="true">!</span>
        <span>{visitor ? 'You(r) visit' : 'Your visit'}</span>
      </div>
      {visitor ? (
        <>
          <p className="visitor-widget-label">Your special Public IP address</p>
          <button
            className="visitor-widget-ip"
            type="button"
            aria-label={`Copy IP address ${visitor.ip}`}
            onClick={() => void copyIp()}
          >
            {visitor.ip}
          </button>
          <p className="visitor-widget-copy-status" aria-live="polite">{copyStatus}</p>
          <p className="visitor-widget-location">{visitor.city}, {visitor.country_name}</p>
        </>
      ) : (
        <p className="visitor-widget-status" role="status">{status}</p>
      )}
    </div>
  )
}
