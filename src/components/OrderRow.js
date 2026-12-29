import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from './ui';
import { colors, radius } from '../theme';
import { dateTime, rs, shortId } from '../utils/format';

export default function OrderRow({ order, onPress, showCustomer }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel={`Order ${shortId(order._id)}, ${order.status}`}>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={styles.top}>
          <Text style={styles.id}>{shortId(order._id)}</Text>
          <StatusBadge status={order.status} />
        </View>
        <Text style={styles.name} numberOfLines={1}>{order.quantity} × {order.serviceName}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {showCustomer && order.user ? `${order.user.name} · ` : ''}
          {order.fulfilment} · {dateTime(order.createdAt)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={styles.total}>{order.total ? rs(order.total) : 'Awaiting quote'}</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: colors.border },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  id: { fontSize: 13, fontWeight: '800', color: colors.muted },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
  total: { fontSize: 14, fontWeight: '800', color: colors.primary },
});
