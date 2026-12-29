import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const STEPS = ['Requested', 'Quoted', 'Confirmed', 'In Progress', 'Ready', 'Completed'];

export default function StatusSteps({ status }) {
  if (status === 'Cancelled') return null;
  const current = STEPS.indexOf(status);
  return (
    <View style={styles.wrap} accessibilityLabel={`Progress: ${status}`}>
      {STEPS.map((s, i) => (
        <View key={s} style={styles.step}>
          <View style={[styles.dot, i <= current && { backgroundColor: colors.primary, borderColor: colors.primary }]} />
          <Text style={[styles.label, i <= current && { color: colors.text, fontWeight: '700' }]} numberOfLines={2}>{s}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'space-between' },
  step: { flex: 1, alignItems: 'center', gap: 4 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card },
  label: { fontSize: 10, color: colors.muted, textAlign: 'center' },
});
