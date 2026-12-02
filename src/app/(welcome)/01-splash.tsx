import { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { FileText } from 'lucide-react-native';

import { Icon } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/(welcome)/02-welcome');
    }, 1400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.brand}>
        <Icon
          accessibilityLabel="CV Builder document logo"
          icon={FileText}
          color={Colors.cardSurface}
          size={Spacing.iconSize * 3}
          strokeWidth={Spacing.iconStrokeWidth - Spacing.hairline / 2}
        />
        <Text style={styles.title}>CV Builder</Text>
        <Text style={styles.subtitle}>Honest CVs for any country</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sectionGap,
    paddingHorizontal: Spacing.screenPadding,
    backgroundColor: Colors.primary,
  },
  brand: {
    alignItems: 'center',
    gap: Spacing.sectionGap,
  },
  title: {
    color: Colors.cardSurface,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  subtitle: {
    color: Colors.mint,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
});
