import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow, STATUS_COLORS, type } from '../theme';

export function Card({ style, children }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// variant: primary | secondary | danger | success | ghost
export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, small }) {
  const v = {
    primary: { bg: colors.primary, fg: colors.onPrimary, bd: colors.primary },
    secondary: { bg: colors.card, fg: colors.text, bd: colors.border },
    danger: { bg: colors.dangerSoft, fg: colors.danger, bd: colors.dangerSoft },
    success: { bg: colors.success, fg: '#FFFFFF', bd: colors.success },
    ghost: { bg: 'transparent', fg: colors.primary, bd: 'transparent' },
  }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: v.bg, borderColor: v.bd, opacity: off ? 0.55 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        variant === 'primary' && shadow(1),
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : icon ? <Ionicons name={icon} size={small ? 16 : 19} color={v.fg} /> : null}
      <Text style={[styles.buttonText, small && { fontSize: 14 }, { color: v.fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, error, icon, style, right, ...props }) {
  return (
    <View style={[{ gap: 7 }, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, props.multiline && { alignItems: 'flex-start' }, error && { borderColor: colors.danger, backgroundColor: '#FFFBFA' }]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.muted} style={props.multiline && { marginTop: 14 }} /> : null}
        <TextInput
          placeholderTextColor={colors.muted}
          accessibilityLabel={label || props.placeholder}
          style={[styles.input, props.multiline && { minHeight: 88, textAlignVertical: 'top', paddingTop: 13 }]}
          {...props}
        />
        {right}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={14} color={colors.danger} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Chip({ label, selected, onPress, icon, style }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipOn, style]}
    >
      {icon ? <Ionicons name={icon} size={15} color={selected ? colors.onPrimary : colors.textSoft} /> : null}
      <Text style={[styles.chipText, selected && { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

export function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { fg: colors.muted, bg: colors.line };
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: c.fg }]} />
      <Text style={[styles.badgeText, { color: c.fg }]}>{status}</Text>
    </View>
  );
}

export function SectionTitle({ children, action, onAction }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={type.overline}>{children}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Empty({ icon = 'file-tray-outline', title, message, children }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Ionicons name={icon} size={30} color={colors.primary} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.emptyText}>{message}</Text> : null}
      {children}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function Row({ label, value, bold, color }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, bold && { fontWeight: '800', fontSize: 16 }, color && { color }]}>{value}</Text>
    </View>
  );
}

export function Banner({ tone = 'info', icon, children }) {
  const t = { info: [colors.infoSoft, colors.info], success: [colors.successSoft, colors.success], danger: [colors.dangerSoft, colors.danger], warn: [colors.accentSoft, '#B45309'] }[tone];
  return (
    <View style={[styles.banner, { backgroundColor: t[0] }]}>
      <Ionicons name={icon || (tone === 'danger' ? 'alert-circle' : tone === 'success' ? 'checkmark-circle' : 'information-circle')} size={18} color={t[1]} />
      <Text style={[styles.bannerText, { color: t[1] }]} numberOfLines={6}>{children}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, gap: 12, ...shadow(1) },
  button: { minHeight: 54, borderRadius: radius.md, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18 },
  buttonSmall: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.sm },
  buttonText: { fontSize: 16, fontWeight: '700', letterSpacing: 0.1 },
  label: { fontSize: 13, fontWeight: '700', color: colors.textSoft },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, backgroundColor: '#FBFAFE' },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 13, outlineStyle: 'none' },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  error: { color: colors.danger, fontSize: 13 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 15, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.textSoft },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  sectionAction: { fontSize: 13, fontWeight: '700', color: colors.primary },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 48, paddingHorizontal: 24 },
  emptyIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, paddingVertical: 2 },
  rowLabel: { fontSize: 14, color: colors.muted },
  rowValue: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1, textAlign: 'right' },
  banner: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 12, borderRadius: radius.md },
  bannerText: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 19 },
});
