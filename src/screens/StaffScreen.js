import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { staffApi } from '../api/services';
import useAsync from '../utils/useAsync';
import { Button, Card, Field, Loading } from '../components/ui';
import { colors } from '../theme';
import { EMAIL_REGEX, PASSWORD_REGEX, PHONE_REGEX } from '../utils/format';

// Owner only: give each worker their own login, and switch it off when they leave.
export default function StaffScreen() {
  const { data, setData, loading, error } = useAsync(() => staffApi.list(), []);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const add = async () => {
    setMsg(null);
    if (!form.name.trim()) return setMsg('Enter a name');
    if (!EMAIL_REGEX.test(form.email.trim())) return setMsg('Enter a valid email');
    if (form.phone && !PHONE_REGEX.test(form.phone.trim())) return setMsg('Phone must look like 03XX-XXXXXXX');
    if (!PASSWORD_REGEX.test(form.password)) return setMsg('Password: 8+ characters with a letter and a number');
    setBusy(true);
    try {
      const s = await staffApi.create({ ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || undefined });
      setData((list) => [s, ...(list || [])]);
      setForm({ name: '', email: '', phone: '', password: '' });
      setMsg(`Login created for ${s.name}. Share the password with them in person.`);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (s) => {
    try {
      const u = await staffApi.setActive(s.id, !s.isActive);
      setData((list) => list.map((x) => (x.id === u.id ? u : x)));
    } catch (e) {
      setMsg(e.message);
    }
  };

  if (loading) return <Loading />;
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card style={{ gap: 12 }}>
        <Text style={styles.h}>Add a staff login</Text>
        <Field label="Name" value={form.name} onChangeText={set('name')} />
        <Field label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" />
        <Field label="Phone (optional)" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="03XX-XXXXXXX" />
        <Field label="Password" value={form.password} onChangeText={set('password')} secureTextEntry autoCapitalize="none" />
        {msg ? <Text style={styles.msg}>{msg}</Text> : null}
        <Button title="Create login" onPress={add} loading={busy} />
      </Card>
      <Text style={styles.section}>STAFF ({(data || []).length})</Text>
      {error ? <Text style={styles.msg}>{error}</Text> : null}
      {(data || []).map((s) => (
        <Card key={s.id} style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{s.name}</Text>
            <Text style={styles.meta}>{s.email}{s.phone ? ` · ${s.phone}` : ''}</Text>
            <Text style={[styles.meta, { color: s.isActive ? colors.success : colors.danger }]}>{s.isActive ? 'Can log in' : 'Switched off'}</Text>
          </View>
          <Switch value={s.isActive} onValueChange={() => toggle(s)} accessibilityLabel={`Login for ${s.name}`} />
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  h: { fontSize: 16, fontWeight: '800', color: colors.text },
  msg: { color: colors.info, backgroundColor: colors.infoSoft, padding: 10, borderRadius: 10 },
  section: { fontSize: 12, fontWeight: '800', color: colors.muted, letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
});
