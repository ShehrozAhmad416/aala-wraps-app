import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Button, Card, Row } from '../components/ui';
import Logo from '../components/Logo';
import { colors, SHOP } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { user, isOwner, isShop, logout } = useAuth();
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Card style={{ alignItems: 'center' }}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(user?.name || '?').charAt(0).toUpperCase()}</Text></View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.role}>{user?.role === 'owner' ? 'Shop owner' : user?.role === 'staff' ? 'Shop staff' : 'Customer'}</Text>
        <Row label="Email" value={user?.email} />
        {user?.phone ? <Row label="Phone" value={user.phone} /> : null}
      </Card>

      {isOwner ? <Button title="Manage staff logins" icon="people" variant="secondary" onPress={() => navigation.navigate('Staff')} /> : null}

      {!isShop ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.logoBox}><Logo size={40} /></View>
            <Text style={styles.h}>{SHOP.name}</Text>
          </View>
          <View style={styles.line}><Ionicons name="location-outline" size={18} color={colors.primary} /><Text style={styles.text}>{SHOP.address}</Text></View>
          <View style={styles.line}><Ionicons name="time-outline" size={18} color={colors.primary} /><Text style={styles.text}>{SHOP.hours}</Text></View>
          <View style={styles.line}><Ionicons name="car-outline" size={18} color={colors.primary} /><Text style={styles.text}>Delivery across Pakistan (cash on delivery)</Text></View>
          <Button title="WhatsApp the shop" icon="logo-whatsapp" variant="success" onPress={() => Linking.openURL(`https://wa.me/92${SHOP.phone.slice(1)}`)} />
          <Button title={`Call ${SHOP.phoneDisplay}`} icon="call" variant="secondary" onPress={() => Linking.openURL(`tel:${SHOP.phone}`)} />
        </Card>
      ) : null}

      <Button title="Log out" icon="log-out-outline" variant="danger" onPress={logout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFF', fontSize: 30, fontWeight: '900' },
  name: { fontSize: 20, fontWeight: '900', color: colors.text },
  role: { fontSize: 14, color: colors.primary, fontWeight: '700' },
  h: { fontSize: 17, fontWeight: '900', color: colors.text },
  logoBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  text: { flex: 1, fontSize: 14, color: colors.text },
});
