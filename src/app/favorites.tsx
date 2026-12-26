import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { RemoteImage } from '../components/RemoteImage'
import { Button, MessageState } from '../components/ui'
import { SearchBar } from '../components/SearchBar'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'
import { initials, normalize, pluralize } from '../utils/disney'

export default function FavoritesScreen() {
  const router = useRouter()
  const favorites = useFavoritesStore((s) => s.favorites)
  const removeFavorite = useFavoritesStore((s) => s.removeFavorite)
  const clearFavorites = useFavoritesStore((s) => s.clearFavorites)
  const [query, setQuery] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const visible = useMemo(() => {
    const q = normalize(query)
    return q ? favorites.filter((f) => normalize(f.name).includes(q) || normalize(f.subtitle).includes(q)) : favorites
  }, [favorites, query])

  return (
    <View style={styles.screen}>
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="favorites" />
            <Text style={styles.title}>Minha coleção</Text>
            <Text style={styles.hint}>
              {favorites.length === 0
                ? 'Seus personagens favoritos ficam salvos no aparelho com AsyncStorage.'
                : `${pluralize(favorites.length, 'personagem salvo', 'personagens salvos')} no aparelho.`}
            </Text>
            {favorites.length > 0 ? <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar na coleção…" /> : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <Pressable
              onPress={() => router.push({ pathname: '/character/[id]', params: { id: String(item.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Ver ficha de ${item.name}`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            >
              <RemoteImage uri={item.imageUrl} label={item.name} style={styles.image} fallback={initials(item.name)} />
              <View style={styles.body}>
                <Text style={styles.name} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </View>
              <Pressable
                onPress={() => removeFavorite(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remover ${item.name} da coleção`}
                hitSlop={8}
                style={styles.remove}
              >
                <Text style={styles.removeText}>✕</Text>
              </Pressable>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          favorites.length === 0 ? (
            <MessageState
              emoji="💖"
              title="Sua coleção está vazia"
              hint="Toque no coração de um personagem para guardá-lo aqui."
              actionLabel="Explorar personagens"
              onAction={() => router.replace('/')}
            />
          ) : (
            <MessageState emoji="🔍" title="Nada encontrado na coleção" hint="Tente outro termo." actionLabel="Limpar busca" onAction={() => setQuery('')} />
          )
        }
        ListFooterComponent={
          favorites.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Remover todos os personagens da coleção?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearFavorites()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar coleção" variant="ghost" onPress={() => setConfirmClear(true)} />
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
  header: { gap: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  row: { gap: 12 },
  cell: { flex: 1, maxWidth: '48.5%' },
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  image: { width: '100%', height: 150, backgroundColor: colors.surfaceAlt },
  body: { padding: 12, gap: 3 },
  name: { color: colors.text, fontSize: 15, fontWeight: '800' },
  subtitle: { color: colors.accent, fontSize: 12 },
  remove: { position: 'absolute', right: 8, top: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(10,18,48,0.8)', alignItems: 'center', justifyContent: 'center' },
  removeText: { color: colors.text, fontSize: 14 },
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
