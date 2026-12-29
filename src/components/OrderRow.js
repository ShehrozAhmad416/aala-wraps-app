import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from './ui';
import { colors, radius, shadow } from '../theme';
import { dateTime, rs, shortId } from '../utils/format';

const CAT_ICONS = {
  'Laptop Skins': 'laptop-outline',
  Stickers: 'shapes-outline',
  'Phone & Tablet Skins': 'phone-portrait-outline',
  'Vehicle Decals': 'car-sport-outline',
  'Corporate Branding': 'briefcase-outline',
  'Repair & Cleaning': 'construct-outline',
};

export default function OrderRow({ order, onPress, showCustomer }) {
  const needsAction = !showCustomer && order.status === 'Quoted';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { transform: [{ scale: 0.99 }] }]} accessibilityRole="button" accessibilityLabel={`Order ${shortId(order._id)}, ${order.status}`}>
      <View style={styles.icon}><Ionicons name={CAT_ICONS[order.category] || 'pricetag-outline'} size={22} color={colors.primary} /></View>
      <View style={{ flex: 1, gap: 5 }}>
        <View style={styles.top}>
          <Text style={styles.name} numberOfLines={1}>{order.serviceName}</Text>
          <Text style={styles.total}>{order.total ? rs(order.total) : ''}</Text>
        </View>
        <Text style={styles.meta} numberOfLines={1}>
          {shortId(order._id)} · Qty {order.quantity}
          {showCustomer && order.user ? ` · ${order.user.name}` : ''} · {dateTime(order.createdAt)}
        </Text>
        <View style={styles.bottom}>
          <StatusBadge status={order.status} />
          {needsAction ? <Text style={styles.action}>Respond to quote →</Text> : !order.total && order.status === 'Requested' ? <Text style={styles.wait}>Awaiting quote</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, ...shadow(1) },
  icon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
  total: { fontSize: 15, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  action: { fontSize: 12, fontWeight: '800', color: colors.primary },
  wait: { fontSize: 12, fontWeight: '600', color: colors.muted },
});
