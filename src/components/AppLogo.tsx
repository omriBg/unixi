import { Image, StyleSheet, View } from 'react-native';

const logoSource = require('../../assets/logo.png');

type Props = {
  size?: number;
};

export function AppLogo({ size = 52 }: Props) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={logoSource}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityRole="image"
        accessibilityLabel="Unixi"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
  },
});
