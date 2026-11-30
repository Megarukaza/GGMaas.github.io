import type { GitHubAccount, GitHubProfile, GitHubRepo } from '../types'

export const githubAccounts: GitHubAccount[] = [
  { username: 'Megarukaza', label: 'Main account' },
  { username: 'GGMaas', label: 'School account' },
]

function readCache<T>(key: string): { data: T; savedAt: number } | null {
  try {
    const saved = localStorage.getItem(key)
    if (!saved) return null
    const parsed: unknown = JSON.parse(saved)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'savedAt' in parsed &&
      typeof parsed.savedAt === 'number' &&
      'data' in parsed
    ) {
      return parsed as { data: T; savedAt: number }
    }
  } catch (error) {
    console.warn('Could not read the GitHub data cache.', error)
  }
  return null
}

async function fetchGitHubData<T>(url: string): Promise<{ data: T; stale: boolean }> {
  const cacheKey = `github-api:${url}`
  const cached = readCache<T>(cacheKey)
  if (cached && Date.now() - cached.savedAt < 6 * 60 * 60 * 1000) {
    return { data: cached.data, stale: false }
  }

  try {
    const response = await fetch(url)
    const data: unknown = await response.json()
    if (!response.ok) {
      throw new Error(`GitHub API request failed (${response.status}).`)
    }
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ data, savedAt: Date.now() }))
    } catch (error) {
      console.warn('Could not save GitHub data to the cache.', error)
    }
    return { data: data as T, stale: false }
  } catch (error) {
    if (cached) return { data: cached.data, stale: true }
    throw error
  }
}

export async function getGitHubAccountData(username: string): Promise<{
  profile: GitHubProfile
  repos: GitHubRepo[]
  stale: boolean
}> {
  const [profile, repos] = await Promise.all([
    fetchGitHubData<GitHubProfile>(`https://api.github.com/users/${username}`),
    fetchGitHubData<GitHubRepo[]>(
      `https://api.github.com/users/${username}/repos?sort=updated&per_page=3`,
    ),
  ])
  return {
    profile: profile.data,
    repos: repos.data,
    stale: profile.stale || repos.stale,
  }
}
