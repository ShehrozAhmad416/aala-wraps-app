import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { Banner, Button, Field } from '../components/ui';
import { colors, gradients, radius, shadow, SHOP } from '../theme';
import { EMAIL_REGEX, PASSWORD_REGEX, PHONE_REGEX } from '../utils/format';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const isRegister = mode === 'register';

  const validate = () => {
    const e = {};
    if (isRegister && !form.name.trim()) e.name = 'Enter your name';
    if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Enter a valid email';
    if (isRegister && !PHONE_REGEX.test(form.phone.trim())) e.phone = 'Use 03XX-XXXXXXX';
    if (isRegister ? !PASSWORD_REGEX.test(form.password) : !form.password) {
      e.password = isRegister ? 'At least 8 characters with a letter and a number' : 'Enter your password';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      if (isRegister) await register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      else await login(form.email, form.password);
    } catch (e) {
      setServerError(e.message);
      setBusy(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setServerError(null);
  };

  return (
    <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.brand}>
              <Logo size={120} />
              <Text style={styles.title}>{SHOP.name}</Text>
              <Text style={styles.tagline}>{SHOP.tagline}</Text>
            </View>

            <View style={styles.sheet}>
              <View style={styles.segment}>
                {[['login', 'Log in'], ['register', 'Sign up']].map(([m, label]) => (
                  <Pressable key={m} onPress={() => switchMode(m)} style={[styles.segBtn, mode === m && styles.segOn]} accessibilityRole="tab" accessibilityState={{ selected: mode === m }}>
                    <Text style={[styles.segText, mode === m && styles.segTextOn]}>{label}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.heading}>{isRegister ? 'Create your account' : 'Welcome back'}</Text>
              <Text style={styles.sub}>{isRegister ? 'Get quotes and track your orders in one place.' : 'Log in to see your quotes and orders.'}</Text>

              {isRegister ? <Field label="Full name" icon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} autoComplete="name" /> : null}
              <Field label="Email" icon="mail-outline" value={form.email} onChangeText={set('email')} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
              {isRegister ? <Field label="Mobile number" icon="call-outline" placeholder="03XX-XXXXXXX" value={form.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" /> : null}
              <Field
                label="Password"
                icon="lock-closed-outline"
                value={form.password}
                onChangeText={set('password')}
                error={errors.password}
                secureTextEntry={!showPw}
                autoCapitalize="none"
                right={
                  <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10} accessibilityLabel={showPw ? 'Hide password' : 'Show password'}>
                    <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={19} color={colors.muted} />
                  </Pressable>
                }
              />
              {serverError ? <Banner tone="danger">{serverError}</Banner> : null}
              <Button title={isRegister ? 'Create account' : 'Log in'} onPress={submit} loading={busy} />
              <View style={styles.secure}>
                <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                <Text style={styles.secureText}>Secure login · encrypted connection</Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'flex-end' },
  brand: { alignItems: 'center', gap: 6, paddingVertical: 32 },
  logo: { width: 72, height: 72, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }], ...shadow(3) },
  logoText: { fontSize: 38, fontWeight: '900', color: colors.ink, transform: [{ rotate: '8deg' }] },
  title: { color: '#FFFFFF', fontSize: 32, fontWeight: '900', letterSpacing: 0.5, marginTop: -4 },
  tagline: { color: 'rgba(255,255,255,0.75)', fontSize: 15 },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 24, paddingBottom: 36, gap: 14 },
  segment: { flexDirection: 'row', backgroundColor: colors.line, borderRadius: radius.md, padding: 4 },
  segBtn: { flex: 1, paddingVertical: 11, borderRadius: radius.sm, alignItems: 'center' },
  segOn: { backgroundColor: colors.card, ...shadow(1) },
  segText: { fontSize: 15, fontWeight: '700', color: colors.muted },
  segTextOn: { color: colors.text },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text, letterSpacing: -0.4, marginTop: 6 },
  sub: { fontSize: 14, color: colors.muted, marginTop: -8 },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  secureText: { fontSize: 12, color: colors.muted },
});
