import type { DisneyCharacter } from '../types'
import { filterByMedia, initials, isFavorite, mainWork, normalize, pluralize, totalAppearances, uniqueTitles } from './disney'

const make = (over: Partial<DisneyCharacter>): DisneyCharacter => ({
  id: 1,
  name: 'Teste',
  imageUrl: '',
  films: [],
  shortFilms: [],
  tvShows: [],
  videoGames: [],
  parkAttractions: [],
  allies: [],
  enemies: [],
  ...over,
})

const list = [
  make({ id: 1, name: 'Mickey', films: ['Fantasia'], tvShows: ['Mickey Mouse Clubhouse'] }),
  make({ id: 2, name: 'Stitch', tvShows: ['Lilo & Stitch: The Series'], parkAttractions: ['Stitch Encounter'] }),
  make({ id: 3, name: 'Sora', videoGames: ['Kingdom Hearts'] }),
]

describe('filterByMedia', () => {
  it('retorna todos quando o filtro é "all"', () => {
    expect(filterByMedia(list, 'all')).toHaveLength(3)
  })

  it('filtra por filmes, séries, parques e jogos', () => {
    expect(filterByMedia(list, 'films').map((c) => c.name)).toEqual(['Mickey'])
    expect(filterByMedia(list, 'tvShows').map((c) => c.name)).toEqual(['Mickey', 'Stitch'])
    expect(filterByMedia(list, 'parkAttractions').map((c) => c.name)).toEqual(['Stitch'])
    expect(filterByMedia(list, 'videoGames').map((c) => c.name)).toEqual(['Sora'])
  })
})

describe('mainWork', () => {
  it('prioriza filmes, depois séries, curtas, jogos e parques', () => {
    expect(mainWork(list[0])).toBe('Fantasia')
    expect(mainWork(list[1])).toBe('Lilo & Stitch: The Series')
    expect(mainWork(make({ shortFilms: ['Get a Horse!'] }))).toBe('Get a Horse!')
    expect(mainWork(list[2])).toBe('Kingdom Hearts')
    expect(mainWork(make({ parkAttractions: ['Space Mountain'] }))).toBe('Space Mountain')
  })

  it('usa texto padrão quando não há obras', () => {
    expect(mainWork(make({}))).toBe('Obra não informada')
  })
})

describe('utilidades', () => {
  it('conta aparições', () => {
    expect(totalAppearances(list[0])).toBe(2)
    expect(totalAppearances(make({}))).toBe(0)
  })

  it('remove títulos duplicados ignorando caixa e acentos', () => {
    expect(uniqueTitles(['Frozen', 'frozen', 'Moana', '', 'Móana'])).toEqual(['Frozen', 'Moana'])
  })

  it('normaliza, gera iniciais e pluraliza', () => {
    expect(normalize('  Áriel ')).toBe('ariel')
    expect(initials('Queen Arianna')).toBe('QA')
    expect(initials('Stitch')).toBe('S')
    expect(pluralize(1, 'aparição', 'aparições')).toBe('1 aparição')
    expect(pluralize(4, 'aparição', 'aparições')).toBe('4 aparições')
  })

  it('verifica favoritos', () => {
    expect(isFavorite([{ id: 2, name: 'Stitch', imageUrl: '', subtitle: '' }], 2)).toBe(true)
    expect(isFavorite([], 2)).toBe(false)
  })
})
