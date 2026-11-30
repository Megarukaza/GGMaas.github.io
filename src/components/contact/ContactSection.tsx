import { useState } from 'react'
import type { FormEvent } from 'react'

export default function ContactSection() {
  const [feedback, setFeedback] = useState('Send your message, ask me anything!')
  const [feedbackType, setFeedbackType] = useState('')
  const [sending, setSending] = useState(false)

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('e-mail') ?? '').trim()
    const message = String(formData.get('message') ?? '').trim()

    if (!name || !email || !message) {
      setFeedback('Please enter all fields.')
      setFeedbackType('error')
      return
    }
    if (/\d/.test(name)) {
      setFeedback("Name can't contain numbers.")
      setFeedbackType('error')
      return
    }

    setSending(true)
    setFeedback('Sending message...')
    setFeedbackType('')
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error(`Contact submission failed (${response.status}).`)
      setFeedback('Message successfully sent! Thank you!')
      setFeedbackType('success')
      form.reset()
    } catch (error) {
      console.error('Could not send the contact message:', error)
      setFeedback('Could not send your message. Please try again later.')
      setFeedbackType('error')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="screen-container" id="contact">
      <form
        className="contact-form"
        id="contact-form"
        aria-labelledby="contact-form-heading"
        action="https://formspree.io/f/moevpnlg"
        method="post"
        onSubmit={(event) => void submitContact(event)}
      >
        <h3 id="contact-form-heading">Contact <span className="accent-text">Me</span></h3>
        <label htmlFor="name">Name:</label>
        <input
          id="name"
          name="name"
          required
          placeholder="The set of characters you use to identify yourself..."
        />
        <label htmlFor="e-mail">E-mail:</label>
        <input
          id="e-mail"
          name="e-mail"
          type="email"
          required
          placeholder="Don't worry, i ain't gonna spam you"
        />
        <label htmlFor="message">Message:</label>
        <textarea
          id="message"
          name="message"
          required
          placeholder="But, if you decide to spam me, sleep with one eye open tonight.."
        />
        <div className="post-wrapper">
          <p
            id="messageSendFeedback"
            className={feedbackType}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {feedback}
          </p>
          <button className="submit-button" type="submit" disabled={sending}>
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  )
}
