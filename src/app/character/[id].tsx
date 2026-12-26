import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { RemoteImage } from '../../components/RemoteImage'
import { Badge, Button, Card, ErrorState, LoadingState } from '../../components/ui'
import { useAsync } from '../../hooks/useAsync'
import { fetchCharacter, fetchCharactersByFilm } from '../../services/disneyApi'
import { useFavoritesStore } from '../../store/favoritesStore'
import { colors } from '../../theme/colors'
import { initials, isFavorite, mainWork, pluralize, totalAppearances, uniqueTitles } from '../../utils/disney'

interface SectionProps {
  title: string
  emoji: string
  items: string[]
  onSelect?: (title: string) => void
}

function MediaSection({ title, emoji, items, onSelect }: SectionProps) {
  const list = uniqueTitles(items)
  if (list.length === 0) return null
  return (
    <Card style={styles.section}>
      <Text style={styles.sectionTitle}>
        {emoji} {title} · {list.length}
      </Text>
      <View style={styles.tags}>
        {list.map((item) =>
          onSelect ? (
            <Pressable key={item} onPress={() => onSelect(item)} accessibilityRole="button" accessibilityLabel={`Ver personagens de ${item}`} style={styles.tag}>
              <Text style={styles.tagText}>{item}</Text>
            </Pressable>
          ) : (
            <View key={item} style={styles.tag}>
              <Text style={styles.tagText}>{item}</Text>
            </View>
          ),
        )}
      </View>
    </Card>
  )
}

export default function CharacterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
  const { data, loading, error, reload } = useAsync(() => fetchCharacter(id ?? ''), [id], !!id)
  const [relatedFilm, setRelatedFilm] = useState<string | null>(null)
  const related = useAsync(() => fetchCharactersByFilm(relatedFilm ?? ''), [relatedFilm], !!relatedFilm)

  if (loading) return <LoadingState label="Carregando personagem…" />
  if (error || !data) return <ErrorState message={error ?? 'Personagem não encontrado.'} onRetry={reload} />

  const fav = isFavorite(favorites, data.id)
  const appearances = totalAppearances(data)
  const relatedItems = (related.data ?? []).filter((c) => c.id !== data.id)

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: data.name }} />
      <View style={styles.hero}>
        <RemoteImage uri={data.imageUrl} label={data.name} style={styles.image} fallback={initials(data.name)} />
      </View>
      <Text style={styles.name}>{data.name}</Text>
      <View style={styles.badges}>
        <Badge label={mainWork(data)} tone="accent" />
        <Badge label={pluralize(appearances, 'aparição', 'aparições')} />
      </View>

      <Button
        label={fav ? '💖 Remover da coleção' : '🤍 Adicionar à coleção'}
        variant={fav ? 'secondary' : 'primary'}
        accessibilityLabel={fav ? `Remover ${data.name} da coleção` : `Adicionar ${data.name} à coleção`}
        onPress={() => toggleFavorite({ id: data.id, name: data.name, imageUrl: data.imageUrl, subtitle: mainWork(data) })}
      />

      {appearances === 0 ? (
        <Card>
          <Text style={styles.muted}>Nenhum filme, série, jogo ou atração registrado para este personagem.</Text>
        </Card>
      ) : null}

      <MediaSection title="Filmes" emoji="🎬" items={data.films} onSelect={setRelatedFilm} />
      <MediaSection title="Curtas" emoji="🎞️" items={data.shortFilms} />
      <MediaSection title="Séries" emoji="📺" items={data.tvShows} />
      <MediaSection title="Atrações dos parques" emoji="🏰" items={data.parkAttractions} />
      <MediaSection title="Jogos" emoji="🎮" items={data.videoGames} />
      <MediaSection title="Aliados" emoji="🤝" items={data.allies} />
      <MediaSection title="Inimigos" emoji="⚔️" items={data.enemies} />

      {relatedFilm ? (
        <Card style={styles.section}>
          <View style={styles.relatedHeader}>
            <Text style={[styles.sectionTitle, { flex: 1 }]}>Também em {relatedFilm}</Text>
            <Pressable onPress={() => setRelatedFilm(null)} accessibilityRole="button" accessibilityLabel="Fechar personagens relacionados" hitSlop={8}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>
          {related.loading ? (
            <Text style={styles.muted}>Buscando personagens…</Text>
          ) : related.error ? (
            <>
              <Text style={styles.errorText}>{related.error}</Text>
              <Button label="Tentar novamente" variant="secondary" onPress={related.reload} />
            </>
          ) : relatedItems.length === 0 ? (
            <Text style={styles.muted}>Nenhum outro personagem encontrado para este filme.</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedRow}>
              {relatedItems.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    setRelatedFilm(null)
                    router.push({ pathname: '/character/[id]', params: { id: String(c.id) } })
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver ficha de ${c.name}`}
                  style={styles.relatedCard}
                >
                  <RemoteImage uri={c.imageUrl} label={c.name} style={styles.relatedImage} fallback={initials(c.name)} />
                  <Text style={styles.relatedName} numberOfLines={2}>
                    {c.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </Card>
      ) : (
        <Text style={styles.tip}>💡 Toque em um filme para ver outros personagens que aparecem nele.</Text>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 48 },
  hero: { height: 320, borderRadius: 22, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  name: { color: colors.text, fontSize: 28, fontWeight: '900' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  section: { gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: colors.surfaceAlt, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: colors.border },
  tagText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: 14 },
  tip: { color: colors.textMuted, fontSize: 13, textAlign: 'center' },
  errorText: { color: colors.danger, fontSize: 14 },
  close: { color: colors.textMuted, fontSize: 18 },
  relatedHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  relatedRow: { gap: 10, paddingRight: 8 },
  relatedCard: { width: 110, gap: 6 },
  relatedImage: { width: 110, height: 110, borderRadius: 14, backgroundColor: colors.surfaceAlt },
  relatedName: { color: colors.text, fontSize: 12, fontWeight: '700' },
})
