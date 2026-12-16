import { StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { LoadingState } from './loading-state';
import { ErrorState } from './error-state';
import { Colors, Fonts, Spacing } from '@/theme';

type DataStateProps = {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  children: React.ReactNode;
};

export function DataState({ loading, error, onRetry, children }: DataStateProps) {
  if (loading) {
    return <LoadingState label="Loading data..." />;
  }

  return (
    <View style={styles.container}>
      {error ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <AppText style={styles.errorText}>No connection. Try again.</AppText>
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
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertAccent,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: Spacing.screenPadding,
    padding: Spacing.medium,
  },
  errorText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    flex: 1,
  },
});
