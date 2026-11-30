export type Project = {
  id: number
  name: string
  description: string
  img: string
  link: string
  year: number
}

export type Blogpost = {
  id: number
  title: string
  description: string
  date: string
}

export type ProjectSort = 'year-desc' | 'year-asc' | 'name-asc' | 'name-desc' | 'random'
export type BlogSort = 'date-desc' | 'date-asc'

export type GitHubProfile = {
  login: string
  name: string | null
  avatar_url: string
}

export type GitHubRepo = {
  id: number
  name: string
  html_url: string
}

export type GitHubAccount = {
  label: string
  username: string
}

export type VisitorInfo = {
  ip: string
  city: string
  country_name: string
}

export type Account = {
  email: string
  roles: string[]
}

export type ProjectPayload = Omit<Project, 'id'>
export type BlogpostPayload = Pick<Blogpost, 'title' | 'description'>

export type ContentKind = 'blogposts' | 'projects'
