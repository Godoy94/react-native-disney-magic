import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import CharactersScreen from '../app/index'
import FavoritesScreen from '../app/favorites'
import CharacterDetailScreen from '../app/character/[id]'
import { useFavoritesStore } from '../store/favoritesStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: CharactersScreen,
  favorites: FavoritesScreen,
  'character/[id]': CharacterDetailScreen,
}

const base = { imageUrl: '', films: [], shortFilms: [], tvShows: [], videoGames: [], parkAttractions: [], allies: [], enemies: [] }

const mickey = { ...base, _id: 1, name: 'Mickey Mouse', imageUrl: 'mickey.png', films: ['Fantasia', 'Steamboat Willie'], tvShows: ['Mickey Mouse Clubhouse'], allies: ['Minnie Mouse'] }
const stitch = { ...base, _id: 2, name: 'Stitch', tvShows: ['Lilo & Stitch: The Series'], parkAttractions: ['Stitch Encounter'] }
const elsa = { ...base, _id: 3, name: 'Elsa', films: ['Frozen'] }
const anna = { ...base, _id: 4, name: 'Anna', films: ['Frozen'] }

type Custom = { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: (url: string) => Custom) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    const u = new URL(url)
    if (/\/character\/\d+$/.test(u.pathname)) {
      const id = Number(u.pathname.split('/').pop())
      const found = [mickey, stitch, elsa, anna].find((c) => c._id === id)
      return { ok: true, status: 200, json: async () => ({ data: found ?? null }) }
    }
    if (u.searchParams.get('films') === 'Frozen') return { ok: true, status: 200, json: async () => ({ data: [elsa, anna] }) }
    const name = (u.searchParams.get('name') ?? '').toLowerCase()
    const page = Number(u.searchParams.get('page') ?? '1')
    const all = [mickey, stitch, elsa, anna].filter((c) => c.name.toLowerCase().includes(name))
    if (name) return { ok: true, status: 200, json: async () => ({ info: { count: all.length, totalPages: 1, nextPage: null }, data: all }) }
    const data = page === 1 ? [mickey, stitch] : [elsa, anna]
    return { ok: true, status: 200, json: async () => ({ info: { count: 2, totalPages: 2, nextPage: page === 1 ? 'next' : null }, data }) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useFavoritesStore.setState({ favorites: [] })
  routeFetch()
})

describe('catálogo', () => {
  it('lista personagens com a obra principal', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Mickey Mouse')).toBeTruthy()
    expect(screen.getByText('Fantasia')).toBeTruthy()
    expect(screen.getByText('Lilo & Stitch: The Series')).toBeTruthy()
    expect(screen.getByText(/2 personagens · página 1 de 2/)).toBeTruthy()
  })

  it('busca pelo nome na API', async () => {
    const fn = routeFetch()
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Mickey Mouse')
    await fireEvent.changeText(screen.getByLabelText('Buscar personagem pelo nome…'), 'elsa')
    expect((await screen.findAllByText('Elsa')).length).toBeGreaterThan(0)
    await waitFor(() => expect(screen.queryByText('Mickey Mouse')).toBeNull())
    expect(fn.mock.calls.some(([url]) => String(url).includes('name=elsa'))).toBe(true)
    expect(screen.getByText(/Resultados para “elsa”/)).toBeTruthy()
  })

  it('usa as sugestões de busca', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Mickey Mouse')
    await fireEvent.press(screen.getByLabelText('Stitch'))
    await waitFor(() => expect(screen.queryByText('Mickey Mouse')).toBeNull())
    expect(screen.getAllByText('Stitch').length).toBeGreaterThan(0)
  })

  it('filtra por tipo de obra', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Mickey Mouse')
    await fireEvent.press(screen.getByLabelText('Parques'))
    await waitFor(() => expect(screen.queryByText('Mickey Mouse')).toBeNull())
    expect(screen.getAllByText('Stitch').length).toBeGreaterThan(0)
    await fireEvent.press(screen.getByLabelText('Jogos'))
    expect(await screen.findByText('Nenhum personagem deste tipo nesta página')).toBeTruthy()
    await fireEvent.press(screen.getByText('Mostrar todos'))
    expect(await screen.findByText('Mickey Mouse')).toBeTruthy()
  })

  it('carrega mais personagens', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Mickey Mouse')
    await fireEvent.press(screen.getByText('Carregar mais'))
    expect((await screen.findAllByText('Elsa')).length).toBeGreaterThan(0)
    expect(screen.getByText('Mickey Mouse')).toBeTruthy()
    expect(await screen.findByText(/fim da lista/)).toBeTruthy()
  })

  it('mostra busca sem resultados', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Mickey Mouse')
    await fireEvent.changeText(screen.getByLabelText('Buscar personagem pelo nome…'), 'zzzz')
    expect(await screen.findByText('Nenhum personagem encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar busca'))
    expect(await screen.findByText('Mickey Mouse')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch(() => (fail ? { body: {}, ok: false, status: 503 } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText(/respondeu com erro \(503\)/)).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Mickey Mouse')).toBeTruthy()
  })

  it('adiciona à coleção pelo coração do card', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByLabelText('Adicionar Mickey Mouse à coleção'))
    expect(useFavoritesStore.getState().favorites[0]).toMatchObject({ id: 1, subtitle: 'Fantasia' })
    expect(screen.getByLabelText('Remover Mickey Mouse da coleção')).toBeTruthy()
    expect(screen.getByText('💖 Minha coleção (1)')).toBeTruthy()
  })
})

describe('ficha do personagem', () => {
  it('mostra filmes, séries e aliados', async () => {
    await renderRouter(routes, { initialUrl: '/character/1' })
    expect(await screen.findByText('🎬 Filmes · 2')).toBeTruthy()
    expect(screen.getByText('📺 Séries · 1')).toBeTruthy()
    expect(screen.getByText('🤝 Aliados · 1')).toBeTruthy()
    expect(screen.getByText('3 aparições')).toBeTruthy()
  })

  it('mostra personagens relacionados ao tocar em um filme', async () => {
    await renderRouter(routes, { initialUrl: '/character/3' })
    await fireEvent.press(await screen.findByLabelText('Ver personagens de Frozen'))
    expect(await screen.findByText('Também em Frozen')).toBeTruthy()
    expect(await screen.findByText('Anna')).toBeTruthy()
    expect(screen.queryByLabelText('Ver ficha de Elsa')).toBeNull()
  })

  it('adiciona e remove da coleção', async () => {
    await renderRouter(routes, { initialUrl: '/character/1' })
    await fireEvent.press(await screen.findByText('🤍 Adicionar à coleção'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(1)
    await fireEvent.press(screen.getByText('💖 Remover da coleção'))
    expect(useFavoritesStore.getState().favorites).toHaveLength(0)
  })

  it('mostra erro quando não encontra', async () => {
    await renderRouter(routes, { initialUrl: '/character/999' })
    expect(await screen.findByText('Personagem não encontrado.')).toBeTruthy()
  })
})

describe('coleção', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('Sua coleção está vazia')).toBeTruthy()
  })

  it('lista, busca e remove da coleção', async () => {
    useFavoritesStore.setState({
      favorites: [
        { id: 3, name: 'Elsa', imageUrl: '', subtitle: 'Frozen' },
        { id: 1, name: 'Mickey Mouse', imageUrl: '', subtitle: 'Fantasia' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('2 personagens salvos no aparelho.')).toBeTruthy()
    await fireEvent.changeText(screen.getByLabelText('Buscar na coleção…'), 'frozen')
    await waitFor(() => expect(screen.queryByText('Mickey Mouse')).toBeNull())
    expect(screen.getByText('Elsa')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Remover Elsa da coleção'))
    expect(await screen.findByText('Nada encontrado na coleção')).toBeTruthy()
  })

  it('limpa a coleção com confirmação', async () => {
    useFavoritesStore.setState({ favorites: [{ id: 1, name: 'Mickey Mouse', imageUrl: '', subtitle: 'Fantasia' }] })
    await renderRouter(routes, { initialUrl: '/favorites' })
    await fireEvent.press(await screen.findByText('Limpar coleção'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Sua coleção está vazia')).toBeTruthy()
  })
})
