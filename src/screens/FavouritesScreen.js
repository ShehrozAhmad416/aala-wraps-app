import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { catalogApi } from '../api/services';
import useAsync from '../utils/useAsync';
import DesignCard from '../components/DesignSwatch';
import { Button, Empty, Loading } from '../components/ui';
import { colors } from '../theme';

// Saved designs (kept on the server, so they're there on any phone). Tap one to order it.
export default function FavouritesScreen({ navigation }) {
  const favs = useAsync(() => catalogApi.favorites(), [], { reloadOnFocus: true });
  const catalog = useAsync(() => catalogApi.get(), []);

  const remove = async (id) => {
    await catalogApi.toggleFavorite(id);
    favs.setData((list) => list.filter((d) => d._id !== id));
  };

  const orderDesign = (design) => {
    const service = catalog.data?.services.find((s) => s.category === design.category && s.needsDesign) || catalog.data?.services.find((s) => s.needsDesign);
    if (!service) return;
    navigation.getParent()?.navigate('ShopTab', { screen: 'Service', params: { service, designs: catalog.data.designs, designId: design._id }, initial: false });
  };

  if (favs.loading) return <Loading />;
  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.list}
      columnWrapperStyle={{ gap: 12 }}
      numColumns={2}
      data={favs.data || []}
      keyExtractor={(d) => d._id}
      refreshControl={<RefreshControl refreshing={favs.refreshing} onRefresh={favs.refresh} tintColor={colors.primary} />}
      renderItem={({ item }) => (
        <View style={{ flex: 1 }}>
          <DesignCard design={item} favorite size={140} onPress={() => orderDesign(item)} onToggleFavorite={() => remove(item._id)} />
        </View>
      )}
      ListEmptyComponent={
        <Empty icon={favs.error ? 'cloud-offline-outline' : 'heart-outline'} title={favs.error ? "Can't load favourites" : 'No favourites yet'} message={favs.error || 'Tap the heart on any design to save it here.'}>
          {favs.error ? <Button title="Try again" onPress={favs.refresh} /> : null}
        </Empty>
      }
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, gap: 12, paddingBottom: 32, flexGrow: 1 },
});
