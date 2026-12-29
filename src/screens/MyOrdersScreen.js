import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { orderApi } from '../api/services';
import useAsync from '../utils/useAsync';
import OrderRow from '../components/OrderRow';
import { Button, Empty, Loading } from '../components/ui';
import { colors } from '../theme';

export default function MyOrdersScreen({ navigation }) {
  const { data, error, loading, refreshing, refresh } = useAsync(() => orderApi.my(), [], { reloadOnFocus: true });
  if (loading) return <Loading />;
  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.list}
      data={data || []}
      keyExtractor={(o) => o._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      renderItem={({ item }) => <OrderRow order={item} onPress={() => navigation.navigate('OrderDetail', { id: item._id })} />}
      ListEmptyComponent={
        <View>
          <Empty icon={error ? 'cloud-offline-outline' : 'receipt-outline'} title={error ? "Can't load your orders" : 'No requests yet'} message={error || 'Choose a service in the Shop tab to get a quote.'}>
            {error ? <Button title="Try again" onPress={refresh} /> : <Button title="Go to shop" onPress={() => navigation.getParent()?.navigate('ShopTab')} />}
          </Empty>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 10, paddingBottom: 32, flexGrow: 1 },
});
