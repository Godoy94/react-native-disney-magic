import { buildListUrl, fetchCharacter, fetchCharacters, fetchCharactersByFilm, mapCharacter } from './disneyApi'
import { ApiError } from './http'

const mickey = {
  _id: 308,
  name: 'Mickey Mouse',
  imageUrl: 'mickey.png',
  films: ['Fantasia'],
  shortFilms: [],
  tvShows: ['Mickey Mouse Clubhouse'],
  videoGames: ['Kingdom Hearts'],
  parkAttractions: [],
  allies: ['Minnie Mouse'],
  enemies: ['Pete'],
}

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('buildListUrl', () => {
  it('monta a URL paginada', () => {
    expect(buildListUrl('', 2)).toBe('https://api.disneyapi.dev/character?page=2&pageSize=24')
  })

  it('inclui o nome codificado', () => {
    expect(buildListUrl('  mickey mouse ', 1)).toBe('https://api.disneyapi.dev/character?page=1&pageSize=24&name=mickey+mouse')
  })
})

describe('mapCharacter', () => {
  it('converte campos e descarta valores inválidos', () => {
    const c = mapCharacter({ _id: 1, name: 'X', films: ['A', '', 3 as unknown as string], imageUrl: null })
    expect(c.films).toEqual(['A'])
    expect(c.imageUrl).toBe('')
    expect(c.tvShows).toEqual([])
    expect(c.allies).toEqual([])
  })
})

describe('fetchCharacters', () => {
  it('retorna itens e informações de página', async () => {
    mockFetch({ info: { count: 24, totalPages: 3, nextPage: 'x' }, data: [mickey] })
    const result = await fetchCharacters('', 1)
    expect(result.items[0].name).toBe('Mickey Mouse')
    expect(result.info).toEqual({ page: 1, totalPages: 3, count: 24, hasNext: true })
  })

  it('marca a última página', async () => {
    mockFetch({ info: { count: 2, totalPages: 3, nextPage: null }, data: [mickey] })
    expect((await fetchCharacters('', 3)).info.hasNext).toBe(false)
  })

  it('retorna lista vazia para busca sem resultados', async () => {
    mockFetch({ info: { count: 0, totalPages: 0, nextPage: null }, data: [] })
    const result = await fetchCharacters('zzzz', 1)
    expect(result.items).toEqual([])
    expect(result.info.hasNext).toBe(false)
  })

  it('rejeita resposta inesperada', async () => {
    mockFetch({ info: {} })
    await expect(fetchCharacters('', 1)).rejects.toThrow(/inesperada/)
  })

  it('trata erro HTTP, limite e rede', async () => {
    mockFetch({}, { ok: false, status: 500 })
    await expect(fetchCharacters('', 1)).rejects.toThrow(/erro \(500\)/)
    mockFetch({}, { ok: false, status: 429 })
    await expect(fetchCharacters('', 1)).rejects.toThrow(/Aguarde/)
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('fail')) as unknown as typeof fetch
    await expect(fetchCharacters('', 1)).rejects.toThrow(/Sem conexão/)
  })
})

describe('fetchCharacter', () => {
  it('retorna o detalhe', async () => {
    const fn = mockFetch({ info: { count: 1 }, data: mickey })
    const c = await fetchCharacter(308)
    expect(fn).toHaveBeenCalledWith('https://api.disneyapi.dev/character/308')
    expect(c.allies).toEqual(['Minnie Mouse'])
  })

  it('informa quando não encontra', async () => {
    mockFetch({ data: null })
    await expect(fetchCharacter(1)).rejects.toThrow('Personagem não encontrado.')
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchCharacter(1)).rejects.toThrow(ApiError)
  })
})

describe('fetchCharactersByFilm', () => {
  it('busca personagens de um filme', async () => {
    const fn = mockFetch({ data: [mickey] })
    const list = await fetchCharactersByFilm('Fantasia')
    expect(fn).toHaveBeenCalledWith('https://api.disneyapi.dev/character?films=Fantasia&pageSize=30')
    expect(list).toHaveLength(1)
  })

  it('aceita resposta com um único objeto', async () => {
    mockFetch({ data: mickey })
    expect(await fetchCharactersByFilm('Fantasia')).toHaveLength(1)
  })
})
