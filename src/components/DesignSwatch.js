import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BASE_URL } from '../api/client';

// Full URL of a design photo served by the API (e.g. /designs/galaxy-burst.jpg).
export const designImageUri = (design) => (design?.image ? `${BASE_URL}${design.image}` : null);
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';

// Draws a design preview from its colours and pattern (no photos needed).
export function Swatch({ design, size = 96, flat }) {
  const uri = designImageUri(design);
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size * 0.7, borderRadius: flat ? 0 : radius.md, backgroundColor: design.colors?.[0] || colors.line }}
        resizeMode="cover"
        accessibilityLabel={design.name}
      />
    );
  }
  const [a, b = a, c = b] = design.colors;
  let inner = null;
  if (design.pattern === 'split') inner = <View style={[StyleSheet.absoluteFill, { backgroundColor: b, transform: [{ skewX: '-20deg' }], left: size * 0.45 }]} />;
  if (design.pattern === 'stripes') {
    inner = [0, 1, 2, 3].map((i) => (
      <View key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: i * size * 0.28 + size * 0.06, width: size * 0.1, backgroundColor: b, transform: [{ skewX: '-20deg' }] }} />
    ));
  }
  if (design.pattern === 'dots') {
    inner = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <View key={i} style={{ position: 'absolute', width: size * 0.16, height: size * 0.16, borderRadius: size, backgroundColor: i % 2 ? c : b, left: (i % 3) * size * 0.32 + size * 0.08, top: Math.floor(i / 3) * size * 0.26 + size * 0.06 }} />
    ));
  }
  return <View style={{ width: size, height: size * 0.7, borderRadius: flat ? 0 : radius.md, backgroundColor: a, overflow: 'hidden', borderWidth: flat ? 0 : 1, borderColor: colors.border }}>{inner}</View>;
}

export default function DesignCard({ design, selected, favorite, onPress, onToggleFavorite, size = 96 }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Design ${design.name}`} accessibilityState={{ selected }} style={[styles.card, { width: size + 16 }, selected && styles.selected]}>
      <Swatch design={design} size={size} />
      <Text style={styles.name} numberOfLines={1}>{design.name}</Text>
      {onToggleFavorite ? (
        <Pressable onPress={onToggleFavorite} hitSlop={10} style={styles.heart} accessibilityLabel={favorite ? 'Remove from favourites' : 'Add to favourites'}>
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={favorite ? '#E11D48' : '#FFFFFF'} />
        </Pressable>
      ) : null}
      {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} style={styles.check} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 8, borderRadius: radius.lg, backgroundColor: colors.card, borderWidth: 2, borderColor: 'transparent', gap: 6, ...shadow(1) },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  name: { fontSize: 13, fontWeight: '600', color: colors.text },
  heart: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 999, padding: 4 },
  check: { position: 'absolute', bottom: 28, right: 10, backgroundColor: '#FFF', borderRadius: 999 },
});
