import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { catalogApi } from '../api/services';
import useAsync from '../utils/useAsync';
import { Button, Chip, Empty, Loading } from '../components/ui';
import { colors, radius } from '../theme';

export default function ShopScreen({ navigation }) {
  const { data, error, loading, refreshing, refresh } = useAsync(() => catalogApi.get(), []);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const services = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.services || []).filter(
      (s) => (category === 'All' || s.category === category) && (!q || `${s.name} ${s.description}`.toLowerCase().includes(q)),
    );
  }, [data, category, query]);

  if (loading) return <Loading />;
  if (error && !data) {
    return (
      <View style={styles.page}>
        <Empty icon="cloud-offline-outline" title="Can't load the shop" message={error}>
          <Button title="Try again" onPress={refresh} />
        </Empty>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.list}
      data={services}
      keyExtractor={(s) => s._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>Make your laptop yours</Text>
            <Text style={styles.heroText}>Pick a service and a design, send a request, and get a price from the shop.</Text>
          </View>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput value={query} onChangeText={setQuery} placeholder="Search skins, stickers, decals…" placeholderTextColor={colors.muted} style={styles.searchInput} accessibilityLabel="Search services" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {['All', ...(data?.categories || [])].map((c) => (
              <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
            ))}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={<Empty icon="search-outline" title="Nothing found" message="Try another word or category." />}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => navigation.navigate('Service', { service: item, designs: data.designs })}
          style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
          accessibilityLabel={item.name}
        >
          <View style={styles.icon}><Ionicons name={item.icon} size={26} color={colors.primary} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.cat}>{item.category}</Text>
            <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 10, paddingBottom: 32 },
  hero: { backgroundColor: colors.ink, borderRadius: radius.lg, padding: 18, gap: 6 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
  heroText: { color: '#C4B5FD', fontSize: 14 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 12 },
  searchInput: { flex: 1, minHeight: 46, fontSize: 15, color: colors.text },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: colors.border },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  cat: { fontSize: 12, fontWeight: '700', color: colors.primary },
  desc: { fontSize: 13, color: colors.muted },
});
