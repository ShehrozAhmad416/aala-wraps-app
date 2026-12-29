import { Platform } from 'react-native';

// AALA Wraps — matches the logo: deep black with electric blue, plus a warm amber accent.
export const colors = {
  background: '#F4F6FB',
  card: '#FFFFFF',
  text: '#12111A',
  textSoft: '#3F3D4E',
  muted: '#8A879A',
  border: '#E6EAF2',
  line: '#EEF1F7',
  primary: '#1463F3',
  primaryDark: '#0A3DB8',
  primarySoft: '#E7F0FF',
  onPrimary: '#FFFFFF',
  ink: '#05070D',
  inkSoft: '#111827',
  accent: '#F5A524',
  accentSoft: '#FFF4DE',
  success: '#12805C',
  successSoft: '#E3F6EE',
  danger: '#D92D20',
  dangerSoft: '#FDECEA',
  info: '#1D4ED8',
  infoSoft: '#E6EDFF',
};

export const gradients = {
  brand: ['#02040A', '#06173F', '#0D47C9'],
  ink: ['#02040A', '#0B1A3D'],
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };
export const space = { xs: 6, sm: 10, md: 16, lg: 20, xl: 28 };

export const type = {
  display: { fontSize: 28, fontWeight: '800', letterSpacing: -0.6, color: colors.text },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3, color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, color: colors.textSoft, lineHeight: 21 },
  small: { fontSize: 13, color: colors.muted },
  overline: { fontSize: 12, fontWeight: '700', color: colors.muted, letterSpacing: 1.2, textTransform: 'uppercase' },
};

// Soft shadow that looks the same on iOS and Android.
export const shadow = (level = 1) =>
  Platform.select({
    ios: { shadowColor: '#0B1A3D', shadowOpacity: 0.06 * level, shadowRadius: 8 * level, shadowOffset: { width: 0, height: 3 * level } },
    android: { elevation: 2 * level },
    default: { boxShadow: `0 ${3 * level}px ${10 * level}px rgba(11,26,61,${0.07 * level})` },
  });

export const STATUS_COLORS = {
  Requested: { fg: '#B45309', bg: '#FFF4DE' },
  Quoted: { fg: '#1D4ED8', bg: '#E6EDFF' },
  Confirmed: { fg: '#1463F3', bg: '#E7F0FF' },
  'In Progress': { fg: '#C2410C', bg: '#FFEDD5' },
  Ready: { fg: '#0F766E', bg: '#DDF5F2' },
  Completed: { fg: '#12805C', bg: '#E3F6EE' },
  Cancelled: { fg: '#D92D20', bg: '#FDECEA' },
};

export const SHOP = {
  name: 'AALA Wraps',
  tagline: 'Premium laptop skins, stickers & decals',
  phone: '03005136774',
  phoneDisplay: '0300-5136774',
  address: 'Shop No. 46, Lower Basement, Umair Center, 6th Road, Satellite Town, Rawalpindi',
  hours: 'Open daily, 11 AM – 11 PM',
};
