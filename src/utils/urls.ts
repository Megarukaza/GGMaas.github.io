export function safeExternalUrl(value: string): string | null {
  if (!value.trim()) return null

  try {
    const url = new URL(value, window.location.href)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
