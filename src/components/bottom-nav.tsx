import { Pressable, StyleSheet, View } from 'react-native';
import { Archive, FileText, House, UserRound } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { useAppTourTarget } from '@/components/app-tour';
import { Icon } from '@/components/icon';
import { Colors, Fonts, Spacing } from '@/theme';

export type BottomNavTab = 'home' | 'cvs' | 'vault' | 'me';

type BottomNavProps = {
  selected: BottomNavTab;
  onSelect: (tab: BottomNavTab) => void;
};

const tabs: { id: BottomNavTab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'cvs', label: 'CVs', icon: FileText },
  { id: 'vault', label: 'Vault', icon: Archive },
  { id: 'me', label: 'Me', icon: UserRound },
];

export function BottomNav({ selected, onSelect }: BottomNavProps) {
  const t = useTranslate();
  const cvsTabRef = useAppTourTarget(1);
  const vaultTabRef = useAppTourTarget(2);
  const meTabRef = useAppTourTarget(3);

  const tabRefs: Partial<Record<BottomNavTab, typeof cvsTabRef>> = {
    cvs: cvsTabRef,
    vault: vaultTabRef,
    me: meTabRef,
  };

  return (
    <View accessibilityLabel={t('Main navigation')} accessibilityRole="tablist" style={styles.navigation}>
      {tabs.map((tab) => {
        const isSelected = tab.id === selected;

        return (
          <Pressable
            key={tab.id}
            ref={tabRefs[tab.id]}
            accessibilityLabel={t(tab.label)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(tab.id)}
            style={styles.tab}>
            <Icon
              icon={tab.icon}
              color={isSelected ? Colors.primary : Colors.mutedText}
              size={Spacing.iconSize}
            />
            <AppText style={[styles.label, isSelected ? styles.selectedLabel : styles.unselectedLabel]}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    minHeight: Spacing.bottomNavHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: Spacing.hairline,
    borderTopColor: Colors.cardBorder,
    backgroundColor: Colors.cardSurface,
  },
  tab: {
    flex: 1,
    minHeight: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.extraSmall,
  },
  label: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  selectedLabel: {
    color: Colors.primary,
  },
  unselectedLabel: {
    color: Colors.mutedText,
  },
});
