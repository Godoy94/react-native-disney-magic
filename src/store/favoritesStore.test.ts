import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Favorite } from '../types'
import { STORAGE_KEY, useFavoritesStore } from './favoritesStore'

const mickey: Favorite = { id: 1, name: 'Mickey Mouse', imageUrl: 'mickey.png', subtitle: 'Fantasia' }
const elsa: Favorite = { id: 2, name: 'Elsa', imageUrl: 'elsa.png', subtitle: 'Frozen' }

beforeEach(async () => {
  useFavoritesStore.setState({ favorites: [] })
  await AsyncStorage.clear()
})

describe('favoritesStore', () => {
  it('adiciona e remove da coleção', () => {
    expect(useFavoritesStore.getState().toggleFavorite(mickey)).toBe(true)
    expect(useFavoritesStore.getState().favorites).toEqual([mickey])
    expect(useFavoritesStore.getState().toggleFavorite(mickey)).toBe(false)
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('coloca o mais recente primeiro', () => {
    useFavoritesStore.getState().toggleFavorite(mickey)
    useFavoritesStore.getState().toggleFavorite(elsa)
    expect(useFavoritesStore.getState().favorites.map((f) => f.name)).toEqual(['Elsa', 'Mickey Mouse'])
  })

  it('remove por id e limpa tudo', () => {
    useFavoritesStore.getState().toggleFavorite(mickey)
    useFavoritesStore.getState().toggleFavorite(elsa)
    useFavoritesStore.getState().removeFavorite(1)
    expect(useFavoritesStore.getState().favorites).toEqual([elsa])
    useFavoritesStore.getState().clearFavorites()
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useFavoritesStore.getState().toggleFavorite(elsa)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('Elsa')
  })
})
