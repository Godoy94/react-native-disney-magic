import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Favorite } from '../types'

export const STORAGE_KEY = 'disney-magic:favorites:v1'

interface State {
  favorites: Favorite[]
}

interface Actions {
  /** Adiciona ou remove da coleção. Retorna true se passou a ser favorito. */
  toggleFavorite: (favorite: Favorite) => boolean
  removeFavorite: (id: number) => void
  clearFavorites: () => void
}

export type FavoritesStore = State & Actions

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favorites: [],

      toggleFavorite: (favorite) => {
        const { favorites } = get()
        if (favorites.some((f) => f.id === favorite.id)) {
          set({ favorites: favorites.filter((f) => f.id !== favorite.id) })
          return false
        }
        set({ favorites: [favorite, ...favorites] })
        return true
      },

      removeFavorite: (id) => set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),

      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
