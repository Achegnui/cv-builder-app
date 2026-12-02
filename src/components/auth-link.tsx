import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type AuthLinkProps = {
  href: Href;
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function AuthLink({ href, label, style }: AuthLinkProps) {
  const t = useTranslate();

  return (
    <Link asChild href={href}>
      <Pressable
        accessibilityLabel={t(label)}
        accessibilityRole="link"
        style={StyleSheet.flatten([styles.target, style])}>
        <AppText style={styles.label}>{label}</AppText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  target: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: Spacing.extraSmall,
  },
  label: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
});
