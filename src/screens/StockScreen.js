import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { stockApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import useAsync from '../utils/useAsync';
import { Button, Card, Chip, Empty, Field, Loading } from '../components/ui';
import { colors, radius } from '../theme';

const TYPES = ['Vinyl', 'Laminate', 'Sticker Paper', 'Screen Protector', 'Tool', 'Other'];

function StockRow({ item, onAdjust, busy }) {
  return (
    <View style={[styles.row, item.isLow && { borderColor: colors.danger }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.meta}>{item.type} · reorder at {item.reorderLevel} {item.unit}</Text>
        {item.isLow ? <Text style={styles.low}>Low stock</Text> : null}
      </View>
      <View style={styles.stepper}>
        <Pressable disabled={busy || item.quantity === 0} onPress={() => onAdjust(item, -1)} style={styles.stepBtn} accessibilityLabel={`Use one ${item.name}`}>
          <Ionicons name="remove" size={20} color={colors.text} />
        </Pressable>
        <View style={{ alignItems: 'center', minWidth: 54 }}>
          <Text style={[styles.qty, item.isLow && { color: colors.danger }]}>{item.quantity}</Text>
          <Text style={styles.unit}>{item.unit}</Text>
        </View>
        <Pressable disabled={busy} onPress={() => onAdjust(item, 1)} style={styles.stepBtn} accessibilityLabel={`Add one ${item.name}`}>
          <Ionicons name="add" size={20} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

// Staff and owner only: what's on the shelf. Owner can add new items.
export default function StockScreen() {
  const { isOwner } = useAuth();
  const { data, setData, error, loading, refreshing, refresh } = useAsync(() => stockApi.list(), [], { reloadOnFocus: true });
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Vinyl', unit: 'metres', quantity: '', reorderLevel: '5' });

  const adjust = async (item, amount) => {
    setBusyId(item._id);
    setMsg(null);
    try {
      const updated = await stockApi.adjust(item._id, amount, amount < 0 ? 'Used' : 'Restocked');
      setData((list) => list.map((s) => (s._id === updated._id ? updated : s)));
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const add = async () => {
    setMsg(null);
    try {
      const item = await stockApi.create({ ...form, name: form.name.trim(), quantity: Number(form.quantity || 0), reorderLevel: Number(form.reorderLevel || 0) });
      setData((list) => [item, ...list]);
      setForm({ name: '', type: 'Vinyl', unit: 'metres', quantity: '', reorderLevel: '5' });
      setAdding(false);
    } catch (e) {
      setMsg(e.message);
    }
  };

  if (loading) return <Loading />;
  const lowCount = (data || []).filter((s) => s.isLow).length;

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.list}
      data={data || []}
      keyExtractor={(s) => s._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          {lowCount ? (
            <View style={styles.alert}><Ionicons name="warning" size={18} color={colors.danger} /><Text style={styles.alertText}>{lowCount} item(s) need re-ordering</Text></View>
          ) : null}
          {msg ? <Text style={styles.error}>{msg}</Text> : null}
          {isOwner && !adding ? <Button title="Add stock item" icon="add-circle-outline" variant="secondary" onPress={() => setAdding(true)} /> : null}
          {isOwner && adding ? (
            <Card style={{ gap: 12 }}>
              <Field label="Item name" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} />
              <View style={styles.wrap}>{TYPES.map((t) => <Chip key={t} label={t} selected={form.type === t} onPress={() => setForm((f) => ({ ...f, type: t }))} />)}</View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Field style={{ flex: 1 }} label="Quantity" keyboardType="number-pad" value={form.quantity} onChangeText={(v) => setForm((f) => ({ ...f, quantity: v.replace(/[^\d]/g, '') }))} />
                <Field style={{ flex: 1 }} label="Unit" value={form.unit} onChangeText={(v) => setForm((f) => ({ ...f, unit: v }))} />
                <Field style={{ flex: 1 }} label="Reorder at" keyboardType="number-pad" value={form.reorderLevel} onChangeText={(v) => setForm((f) => ({ ...f, reorderLevel: v.replace(/[^\d]/g, '') }))} />
              </View>
              <Button title="Save item" onPress={add} />
              <Button title="Cancel" variant="secondary" onPress={() => setAdding(false)} />
            </Card>
          ) : null}
        </View>
      }
      renderItem={({ item }) => <StockRow item={item} onAdjust={adjust} busy={busyId === item._id} />}
      ListEmptyComponent={<Empty icon={error ? 'cloud-offline-outline' : 'cube-outline'} title={error ? "Can't load stock" : 'No stock items'} message={error} />}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 10, paddingBottom: 32, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1.5, borderColor: colors.border },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
  low: { fontSize: 12, fontWeight: '800', color: colors.danger },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: { width: 38, height: 38, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  qty: { fontSize: 20, fontWeight: '900', color: colors.text },
  unit: { fontSize: 11, color: colors.muted },
  alert: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.dangerSoft, padding: 12, borderRadius: radius.md },
  alertText: { color: colors.danger, fontWeight: '700' },
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 10, borderRadius: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
