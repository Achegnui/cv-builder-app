import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Archive, FileText, House, UserRound } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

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
  return (
    <View accessibilityLabel="Main navigation" style={styles.navigation}>
      {tabs.map((tab) => {
        const isSelected = tab.id === selected;

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(tab.id)}
            style={styles.tab}>
            <Icon
              icon={tab.icon}
              color={isSelected ? Colors.primary : Colors.mutedText}
              size={Spacing.iconSize}
            />
            <Text style={[styles.label, isSelected ? styles.selectedLabel : styles.unselectedLabel]}>
              {tab.label}
            </Text>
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
