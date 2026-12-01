import { useEffect, useState } from 'react'
import type { GitHubAccount, GitHubProfile, GitHubRepo } from '../../types'
import { getGitHubAccountData, githubAccounts } from '../../services/github'

type GitHubColumn = GitHubAccount & {
  profile?: GitHubProfile
  repos: GitHubRepo[]
  status: string
  stale: boolean
}

export default function GitHubAccounts() {
  const [columns, setColumns] = useState<GitHubColumn[]>(
    githubAccounts.map((account) => ({
      ...account,
      repos: [],
      status: 'GitHub-account loading...',
      stale: false,
    })),
  )

  useEffect(() => {
    let active = true
    async function loadAccounts() {
      await Promise.all(githubAccounts.map(async (account) => {
        try {
          const data = await getGitHubAccountData(account.username)
          if (!active) return
          setColumns((current) => current.map((column) =>
            column.username === account.username
              ? { ...column, ...data, status: '' }
              : column,
          ))
        } catch (error) {
          console.error(`Could not load GitHub data for ${account.username}:`, error)
          if (!active) return
          setColumns((current) => current.map((column) =>
            column.username === account.username
              ? { ...column, status: 'GitHub data could not be loaded.' }
              : column,
          ))
        }
      }))
    }
    void loadAccounts()
    return () => { active = false }
  }, [])

  return (
    <section className="github-section">
      <div className="github-intro">
        <h2>My GitHub projects</h2>
        <p>
          Browse my personal and school GitHub accounts. Select a repository
          to open that project on GitHub.
        </p>
      </div>
      <div className="github-grid" id="github-container">
        {columns.map((column) => (
          <div className="account-column" key={column.username}>
            {column.profile ? (
              <div className="account-header">
                <img
                  className="account-avatar"
                  src={column.profile.avatar_url}
                  alt=""
                />
                <h3>{column.profile.name || column.profile.login} ({column.label})</h3>
              </div>
            ) : (
              <div className="account-header"><h3>{column.label}</h3></div>
            )}
            {column.repos.map((repo) => (
              <div className="repo-card" key={repo.id}>
                <h4>{repo.name}</h4>
                <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
                  View on GitHub →
                </a>
              </div>
            ))}
            {column.stale && (
              <p className="account-status" role="status">
                Showing saved GitHub data; it could not be updated right now.
              </p>
            )}
            {column.status && <p className="account-status" role="status">{column.status}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
