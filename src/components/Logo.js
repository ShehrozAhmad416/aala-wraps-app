import { Image } from 'react-native';

// The AALA Wraps logo (assets/logo.png, transparent background).
export default function Logo({ size = 64, style }) {
  return <Image source={require('../../assets/logo.png')} style={[{ width: size, height: size }, style]} resizeMode="contain" accessibilityLabel="AALA Wraps logo" />;
}
