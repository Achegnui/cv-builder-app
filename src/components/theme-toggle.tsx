import { Pressable, StyleSheet } from 'react-native';
import { Sun, Moon } from 'lucide-react-native';

import { useTranslate } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { useTheme } from '@/theme';

export function ThemeToggle() {
  const { isDark, setThemeMode, colors } = useTheme();
  const t = useTranslate();

  const label = isDark ? 'Light mode' : 'Dark mode';

  return (
    <Pressable
      accessibilityLabel={t(label)}
      accessibilityRole="button"
      onPress={() => void setThemeMode(isDark ? 'light' : 'dark')}
      style={styles.toggleButton}>
      <Icon
        color={colors.ink}
        icon={isDark ? Sun : Moon}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toggleButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
