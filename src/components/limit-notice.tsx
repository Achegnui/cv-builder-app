import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { Card } from './card';
import { Fonts, Spacing, useTheme } from '@/theme';

type LimitNoticeProps = {
  message: string;
};

export function LimitNotice({ message }: LimitNoticeProps) {
  const { colors } = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: colors.alertSurface, borderColor: colors.alertAccent }]}>
      <View style={styles.copy}>
        <AppText style={[styles.message, { color: colors.alertText }]}>{message}</AppText>
      </View>
      <Button label="Upgrade" onPress={() => router.push('/(account)/33-pricing')} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.sectionGap,
  },
  copy: {
    gap: Spacing.extraSmall,
  },
  message: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
