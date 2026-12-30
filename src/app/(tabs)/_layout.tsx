import { router, usePathname } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';

import { AppTourProvider, BottomNav, type BottomNavTab } from '@/components';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const pathname = usePathname();
  const { colors } = useTheme();
  const selected: BottomNavTab = pathname.endsWith('/cvs')
    ? 'cvs'
    : pathname.endsWith('/vault')
      ? 'vault'
      : pathname.endsWith('/me')
        ? 'me'
        : 'home';

  return (
    <AppTourProvider>
      <Tabs style={{ flex: 1, backgroundColor: colors.pageBackground }}>
        <TabSlot />
        <TabList style={{ display: 'none' }}>
          <TabTrigger name="home" href="/(tabs)/home" />
          <TabTrigger name="cvs" href="/(tabs)/cvs" />
          <TabTrigger name="vault" href="/(tabs)/vault" />
          <TabTrigger name="me" href="/(tabs)/me" />
        </TabList>
        <BottomNav
          selected={selected}
          onSelect={(tab) => {
            switch (tab) {
              case 'home':
                (router as any).dismissTo('/(tabs)/home');
                break;
              case 'cvs':
                (router as any).dismissTo('/(tabs)/cvs');
                break;
              case 'vault':
                (router as any).dismissTo('/(tabs)/vault');
                break;
              case 'me':
                (router as any).dismissTo('/(tabs)/me');
                break;
            }
          }}
        />
      </Tabs>
    </AppTourProvider>
  );
}

