import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/ui';
import { colors } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import ShopScreen from '../screens/ShopScreen';
import ServiceScreen from '../screens/ServiceScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import FavouritesScreen from '../screens/FavouritesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import OrdersBoardScreen from '../screens/OrdersBoardScreen';
import StockScreen from '../screens/StockScreen';
import ReportsScreen from '../screens/ReportsScreen';
import StaffScreen from '../screens/StaffScreen';

const Root = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const S = createNativeStackNavigator();

const stackOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '800', fontSize: 18 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colors.background },
};

// One small stack per tab, so each tab keeps its own back history.
const stack = (screens) =>
  function TabStack() {
    return (
      <S.Navigator screenOptions={stackOptions}>
        {screens.map(([name, component, title]) => <S.Screen key={name} name={name} component={component} options={{ title }} />)}
      </S.Navigator>
    );
  };

function ShopStack() {
  return (
    <S.Navigator screenOptions={stackOptions}>
      <S.Screen name="Shop" component={ShopScreen} options={{ headerShown: false }} />
      <S.Screen name="Service" component={ServiceScreen} options={{ title: 'Request a quote' }} />
    </S.Navigator>
  );
}
const OrdersStack = stack([['MyOrders', MyOrdersScreen, 'My orders'], ['OrderDetail', OrderDetailScreen, 'Order']]);
const FavStack = stack([['Favourites', FavouritesScreen, 'Favourites']]);
const ProfileStack = stack([['Profile', ProfileScreen, 'Profile'], ['Staff', StaffScreen, 'Staff logins']]);
const BoardStack = stack([['Board', OrdersBoardScreen, 'Orders'], ['OrderDetail', OrderDetailScreen, 'Order']]);
const StockStack = stack([['Stock', StockScreen, 'Stock']]);
const ReportsStack = stack([['Reports', ReportsScreen, 'Reports']]);

const ICONS = { ShopTab: 'storefront', OrdersTab: 'receipt', FavTab: 'heart', ProfileTab: 'person-circle', BoardTab: 'clipboard', StockTab: 'cube', ReportsTab: 'bar-chart' };

function Tabs() {
  const { isShop, isOwner } = useAuth();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`} size={size} color={color} />,
      })}
    >
      {isShop ? (
        <>
          <Tab.Screen name="BoardTab" component={BoardStack} options={{ title: 'Orders' }} />
          <Tab.Screen name="StockTab" component={StockStack} options={{ title: 'Stock' }} />
          {isOwner ? <Tab.Screen name="ReportsTab" component={ReportsStack} options={{ title: 'Reports' }} /> : null}
        </>
      ) : (
        <>
          <Tab.Screen name="ShopTab" component={ShopStack} options={{ title: 'Shop' }} />
          <Tab.Screen name="OrdersTab" component={OrdersStack} options={{ title: 'My orders' }} />
          <Tab.Screen name="FavTab" component={FavStack} options={{ title: 'Favourites' }} />
        </>
      )}
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, booting } = useAuth();
  if (booting) return <Loading />;
  return (
    <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.primary } }}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {/* Logged-out users only ever see Login; the shop side is never mounted for customers. */}
        {user ? <Root.Screen name="Main" component={Tabs} /> : <Root.Screen name="Login" component={LoginScreen} />}
      </Root.Navigator>
    </NavigationContainer>
  );
}
