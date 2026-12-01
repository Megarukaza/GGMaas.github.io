import type { Account, Blogpost, BlogpostPayload, Project, ProjectPayload } from './types'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7279/api'

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const problem = await response.json() as { title?: string; detail?: string }
    return problem.title || problem.detail || `Request failed (${response.status}).`
  } catch {
    return `Request failed (${response.status}).`
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
  })

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return await response.json() as T
}

export function getProjects(): Promise<Project[]> {
  return request<Project[]>('/Projects')
}

export function getProject(id: number): Promise<Project> {
  return request<Project>(`/Projects/${id}`)
}

export function getBlogposts(): Promise<Blogpost[]> {
  return request<Blogpost[]>('/Blogposts')
}

export function getBlogpost(id: number): Promise<Blogpost> {
  return request<Blogpost>(`/Blogposts/${id}`)
}

export async function getCurrentAccount(): Promise<Account | null> {
  try {
    return await request<Account>('/Auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }

    throw error
  }
}

export function login(email: string, password: string): Promise<void> {
  return request<void>('/Auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export function logout(): Promise<void> {
  return request<void>('/Auth/logout', { method: 'POST' })
}

export function saveProject(payload: ProjectPayload, id?: number): Promise<void> {
  return request<void>(id === undefined ? '/Projects' : `/Projects/${id}`, {
    method: id === undefined ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function saveBlogpost(payload: BlogpostPayload, id?: number): Promise<void> {
  return request<void>(id === undefined ? '/Blogposts' : `/Blogposts/${id}`, {
    method: id === undefined ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function deleteContent(kind: 'projects' | 'blogposts', id: number): Promise<void> {
  return request<void>(`/${kind === 'projects' ? 'Projects' : 'Blogposts'}/${id}`, {
    method: 'DELETE',
  })
}
