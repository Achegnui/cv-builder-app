import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { LoadingState } from './loading-state';
import { ErrorState } from './error-state';
import { Fonts, Spacing, useTheme } from '@/theme';

type DataStateProps = {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  children: React.ReactNode;
};

export function DataState({ loading, error, onRetry, children }: DataStateProps) {
  const { colors } = useTheme();

  if (loading) {
    return <LoadingState label="Loading data..." />;
  }

  return (
    <View style={styles.container}>
      {error ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.alertSurface, borderColor: colors.alertAccent }]} accessibilityRole="alert">
          <AppText style={[styles.errorText, { color: colors.alertText }]}>No connection. Try again.</AppText>
          <Button label="Try again" onPress={onRetry} variant="ghost" />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorBanner: {
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: Spacing.screenPadding,
    padding: Spacing.medium,
  },
  errorText: {
    fontFamily: Fonts.family.body,
    flex: 1,
  },
});
