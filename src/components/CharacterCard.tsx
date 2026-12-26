import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { DisneyCharacter } from '../types'
import { initials, mainWork } from '../utils/disney'
import { RemoteImage } from './RemoteImage'

interface Props {
  character: DisneyCharacter
  favorite: boolean
  onPress: () => void
  onToggleFavorite: () => void
}

export function CharacterCard({ character, favorite, onPress, onToggleFavorite }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ficha de ${character.name}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.imageBox}>
        <RemoteImage uri={character.imageUrl} label={character.name} style={styles.image} fallback={initials(character.name)} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {character.name}
        </Text>
        <Text style={styles.work} numberOfLines={1}>
          {mainWork(character)}
        </Text>
      </View>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? `Remover ${character.name} da coleção` : `Adicionar ${character.name} à coleção`}
        accessibilityState={{ selected: favorite }}
        hitSlop={8}
        style={styles.heart}
      >
        <Text style={styles.heartText}>{favorite ? '💖' : '🤍'}</Text>
      </Pressable>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  imageBox: { height: 160, backgroundColor: colors.surfaceAlt },
  image: { width: '100%', height: '100%' },
  body: { padding: 12, gap: 3, paddingRight: 34, minHeight: 64 },
  name: { color: colors.text, fontSize: 15, fontWeight: '800' },
  work: { color: colors.accent, fontSize: 12, fontWeight: '600' },
  heart: { position: 'absolute', right: 6, bottom: 12, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  heartText: { fontSize: 18 },
})
