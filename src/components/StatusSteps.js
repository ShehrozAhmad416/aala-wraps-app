import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const STEPS = ['Requested', 'Quoted', 'Confirmed', 'In Progress', 'Ready', 'Completed'];

// Horizontal progress bar with the current step named underneath.
export default function StatusSteps({ status }) {
  if (status === 'Cancelled') return null;
  const current = STEPS.indexOf(status);
  return (
    <View style={{ gap: 8 }} accessibilityLabel={`Step ${current + 1} of ${STEPS.length}: ${status}`}>
      <View style={styles.bar}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.seg, { backgroundColor: i <= current ? colors.primary : colors.line }]} />
        ))}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>Step {current + 1} of {STEPS.length}</Text>
        <Text style={[styles.label, { color: colors.primary, fontWeight: '800' }]}>{current < STEPS.length - 1 ? `Next: ${STEPS[current + 1]}` : 'Done'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 6, borderRadius: 3 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 12, color: colors.muted },
});
