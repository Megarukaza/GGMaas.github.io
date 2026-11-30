import type { VisitorInfo } from '../types'

export async function getVisitorInfo(): Promise<VisitorInfo> {
  const response = await fetch('https://ipapi.co/json/')
  if (!response.ok) {
    throw new Error(`Visitor lookup failed (${response.status}).`)
  }

  const info = await response.json() as VisitorInfo
  if (!info.city || !info.country_name || !info.ip) {
    throw new Error('Visitor lookup did not return the expected information.')
  }
  return info
}
