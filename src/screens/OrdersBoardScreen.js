import { useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { orderApi } from '../api/services';
import useAsync from '../utils/useAsync';
import OrderRow from '../components/OrderRow';
import { Button, Chip, Empty, Loading } from '../components/ui';
import { colors } from '../theme';

const FILTERS = ['Requested', 'Quoted', 'Confirmed', 'In Progress', 'Ready', 'Completed', 'Cancelled', 'All'];

// Staff / owner: every request in one place, newest first. "Requested" = needs a quote.
export default function OrdersBoardScreen({ navigation }) {
  const [filter, setFilter] = useState('Requested');
  const { data, error, loading, refreshing, refresh } = useAsync(() => orderApi.all(filter === 'All' ? null : filter), [filter], { reloadOnFocus: true });

  return (
    <View style={styles.page}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
        {FILTERS.map((f) => <Chip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />)}
      </ScrollView>
      {loading ? (
        <Loading />
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={data || []}
          keyExtractor={(o) => o._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
          renderItem={({ item }) => <OrderRow order={item} showCustomer onPress={() => navigation.navigate('OrderDetail', { id: item._id })} />}
          ListEmptyComponent={
            <Empty icon={error ? 'cloud-offline-outline' : 'checkmark-done-outline'} title={error ? "Can't load orders" : `No ${filter === 'All' ? '' : filter.toLowerCase()} orders`} message={error || 'Pull down to refresh.'}>
              {error ? <Button title="Try again" onPress={refresh} /> : null}
            </Empty>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  filters: { flexGrow: 0, paddingVertical: 12 },
  list: { padding: 16, paddingTop: 4, gap: 10, paddingBottom: 32, flexGrow: 1 },
});
