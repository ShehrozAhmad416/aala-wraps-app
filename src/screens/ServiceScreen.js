import { useMemo, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { catalogApi, orderApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import useAsync from '../utils/useAsync';
import { SafeAreaView } from 'react-native-safe-area-context';
import DesignCard from '../components/DesignSwatch';
import LaptopPreview from '../components/LaptopPreview';
import { Banner, Button, Card, Chip, Field, SectionTitle } from '../components/ui';
import { colors, radius, shadow, type } from '../theme';
import { PHONE_REGEX } from '../utils/format';

const FINISHES = ['Matte', 'Gloss', 'Carbon Fibre', 'Brushed Metal', 'Transparent'];
const MAX_PHOTO_BYTES = 400 * 1024;

export default function ServiceScreen({ route, navigation }) {
  const { service, designs: allDesigns } = route.params;
  const { user } = useAuth();
  const favs = useAsync(() => catalogApi.favorites(), [], { reloadOnFocus: true });
  const favIds = useMemo(() => new Set((favs.data || []).map((d) => d._id)), [favs.data]);

  // Designs of this category first, then the rest
  const designs = useMemo(() => {
    const same = allDesigns.filter((d) => d.category === service.category);
    return same.length ? same : allDesigns.filter((d) => d.category === 'Laptop Skins');
  }, [allDesigns, service.category]);

  const [designId, setDesignId] = useState(route.params.designId || null);
  const [deviceModel, setDeviceModel] = useState('');
  const [finish, setFinish] = useState('Matte');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState(null); // { uri, dataUrl }
  const [fulfilment, setFulfilment] = useState('Pickup');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [sending, setSending] = useState(false);

  const toggleFav = async (id) => {
    try {
      const r = await catalogApi.toggleFavorite(id);
      favs.setData((list) => (r.favorite ? [...(list || []), designs.find((d) => d._id === id)] : (list || []).filter((d) => d._id !== id)));
    } catch (e) {
      setServerError(e.message);
    }
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setServerError('Allow photo access to attach a picture.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.25, base64: true });
    if (res.canceled) return;
    const asset = res.assets[0];
    const base64 = (asset.base64 || '').replace(/\s/g, ''); // some Android phones add line breaks
    if (!base64 || base64.length * 0.75 > MAX_PHOTO_BYTES) {
      setServerError('That photo is too large. Crop it or pick a smaller one (max 400 KB).');
      return;
    }
    const type = asset.mimeType === 'image/png' ? 'png' : 'jpeg';
    setPhoto({ uri: asset.uri, dataUrl: `data:image/${type};base64,${base64}` });
    setServerError(null);
  };

  const validate = () => {
    const e = {};
    if (service.needsDevice && !deviceModel.trim()) e.deviceModel = 'Enter the exact model, e.g. Dell Latitude 5490';
    if (fulfilment === 'Delivery' && !city.trim()) e.city = 'Enter your city';
    if (fulfilment === 'Delivery' && !address.trim()) e.address = 'Enter the delivery address';
    if (!PHONE_REGEX.test(phone.trim())) e.phone = 'Use 03XX-XXXXXXX';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setSending(true);
    try {
      const order = await orderApi.create({
        serviceId: service._id,
        designId: service.needsDesign ? designId : null,
        deviceModel: deviceModel.trim(),
        finish: service.needsDesign ? finish : null,
        quantity,
        notes: notes.trim(),
        referenceImage: photo?.dataUrl,
        fulfilment,
        city: city.trim(),
        address: address.trim(),
        contactPhone: phone.trim(),
      });
      navigation.popToTop();
      navigation.getParent()?.navigate('OrdersTab', { screen: 'OrderDetail', params: { id: order._id, justSent: true }, initial: false });
    } catch (e) {
      setServerError(e.message);
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: 14 }}>
          <View style={styles.head}>
            <View style={styles.icon}><Ionicons name={service.icon} size={26} color={colors.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={type.title}>{service.name}</Text>
              <Text style={styles.cat}>{service.category}</Text>
            </View>
          </View>
          <Text style={type.body}>{service.description}</Text>
          {service.category === 'Laptop Skins' && service.needsDesign ? (
            <View style={styles.previewWrap}>
              <LaptopPreview design={designs.find((d) => d._id === designId)} finish={finish} width={220} />
            </View>
          ) : null}
          <Banner tone="warn" icon="pricetag-outline">Price depends on your model and size. The shop sends a quote — you decide.</Banner>
        </Card>

        {service.needsDesign ? (
          <>
            <SectionTitle>1 · Choose a design</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {designs.map((d) => (
                <DesignCard
                  key={d._id}
                  design={d}
                  selected={designId === d._id}
                  favorite={favIds.has(d._id)}
                  onPress={() => setDesignId(designId === d._id ? null : d._id)}
                  onToggleFavorite={() => toggleFav(d._id)}
                />
              ))}
            </ScrollView>
            <SectionTitle>Finish</SectionTitle>
            <View style={styles.wrap}>
              {FINISHES.map((f) => <Chip key={f} label={f} selected={finish === f} onPress={() => setFinish(f)} />)}
            </View>
          </>
        ) : null}

        <SectionTitle>{service.needsDesign ? '2 · Your details' : 'Your details'}</SectionTitle>
        <Card style={{ gap: 14 }}>
          {service.needsDevice ? (
            <Field label="Device model" icon="laptop-outline" placeholder="e.g. HP EliteBook 840 G5" value={deviceModel} onChangeText={setDeviceModel} error={errors.deviceModel} />
          ) : null}
          <View style={styles.qtyRow}>
            <Text style={styles.label}>Quantity</Text>
            <View style={styles.stepper}>
              <Pressable onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.stepBtn} accessibilityLabel="Decrease quantity"><Ionicons name="remove" size={20} color={colors.text} /></Pressable>
              <Text style={styles.qty} accessibilityLabel={`Quantity ${quantity}`}>{quantity}</Text>
              <Pressable onPress={() => setQuantity((q) => Math.min(500, q + 1))} style={styles.stepBtn} accessibilityLabel="Increase quantity"><Ionicons name="add" size={20} color={colors.text} /></Pressable>
            </View>
          </View>
          <Field label="Notes for the shop" placeholder="Size, colours, text, logo cut-out…" value={notes} onChangeText={setNotes} multiline maxLength={500} />
          <View style={{ gap: 8 }}>
            <Text style={styles.label}>Photo (optional)</Text>
            {photo ? (
              <View style={styles.photoRow}>
                <Image source={{ uri: photo.uri }} style={styles.photo} />
                <Button title="Remove" variant="secondary" onPress={() => setPhoto(null)} style={{ flex: 1 }} />
              </View>
            ) : (
              <Button title="Attach a photo of your device or design" icon="image-outline" variant="secondary" onPress={pickPhoto} />
            )}
          </View>
        </Card>

        <SectionTitle>{service.needsDesign ? '3 · Pickup or delivery' : 'Pickup or delivery'}</SectionTitle>
        <Card style={{ gap: 14 }}>
          <View style={styles.wrap}>
            <Chip label="Pickup from shop" icon="storefront-outline" selected={fulfilment === 'Pickup'} onPress={() => setFulfilment('Pickup')} />
            <Chip label="Delivery · COD" icon="bicycle-outline" selected={fulfilment === 'Delivery'} onPress={() => setFulfilment('Delivery')} />
          </View>
          {fulfilment === 'Delivery' ? (
            <>
              <Field label="City" value={city} onChangeText={setCity} error={errors.city} />
              <Field label="Address" value={address} onChangeText={setAddress} error={errors.address} multiline />
            </>
          ) : (
            <Text style={styles.desc}>Pick up from Umair Center, Satellite Town, Rawalpindi.</Text>
          )}
          <Field label="Contact number" icon="call-outline" placeholder="03XX-XXXXXXX" value={phone} onChangeText={setPhone} error={errors.phone} keyboardType="phone-pad" />
        </Card>

        {serverError ? <Banner tone="danger">{serverError}</Banner> : null}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footLabel}>{quantity} × {service.name}</Text>
          <Text style={styles.footSub}>Free quote · no payment now</Text>
        </View>
        <Button title="Request quote" icon="send" onPress={submit} loading={sending} style={{ paddingHorizontal: 22 }} />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 24 },
  previewWrap: { backgroundColor: colors.line, borderRadius: radius.lg, paddingVertical: 22, alignItems: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, ...shadow(2) },
  footLabel: { fontSize: 14, fontWeight: '800', color: colors.text },
  footSub: { fontSize: 12, color: colors.muted },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '900', color: colors.text },
  cat: { fontSize: 13, fontWeight: '700', color: colors.primary },
  desc: { fontSize: 14, color: colors.muted },
  priceNote: { fontSize: 13, color: '#92400E', backgroundColor: colors.accentSoft, padding: 10, borderRadius: radius.md },
  section: { fontSize: 12, fontWeight: '800', color: colors.muted, letterSpacing: 1, marginTop: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  qty: { fontSize: 18, fontWeight: '800', minWidth: 32, textAlign: 'center', color: colors.text },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  photo: { width: 72, height: 72, borderRadius: radius.md },
  serverError: { color: colors.danger, backgroundColor: colors.dangerSoft, padding: 10, borderRadius: 10, fontSize: 14 },
});
