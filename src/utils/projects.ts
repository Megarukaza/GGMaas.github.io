import type { Project, ProjectSort } from '../types'

const projectImages = import.meta.glob<string>('../../img/*', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function getProjectImage(value: string): string | null {
  const image = value.trim()
  if (!image) return null

  if (/^https?:\/\//i.test(image)) {
    try {
      const url = new URL(image)
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
    } catch {
      return null
    }
  }

  const filename = image.replace(/^img[\\/]/i, '')
  return projectImages[`../../img/${filename}`] ?? null
}

function shuffle<T,>(items: T[]): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

export function sortProjects(items: Project[], sortBy: ProjectSort): Project[] {
  const sorted = [...items]
  switch (sortBy) {
    case 'year-desc':
      return sorted.sort((a, b) => b.year - a.year)
    case 'year-asc':
      return sorted.sort((a, b) => a.year - b.year)
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name))
    case 'random':
      return shuffle(sorted)
  }
}

export function groupProjects(
  projects: Project[],
  sortBy: ProjectSort,
): [string, Project[]][] {
  const groups = new Map<string, Project[]>()
  for (const project of projects) {
    const key = sortBy.startsWith('year')
      ? `Year ${project.year}`
      : (project.name.trim().charAt(0).toUpperCase() || '#')
    groups.set(key, [...(groups.get(key) ?? []), project])
  }
  return [...groups.entries()]
}
