import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { catalogApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import useAsync from '../utils/useAsync';
import { Swatch } from '../components/DesignSwatch';
import { Button, Chip, Empty, Loading, SectionTitle } from '../components/ui';
import { colors, gradients, radius, shadow, type } from '../theme';

const CAT_ICONS = {
  'Laptop Skins': 'laptop-outline',
  Stickers: 'shapes-outline',
  'Phone & Tablet Skins': 'phone-portrait-outline',
  'Vehicle Decals': 'car-sport-outline',
  'Corporate Branding': 'briefcase-outline',
  'Repair & Cleaning': 'construct-outline',
};

const STEPS = [
  ['color-palette', 'Choose', 'a service & design'],
  ['pricetag', 'Get a quote', 'from the shop'],
  ['cube', 'Collect', 'or get it delivered'],
];

export default function ShopScreen({ navigation }) {
  const { user } = useAuth();
  const { data, error, loading, refreshing, refresh } = useAsync(() => catalogApi.get(), []);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const services = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.services || []).filter((s) => (category === 'All' || s.category === category) && (!q || `${s.name} ${s.description}`.toLowerCase().includes(q)));
  }, [data, category, query]);

  const openService = (service, designId) => navigation.navigate('Service', { service, designs: data.designs, designId });
  const firstName = (user?.name || '').split(' ')[0];

  if (loading) return <Loading />;
  if (error && !data) {
    return (
      <View style={styles.page}>
        <Empty icon="cloud-offline-outline" title="Can't reach the shop" message={error}>
          <Button title="Try again" icon="refresh" onPress={refresh} />
        </Empty>
      </View>
    );
  }

  const laptop = (data?.designs || []).filter((d) => d.category === 'Laptop Skins');
  const featured = (laptop.some((d) => d.featured) ? laptop.filter((d) => d.featured) : laptop).slice(0, 8);
  const skinService = data?.services.find((s) => s.name === 'Full Laptop Skin');

  const header = (
    <View>
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <SafeAreaView edges={['top']}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.hello}>Hi {firstName || 'there'} 👋</Text>
              <Text style={styles.heroTitle}>Make your laptop{'\n'}look like yours.</Text>
            </View>
            <Logo size={52} />
          </View>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput value={query} onChangeText={setQuery} placeholder="Search skins, stickers, decals…" placeholderTextColor={colors.muted} style={styles.searchInput} accessibilityLabel="Search services" />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search"><Ionicons name="close-circle" size={18} color={colors.muted} /></Pressable>
            ) : null}
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.steps}>
          {STEPS.map(([icon, a, b], i) => (
            <View key={a} style={styles.step}>
              <View style={styles.stepIcon}><Ionicons name={icon} size={18} color={colors.primary} /></View>
              <Text style={styles.stepTitle}>{i + 1}. {a}</Text>
              <Text style={styles.stepSub}>{b}</Text>
            </View>
          ))}
        </View>

        {!query && category === 'All' && skinService ? (
          <>
            <SectionTitle action="See all" onAction={() => openService(skinService)}>Trending laptop designs</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
              {featured.map((d) => (
                <Pressable key={d._id} onPress={() => openService(skinService, d._id)} style={styles.feature} accessibilityRole="button" accessibilityLabel={`Order ${d.name} skin`}>
                  <Swatch design={d} size={128} />
                  <Text style={styles.featureName} numberOfLines={1}>{d.name}</Text>
                  <Text style={styles.featureSub}>Full laptop skin</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        ) : null}

        <SectionTitle>Services</SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {['All', ...(data?.categories || [])].map((c) => (
            <Chip key={c} label={c} icon={c === 'All' ? 'apps-outline' : CAT_ICONS[c]} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      data={services}
      keyExtractor={(s) => s._id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={{ marginBottom: 14 }}
      ListEmptyComponent={<Empty icon="search-outline" title="Nothing found" message="Try another word or category." />}
      renderItem={({ item }) => (
        <Pressable onPress={() => openService(item)} style={({ pressed }) => [styles.tile, pressed && { transform: [{ scale: 0.98 }] }]} accessibilityRole="button" accessibilityLabel={item.name}>
          <View style={styles.tileIcon}><Ionicons name={item.icon} size={24} color={colors.primary} /></View>
          <Text style={styles.tileName} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.tileDesc} numberOfLines={2}>{item.description}</Text>
          <View style={styles.tileFoot}>
            <Text style={styles.tileQuote}>Get quote</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  hero: { paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 12 },
  hello: { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '600' },
  heroTitle: { color: '#FFFFFF', fontSize: 27, fontWeight: '900', letterSpacing: -0.5, marginTop: 4, lineHeight: 33 },
  badgeLogo: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badgeLogoText: { fontSize: 22, fontWeight: '900', color: colors.ink },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: 14, marginTop: 20, ...shadow(2) },
  searchInput: { flex: 1, minHeight: 50, fontSize: 15, color: colors.text },
  body: { paddingHorizontal: 16, gap: 12, marginTop: 18 },
  steps: { flexDirection: 'row', gap: 10 },
  step: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: 12, gap: 4, ...shadow(1) },
  stepIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  stepTitle: { fontSize: 13, fontWeight: '800', color: colors.text },
  stepSub: { fontSize: 11, color: colors.muted },
  feature: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 10, gap: 4, width: 148, ...shadow(1) },
  featureName: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  featureSub: { fontSize: 12, color: colors.muted },
  tile: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, gap: 6, ...shadow(1) },
  tileIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  tileName: { ...type.subtitle, fontSize: 15 },
  tileDesc: { fontSize: 12, color: colors.muted, lineHeight: 17, minHeight: 34 },
  tileFoot: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  tileQuote: { fontSize: 13, fontWeight: '700', color: colors.primary },
});
