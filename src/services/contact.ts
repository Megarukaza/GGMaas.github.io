export const contactFormEndpoint = 'https://formspree.io/f/moevpnlg'

export async function sendContactMessage(formData: FormData): Promise<void> {
  const response = await fetch(contactFormEndpoint, {
    method: 'POST',
    body: formData,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Contact submission failed (${response.status}).`)
  }
}
