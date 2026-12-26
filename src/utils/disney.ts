import type { DisneyCharacter, Favorite, MediaFilter } from '../types'

export const PAGE_SIZE = 24

export const MEDIA_FILTERS: { key: MediaFilter; label: string; emoji: string }[] = [
  { key: 'all', label: 'Todos', emoji: '✨' },
  { key: 'films', label: 'Filmes', emoji: '🎬' },
  { key: 'tvShows', label: 'Séries', emoji: '📺' },
  { key: 'parkAttractions', label: 'Parques', emoji: '🏰' },
  { key: 'videoGames', label: 'Jogos', emoji: '🎮' },
]

export const FEATURED_SEARCHES = ['Mickey', 'Elsa', 'Moana', 'Stitch', 'Simba', 'Ariel']

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

/** Filtra localmente a página atual pelo tipo de obra. */
export function filterByMedia(list: DisneyCharacter[], media: MediaFilter): DisneyCharacter[] {
  if (media === 'all') return list
  return list.filter((c) => c[media].length > 0)
}

/** Principal obra associada, usada como subtítulo. */
export function mainWork(c: Pick<DisneyCharacter, 'films' | 'tvShows' | 'shortFilms' | 'videoGames' | 'parkAttractions'>): string {
  return c.films[0] ?? c.tvShows[0] ?? c.shortFilms[0] ?? c.videoGames[0] ?? c.parkAttractions[0] ?? 'Obra não informada'
}

export function totalAppearances(c: DisneyCharacter): number {
  return c.films.length + c.shortFilms.length + c.tvShows.length + c.videoGames.length + c.parkAttractions.length
}

export function isFavorite(favorites: Favorite[], id: number): boolean {
  return favorites.some((f) => f.id === id)
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

/** Remove duplicados preservando a ordem (a API às vezes repete títulos). */
export function uniqueTitles(list: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of list) {
    const key = normalize(item)
    if (!item || seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}
