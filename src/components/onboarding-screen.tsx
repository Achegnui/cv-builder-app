import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/theme-toggle';
import { Spacing, useTheme } from '@/theme';

type OnboardingScreenProps = {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

export function OnboardingScreen({ children, contentStyle }: OnboardingScreenProps) {
  const { colors } = useTheme();

  const childArray = React.Children.toArray(children);
  const hasScreenHeader = childArray.some(
    (child: any) =>
      child?.type?.name === 'ScreenHeader' ||
      (child?.props && typeof child?.props === 'object' && 'onBack' in child.props) ||
      (child?.type && String(child.type).includes('ScreenHeader'))
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.pageBackground }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoiding}>
        {!hasScreenHeader ? (
          <View style={styles.topToggleContainer}>
            <ThemeToggle />
          </View>
        ) : null}
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  topToggleContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.extraSmall,
  },
  content: {
    flexGrow: 1,
    gap: Spacing.sectionGap,
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.large,
  },
});

