import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { reportApi } from '../api/services';
import useAsync from '../utils/useAsync';
import { Button, Card, Empty, Loading, Row } from '../components/ui';
import { colors, radius } from '../theme';
import { rs } from '../utils/format';

function Stat({ label, value, sub }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

// Owner only. Revenue counts completed (paid) orders.
export default function ReportsScreen() {
  const { data, error, loading, refreshing, refresh } = useAsync(() => reportApi.summary(), [], { reloadOnFocus: true });
  if (loading) return <Loading />;
  if (!data) {
    return (
      <View style={styles.page}>
        <Empty icon="cloud-offline-outline" title="Can't load reports" message={error}><Button title="Try again" onPress={refresh} /></Empty>
      </View>
    );
  }
  const max = Math.max(1, ...data.last7Days.map((d) => d.revenue));
  const sc = data.statusCounts;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}>
      <View style={styles.stats}>
        <Stat label="Today" value={rs(data.today.revenue)} sub={`${data.today.orders} order(s)`} />
        <Stat label="This month" value={rs(data.month.revenue)} sub={`${data.month.orders} order(s)`} />
      </View>
      <View style={styles.stats}>
        <Stat label="Need a quote" value={String(sc.Requested || 0)} />
        <Stat label="In the workshop" value={String((sc.Confirmed || 0) + (sc['In Progress'] || 0))} />
        <Stat label="Ready" value={String(sc.Ready || 0)} />
      </View>

      <Card>
        <Text style={styles.h}>Last 7 days</Text>
        <View style={styles.chart} accessibilityLabel="Revenue for the last 7 days">
          {data.last7Days.map((d) => (
            <View key={d.date} style={styles.barCol}>
              <Text style={styles.barValue}>{d.revenue ? `${Math.round(d.revenue / 1000)}k` : ''}</Text>
              <View style={[styles.bar, { height: Math.max(4, (d.revenue / max) * 120) }]} />
              <Text style={styles.barLabel}>{new Date(`${d.date}T00:00:00`).toLocaleDateString('en-PK', { weekday: 'short' })}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.h}>This month by category</Text>
        {data.byCategory.length ? data.byCategory.map((c) => <Row key={c.category} label={`${c.category} (${c.orders})`} value={rs(c.revenue)} />) : <Text style={styles.muted}>No completed orders yet this month.</Text>}
      </Card>

      <Card>
        <Text style={styles.h}>Low stock</Text>
        {data.lowStock.length ? data.lowStock.map((s) => <Row key={s.id} label={s.name} value={`${s.quantity} ${s.unit}`} color={colors.danger} />) : <Text style={styles.muted}>Everything is stocked.</Text>}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: colors.border, gap: 2 },
  statLabel: { fontSize: 12, fontWeight: '700', color: colors.muted },
  statValue: { fontSize: 20, fontWeight: '900', color: colors.text },
  statSub: { fontSize: 12, color: colors.muted },
  h: { fontSize: 16, fontWeight: '800', color: colors.text },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 160 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { width: 22, borderRadius: 6, backgroundColor: colors.primary },
  barValue: { fontSize: 10, color: colors.muted },
  barLabel: { fontSize: 11, color: colors.muted },
  muted: { color: colors.muted, fontSize: 14 },
});
