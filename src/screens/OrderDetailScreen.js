import { useEffect, useState } from 'react';
import { Alert, AppState, Image, Linking, Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { orderApi, paymentApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import useAsync from '../utils/useAsync';
import StatusSteps from '../components/StatusSteps';
import { Ionicons } from '@expo/vector-icons';
import { Banner, Button, Card, Empty, Field, Loading, Row, StatusBadge } from '../components/ui';
import { colors, radius, SHOP, type } from '../theme';
import { dateTime, rs, shortId } from '../utils/format';

// The shop's next step for each status (staff/owner).
const NEXT_STEP = { Confirmed: 'In Progress', 'In Progress': 'Ready', Ready: 'Completed' };
const NEXT_LABEL = { 'In Progress': 'Start work', Ready: 'Mark as ready', Completed: 'Handed over & paid' };

function confirm(title, message, onYes) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [{ text: 'No', style: 'cancel' }, { text: 'Yes', style: 'destructive', onPress: onYes }]);
}

export default function OrderDetailScreen({ route }) {
  const { id, justSent } = route.params;
  const { isShop } = useAuth();
  const { data: order, setData, error, loading, refreshing, refresh } = useAsync(() => orderApi.get(id), [id], { reloadOnFocus: true });
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [quote, setQuote] = useState({ price: '', deliveryFee: '', readyInDays: '', note: '' });
  // Online prepaid payment (Braintree sandbox). Shown unless the server says it is switched off;
  // a slow (sleeping) server no longer hides the button.
  const [onlinePay, setOnlinePay] = useState(true);

  useEffect(() => {
    if (isShop) return undefined;
    paymentApi.status().then((s) => setOnlinePay(s?.ready !== false)).catch(() => {});
    // Coming back from the payment page in the browser → reload the order.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isShop]);

  const payOnline = async (acceptFirst = false) => {
    setBusy(acceptFirst ? 'acceptPay' : 'pay');
    setActionError(null);
    try {
      if (acceptFirst) {
        const updated = await orderApi.respond(order._id, true);
        setData((o) => ({ ...o, ...updated, user: o.user }));
      }
      const { checkoutUrl } = await paymentApi.start(order._id);
      await Linking.openURL(checkoutUrl);
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const act = async (key, fn) => {
    setBusy(key);
    setActionError(null);
    try {
      const updated = await fn();
      setData((o) => ({ ...o, ...updated, user: o.user }));
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <Loading />;
  if (!order) {
    return (
      <View style={styles.page}>
        <Empty icon="cloud-offline-outline" title="Can't show this order" message={error}>
          <Button title="Try again" onPress={refresh} />
        </Empty>
      </View>
    );
  }

  const q = order.quote || {};
  const sendQuote = () => {
    const price = Number(quote.price);
    if (!price || price <= 0) return setActionError('Enter a price more than 0');
    return act('quote', () =>
      orderApi.quote(order._id, {
        price,
        deliveryFee: order.fulfilment === 'Delivery' ? Number(quote.deliveryFee || 0) : 0,
        readyInDays: quote.readyInDays === '' ? undefined : Number(quote.readyInDays),
        note: quote.note,
      }),
    );
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}>
      {justSent && order.status === 'Requested' ? (
        <Banner tone="success">Request sent! The shop will reply with a price here.</Banner>
      ) : null}

      <Card>
        <View style={styles.rowTop}>
          <Text style={styles.id}>{shortId(order._id)}</Text>
          <StatusBadge status={order.status} />
        </View>
        <Text style={styles.title}>{order.quantity} × {order.serviceName}</Text>
        <StatusSteps status={order.status} />
        {order.status === 'Cancelled' ? <Banner tone="danger">Cancelled: {order.cancelReason}</Banner> : null}
      </Card>

      <Card>
        <Text style={styles.h}>Details</Text>
        {order.designName ? <Row label="Design" value={order.designName} /> : null}
        {order.finish ? <Row label="Finish" value={order.finish} /> : null}
        {order.deviceModel ? <Row label="Device" value={order.deviceModel} /> : null}
        <Row label="Quantity" value={String(order.quantity)} />
        <Row label="Pickup / delivery" value={order.fulfilment === 'Delivery' ? `Delivery to ${order.city}` : 'Pickup from shop'} />
        {order.fulfilment === 'Delivery' ? <Row label="Address" value={order.address} /> : null}
        <Row label="Contact" value={order.contactPhone} />
        <Row label="Requested" value={dateTime(order.createdAt)} />
        {isShop && order.user ? <Row label="Customer" value={`${order.user.name} (${order.user.email})`} /> : null}
        {order.notes ? <Text style={styles.notes}>“{order.notes}”</Text> : null}
        {order.referenceImage ? <Image source={{ uri: order.referenceImage }} style={styles.photo} resizeMode="cover" accessibilityLabel="Customer's photo" /> : null}
      </Card>

      {q.price ? (
        <Card style={styles.quoteCard}>
          <View style={styles.quoteHead}>
            <Ionicons name="pricetag" size={18} color={colors.primary} />
            <Text style={styles.h}>Quote from {SHOP.name}</Text>
          </View>
          <Row label="Work" value={rs(q.price)} />
          {order.fulfilment === 'Delivery' ? <Row label="Delivery" value={rs(q.deliveryFee)} /> : null}
          <Row label="Total" value={rs(order.total)} bold color={colors.primary} />
          {q.readyInDays !== null && q.readyInDays !== undefined ? <Row label="Ready in" value={`${q.readyInDays} day(s)`} /> : null}
          {q.note ? <Text style={styles.notes}>Shop: “{q.note}”</Text> : null}
          <Row
            label="Payment"
            value={
              order.paymentStatus === 'Paid'
                ? order.paymentMethod === 'Braintree'
                  ? 'Prepaid online (test)'
                  : 'Paid'
                : order.fulfilment === 'Delivery'
                  ? 'Cash on delivery'
                  : 'Cash at pickup'
            }
          />
          {order.paymentStatus === 'Paid' && order.payment?.txnRefNo ? <Row label="Transaction" value={order.payment.txnRefNo} /> : null}
        </Card>
      ) : null}

      {actionError ? <Banner tone="danger">{actionError}</Banner> : null}

      {/* ---------- Customer actions ---------- */}
      {!isShop && order.status === 'Quoted' ? (
        <Card>
          <Text style={styles.h}>Do you accept this price?</Text>
          {onlinePay ? (
            <Button title={`Accept & prepay ${rs(order.total)} online`} icon="card" loading={busy === 'acceptPay'} onPress={() => payOnline(true)} />
          ) : null}
          <Button
            title={`Accept · pay ${order.fulfilment === 'Delivery' ? 'cash on delivery' : 'cash at pickup'}`}
            variant="success"
            loading={busy === 'accept'}
            onPress={() => act('accept', () => orderApi.respond(order._id, true))}
          />
          <Button title="Decline" variant="danger" loading={busy === 'decline'} onPress={() => confirm('Decline quote?', 'The request will be cancelled.', () => act('decline', () => orderApi.respond(order._id, false, 'Customer declined the quote')))} />
        </Card>
      ) : null}
      {!isShop && order.status === 'Requested' ? (
        <Button title="Cancel request" variant="danger" loading={busy === 'cancel'} onPress={() => confirm('Cancel this request?', 'You can send a new one any time.', () => act('cancel', () => orderApi.cancel(order._id)))} />
      ) : null}
      {!isShop && onlinePay && order.paymentStatus !== 'Paid' && ['Confirmed', 'In Progress', 'Ready'].includes(order.status) ? (
        <Card>
          <Text style={styles.h}>Prepay online</Text>
          <Text style={styles.notes}>Pay now by card on a secure page in your browser. Sandbox mode: use a test card, no real money is taken. You can still pay cash instead.</Text>
          <Button title={`Prepay ${rs(order.total)} online`} icon="card" loading={busy === 'pay'} onPress={() => payOnline(false)} />
        </Card>
      ) : null}
      {!isShop && ['Confirmed', 'In Progress', 'Ready'].includes(order.status) ? (
        <Button title={`Call the shop (${SHOP.phoneDisplay})`} icon="call" variant="secondary" onPress={() => Linking.openURL(`tel:${SHOP.phone}`)} />
      ) : null}

      {/* ---------- Shop actions ---------- */}
      {isShop && ['Requested', 'Quoted'].includes(order.status) ? (
        <Card style={{ gap: 12 }}>
          <Text style={styles.h}>{order.status === 'Quoted' ? 'Change the quote' : 'Send a quote'}</Text>
          <Field label="Price for the work (Rs)" keyboardType="number-pad" value={quote.price} onChangeText={(v) => setQuote((s) => ({ ...s, price: v.replace(/[^\d]/g, '') }))} />
          {order.fulfilment === 'Delivery' ? (
            <Field label="Delivery fee (Rs)" keyboardType="number-pad" value={quote.deliveryFee} onChangeText={(v) => setQuote((s) => ({ ...s, deliveryFee: v.replace(/[^\d]/g, '') }))} />
          ) : null}
          <Field label="Ready in (days)" keyboardType="number-pad" value={quote.readyInDays} onChangeText={(v) => setQuote((s) => ({ ...s, readyInDays: v.replace(/[^\d]/g, '') }))} />
          <Field label="Note to customer" value={quote.note} onChangeText={(v) => setQuote((s) => ({ ...s, note: v }))} maxLength={300} />
          <Button title="Send quote" icon="pricetag" loading={busy === 'quote'} onPress={sendQuote} />
        </Card>
      ) : null}
      {isShop && NEXT_STEP[order.status] ? (
        <Button title={NEXT_LABEL[NEXT_STEP[order.status]]} variant="success" loading={busy === 'next'} onPress={() => act('next', () => orderApi.setStatus(order._id, NEXT_STEP[order.status]))} />
      ) : null}
      {isShop && ['Requested', 'Quoted', 'Confirmed'].includes(order.status) ? (
        <Button title="Cancel order" variant="danger" loading={busy === 'scancel'} onPress={() => confirm('Cancel this order?', 'The customer will see it as cancelled.', () => act('scancel', () => orderApi.setStatus(order._id, 'Cancelled')))} />
      ) : null}
      {isShop ? <Button title={`WhatsApp customer`} icon="logo-whatsapp" variant="secondary" onPress={() => Linking.openURL(`https://wa.me/92${order.contactPhone.replace(/[^\d]/g, '').slice(1)}`)} /> : null}

      <Card>
        <Text style={styles.h}>Timeline</Text>
        {order.statusHistory.map((h, i) => (
          <View key={`${h.status}-${i}`} style={styles.tl}>
            <View style={styles.tlRail}>
              <View style={[styles.tlDot, i === order.statusHistory.length - 1 && { backgroundColor: colors.primary, borderColor: colors.primarySoft }]} />
              {i < order.statusHistory.length - 1 ? <View style={styles.tlLine} /> : null}
            </View>
            <View style={{ flex: 1, paddingBottom: 14 }}>
              <Text style={styles.tlTitle}>{h.status}</Text>
              <Text style={styles.tlTime}>{dateTime(h.at)}</Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  banner: { backgroundColor: colors.successSoft, padding: 12, borderRadius: radius.md },
  bannerText: { color: colors.success, fontWeight: '700' },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  id: { fontSize: 13, fontWeight: '800', color: colors.muted },
  title: { ...type.title },
  quoteCard: { borderWidth: 1.5, borderColor: colors.primarySoft },
  quoteHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tl: { flexDirection: 'row', gap: 12 },
  tlRail: { alignItems: 'center', width: 16 },
  tlDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.border, borderWidth: 3, borderColor: colors.line, marginTop: 2 },
  tlLine: { flex: 1, width: 2, backgroundColor: colors.line, marginTop: 2 },
  tlTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  tlTime: { fontSize: 12, color: colors.muted },
  cancel: { color: colors.danger, fontWeight: '600' },
  h: { fontSize: 16, fontWeight: '800', color: colors.text },
  notes: { fontSize: 14, fontStyle: 'italic', color: colors.muted },
  photo: { width: '100%', height: 200, borderRadius: radius.md },
  error: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 10, borderRadius: 10, fontSize: 14 },
});
