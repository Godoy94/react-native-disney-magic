import type { CharacterPage, DisneyCharacter } from '../types'
import { PAGE_SIZE } from '../utils/disney'
import { ApiError, getJson } from './http'

export const API_URL = 'https://api.disneyapi.dev/character'
const SERVICE = 'Disney API'

export interface RawCharacter {
  _id: number
  name: string
  imageUrl?: string | null
  films?: string[] | null
  shortFilms?: string[] | null
  tvShows?: string[] | null
  videoGames?: string[] | null
  parkAttractions?: string[] | null
  allies?: string[] | null
  enemies?: string[] | null
}

interface RawInfo {
  count?: number
  totalPages?: number
  nextPage?: string | null
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : [])

export function mapCharacter(raw: RawCharacter): DisneyCharacter {
  return {
    id: raw._id,
    name: raw.name,
    imageUrl: raw.imageUrl ?? '',
    films: strings(raw.films),
    shortFilms: strings(raw.shortFilms),
    tvShows: strings(raw.tvShows),
    videoGames: strings(raw.videoGames),
    parkAttractions: strings(raw.parkAttractions),
    allies: strings(raw.allies),
    enemies: strings(raw.enemies),
  }
}

export function buildListUrl(name: string, page: number, pageSize = PAGE_SIZE): string {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  const q = name.trim()
  if (q) params.set('name', q)
  return `${API_URL}?${params.toString()}`
}

export async function fetchCharacters(name: string, page = 1): Promise<CharacterPage> {
  const data = await getJson<{ info?: RawInfo; data?: RawCharacter[] }>(buildListUrl(name, page), SERVICE)
  if (!data || !Array.isArray(data.data)) throw new ApiError('Resposta inesperada da Disney API.')
  const totalPages = data.info?.totalPages ?? 1
  return {
    items: data.data.filter((c) => c && typeof c._id === 'number').map(mapCharacter),
    info: {
      page,
      totalPages,
      count: data.info?.count ?? data.data.length,
      hasNext: !!data.info?.nextPage && page < totalPages,
    },
  }
}

export async function fetchCharactersByFilm(film: string): Promise<DisneyCharacter[]> {
  const params = new URLSearchParams({ films: film, pageSize: '30' })
  const data = await getJson<{ data?: RawCharacter[] | RawCharacter }>(`${API_URL}?${params.toString()}`, SERVICE)
  const list = Array.isArray(data?.data) ? data.data : data?.data ? [data.data] : []
  return list.filter((c) => c && typeof c._id === 'number').map(mapCharacter)
}

export async function fetchCharacter(id: number | string): Promise<DisneyCharacter> {
  const data = await getJson<{ data?: RawCharacter | RawCharacter[] }>(
    `${API_URL}/${encodeURIComponent(String(id))}`,
    SERVICE,
    'Personagem não encontrado.',
  )
  const raw = Array.isArray(data?.data) ? data.data[0] : data?.data
  if (!raw || typeof raw._id !== 'number') throw new ApiError('Personagem não encontrado.')
  return mapCharacter(raw)
}
