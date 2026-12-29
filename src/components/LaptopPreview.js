import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Swatch, designImageUri } from './DesignSwatch';
import { colors } from '../theme';

// A drawn laptop that shows the chosen design on its lid — a live preview for the customer.
export default function LaptopPreview({ design, finish, width = 260 }) {
  const lidH = width * 0.62;
  return (
    <View style={{ alignItems: 'center' }} accessibilityLabel={design ? `Preview of ${design.name}` : 'Laptop preview'}>
      <View style={[styles.lid, { width, height: lidH }]}>
        {design && designImageUri(design) ? (
          <Image source={{ uri: designImageUri(design) }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={design.name} />
        ) : design ? (
          <View style={{ transform: [{ scale: (width - 16) / 96 }] }}>
            <Swatch design={design} size={96} flat />
          </View>
        ) : (
          <View style={styles.blank}>
            <Ionicons name="color-palette-outline" size={30} color={colors.muted} />
            <Text style={styles.blankText}>Pick a design below</Text>
          </View>
        )}
        {finish === 'Gloss' ? <View style={styles.gloss} /> : null}
        <View style={styles.logo} />
      </View>
      <View style={[styles.base, { width: width * 1.14 }]} />
      <View style={[styles.foot, { width: width * 0.28 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  lid: { borderRadius: 14, borderWidth: 5, borderColor: '#2A2838', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E9E7F1' },
  blank: { alignItems: 'center', gap: 6 },
  blankText: { color: colors.muted, fontWeight: '600' },
  gloss: { position: 'absolute', top: -40, left: -60, width: 140, height: 400, backgroundColor: 'rgba(255,255,255,0.22)', transform: [{ rotate: '25deg' }] },
  logo: { position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.35)' },
  base: { height: 12, backgroundColor: '#2A2838', borderBottomLeftRadius: 10, borderBottomRightRadius: 10, marginTop: -1 },
  foot: { height: 4, backgroundColor: '#4A4760', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
});
