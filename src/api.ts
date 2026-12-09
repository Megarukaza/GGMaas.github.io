import type { Account, Blogpost, BlogpostPayload, Project, ProjectPayload } from './types'
import { ApiError, createApiError } from './errorHandling'

export { ApiError } from './errorHandling'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7279/api'
const antiforgeryHeaderName = 'X-XSRF-TOKEN'
const antiforgeryCookieName = 'XSRF-TOKEN'

async function getAntiforgeryToken(): Promise<string> {
  const response = await fetch(`${apiBaseUrl}/antiforgery/token`, {
    credentials: 'include',
  })

  if (!response.ok) {
    throw await createApiError(response)
  }

  const cookiePrefix = `${antiforgeryCookieName}=`
  const tokenCookie = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(cookiePrefix))

  if (!tokenCookie) {
    throw new Error(`The server did not set the ${antiforgeryCookieName} cookie.`)
  }

  return decodeURIComponent(tokenCookie.slice(cookiePrefix.length))
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method ?? 'GET').toUpperCase()
  const headers = new Headers(init?.headers)

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    headers.set(antiforgeryHeaderName, await getAntiforgeryToken())
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  })

  if (!response.ok) {
    throw await createApiError(response)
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

export type RegistrationPayload = {
  email: string
  password: string
  name?: string
}

export type RegistrationResult = {
  id: string
  email: string
}

export function register(payload: RegistrationPayload): Promise<RegistrationResult> {
  return request<RegistrationResult>('/Auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function logout(): Promise<void> {
  return request<void>('/Auth/logout', { method: 'POST' })
}

export type AuthorizationDemoResponse = {
  message: string
}

export function getAuthorizationDemo(): Promise<AuthorizationDemoResponse> {
  return request<AuthorizationDemoResponse>('/Auth/authorization-demo')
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
