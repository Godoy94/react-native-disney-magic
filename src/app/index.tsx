import { useRouter } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, View } from 'react-native'
import { CharacterCard } from '../components/CharacterCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Button, Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { fetchCharacters } from '../services/disneyApi'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import type { DisneyCharacter, MediaFilter, PageInfo } from '../types'
import { FEATURED_SEARCHES, filterByMedia, isFavorite, mainWork, MEDIA_FILTERS, pluralize } from '../utils/disney'

export default function CharactersScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)

  const [input, setInput] = useState('')
  const [name, setName] = useState('')
  const [media, setMedia] = useState<MediaFilter>('all')

  const [items, setItems] = useState<DisneyCharacter[]>([])
  const [page, setPage] = useState<PageInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [moreError, setMoreError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  // Busca com pequeno atraso para não disparar uma requisição a cada tecla.
  useEffect(() => {
    const timer = setTimeout(() => setName(input.trim()), 400)
    return () => clearTimeout(timer)
  }, [input])

  useEffect(() => {
    let active = true
    const run = async () => {
      setLoading(true)
      setError(null)
      setMoreError(null)
      try {
        const result = await fetchCharacters(name, 1)
        if (!active) return
        setItems(result.items)
        setPage(result.info)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Erro inesperado.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [name, reloadTick])

  const loadMore = useCallback(async () => {
    if (!page?.hasNext || loadingMore || loading) return
    setLoadingMore(true)
    setMoreError(null)
    try {
      const result = await fetchCharacters(name, page.page + 1)
      setItems((prev) => {
        const seen = new Set(prev.map((c) => c.id))
        return [...prev, ...result.items.filter((c) => !seen.has(c.id))]
      })
      setPage(result.info)
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : 'Erro ao carregar mais.')
    } finally {
      setLoadingMore(false)
    }
  }, [page, loadingMore, loading, name])

  const visible = useMemo(() => filterByMedia(items, media), [items, media])

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : visible}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (!moreError) void loadMore()
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="characters" />
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Catálogo de personagens Disney</Text>
              <Text style={styles.heroText}>Busque personagens, descubra filmes, séries e parques relacionados e monte sua coleção.</Text>
            </View>
            <SearchBar value={input} onChangeText={setInput} placeholder="Buscar personagem pelo nome…" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {FEATURED_SEARCHES.map((s) => (
                <Chip key={s} label={s} selected={input.trim().toLowerCase() === s.toLowerCase()} onPress={() => setInput(input.trim().toLowerCase() === s.toLowerCase() ? '' : s)} />
              ))}
            </ScrollView>
            <View style={styles.chipsWrap}>
              {MEDIA_FILTERS.map((m) => (
                <Chip key={m.key} label={m.label} emoji={m.emoji} selected={media === m.key} onPress={() => setMedia(m.key)} />
              ))}
            </View>
            {!loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {name ? `Resultados para “${name}” · ` : ''}
                {pluralize(visible.length, 'personagem', 'personagens')}
                {page && page.totalPages > 1 ? ` · página ${page.page} de ${page.totalPages}` : ''}
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <CharacterCard
              character={item}
              favorite={isFavorite(favorites, item.id)}
              onPress={() => router.push({ pathname: '/character/[id]', params: { id: String(item.id) } })}
              onToggleFavorite={() => toggleFavorite({ id: item.id, name: item.name, imageUrl: item.imageUrl, subtitle: mainWork(item) })}
            />
          </View>
        )}
        ListEmptyComponent={
          loading ? (
            <LoadingState label="Carregando personagens…" />
          ) : error ? (
            <ErrorState message={error} onRetry={() => setReloadTick((t) => t + 1)} />
          ) : items.length > 0 ? (
            <MessageState
              emoji="🎞️"
              title="Nenhum personagem deste tipo nesta página"
              hint="Carregue mais personagens ou escolha outro filtro."
              actionLabel="Mostrar todos"
              onAction={() => setMedia('all')}
            />
          ) : (
            <MessageState
              emoji="🔍"
              title="Nenhum personagem encontrado"
              hint={name ? `Não encontramos ninguém com “${name}”. Tente outro nome.` : 'A API não retornou personagens.'}
              actionLabel={name ? 'Limpar busca' : 'Recarregar'}
              onAction={name ? () => setInput('') : () => setReloadTick((t) => t + 1)}
            />
          )
        }
        ListFooterComponent={
          !loading && !error && items.length > 0 ? (
            <View style={styles.footer}>
              {loadingMore ? (
                <ActivityIndicator color={colors.primary} accessibilityLabel="Carregando mais personagens" />
              ) : moreError ? (
                <>
                  <Text style={styles.moreError}>{moreError}</Text>
                  <Button label="Tentar novamente" onPress={() => void loadMore()} />
                </>
              ) : page?.hasNext ? (
                <Button label="Carregar mais" variant="secondary" onPress={() => void loadMore()} />
              ) : (
                <Text style={styles.count}>Você chegou ao fim da lista ✨</Text>
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  hero: { gap: 4, paddingTop: 4 },
  heroTitle: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  chips: { gap: 8, paddingRight: 8 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
  row: { gap: 12 },
  cell: { flex: 1, maxWidth: '48.5%' },
  footer: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  moreError: { color: colors.danger, fontSize: 13, textAlign: 'center' },
})
