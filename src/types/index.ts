export interface DisneyCharacter {
  id: number
  name: string
  imageUrl: string
  films: string[]
  shortFilms: string[]
  tvShows: string[]
  videoGames: string[]
  parkAttractions: string[]
  allies: string[]
  enemies: string[]
}

export interface PageInfo {
  page: number
  totalPages: number
  count: number
  hasNext: boolean
}

export interface CharacterPage {
  items: DisneyCharacter[]
  info: PageInfo
}

export type Favorite = Pick<DisneyCharacter, 'id' | 'name' | 'imageUrl'> & { subtitle: string }

/** Filtro por tipo de obra em que o personagem aparece. */
export type MediaFilter = 'all' | 'films' | 'tvShows' | 'parkAttractions' | 'videoGames'
