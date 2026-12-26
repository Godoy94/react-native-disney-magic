import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useFavoritesStore } from '../store/favoritesStore'
import { colors } from '../theme/colors'

export type TabKey = 'characters' | 'favorites'

export function NavTabs({ active }: { active: TabKey }) {
  const router = useRouter()
  const count = useFavoritesStore((s) => s.favorites.length)
  const tabs: { key: TabKey; label: string; name: string; href: '/' | '/favorites' }[] = [
    { key: 'characters', label: '✨ Personagens', name: 'Personagens', href: '/' },
    { key: 'favorites', label: `💖 Minha coleção${count ? ` (${count})` : ''}`, name: 'Minha coleção', href: '/favorites' },
  ]
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.key === active
        return (
          <Pressable
            key={tab.key}
            onPress={() => {
              if (!selected) router.replace(tab.href)
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.name}
            style={[styles.tab, selected && styles.tabActive]}
          >
            <Text style={[styles.label, selected && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, backgroundColor: colors.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: colors.border },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabActive: { backgroundColor: colors.primary },
  label: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  labelActive: { color: colors.onPrimary },
})
