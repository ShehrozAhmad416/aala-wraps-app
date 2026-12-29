import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Chip, Field } from '../components/ui';
import { colors, SHOP } from '../theme';
import { EMAIL_REGEX, PASSWORD_REGEX, PHONE_REGEX } from '../utils/format';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (mode === 'register' && !form.name.trim()) e.name = 'Enter your name';
    if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Enter a valid email';
    if (mode === 'register' && !PHONE_REGEX.test(form.phone.trim())) e.phone = 'Use 03XX-XXXXXXX';
    if (mode === 'register' ? !PASSWORD_REGEX.test(form.password) : !form.password) {
      e.password = mode === 'register' ? 'At least 8 characters with a letter and a number' : 'Enter your password';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
    } catch (e) {
      setServerError(e.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.ink }}>
        <View style={styles.brand}>
          <View style={styles.logo}><Ionicons name="layers" size={34} color={colors.ink} /></View>
          <Text style={styles.title}>{SHOP.name}</Text>
          <Text style={styles.tagline}>{SHOP.tagline}</Text>
        </View>
        <Card style={{ gap: 14 }}>
          <View style={styles.tabs}>
            <Chip label="Log in" selected={mode === 'login'} onPress={() => setMode('login')} style={{ flex: 1, alignItems: 'center' }} />
            <Chip label="Create account" selected={mode === 'register'} onPress={() => setMode('register')} style={{ flex: 1, alignItems: 'center' }} />
          </View>
          {mode === 'register' ? <Field label="Full name" value={form.name} onChangeText={set('name')} error={errors.name} autoComplete="name" /> : null}
          <Field label="Email" value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
          {mode === 'register' ? <Field label="Mobile number" placeholder="03XX-XXXXXXX" value={form.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" /> : null}
          <Field label="Password" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoCapitalize="none" />
          {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}
          <Button title={mode === 'login' ? 'Log in' : 'Create account'} onPress={submit} loading={busy} />
          <Text style={styles.note}>Shop staff: log in with the account the owner gave you.</Text>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24, flexGrow: 1, justifyContent: 'center' },
  brand: { alignItems: 'center', gap: 6 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', letterSpacing: 1 },
  tagline: { color: '#C4B5FD', fontSize: 15 },
  tabs: { flexDirection: 'row', gap: 8 },
  serverError: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 10, borderRadius: 10, fontSize: 14 },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center' },
});
