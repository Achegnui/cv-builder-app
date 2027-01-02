import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import { Pressable, StyleSheet, View } from "react-native";
import { Archive, FileText, House, UserRound } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  AppTourProvider,
  AppText,
  Icon,
  useAppTourTarget,
  useTranslate,
} from "@/components";
import { Fonts, Spacing, useTheme } from "@/theme";

type BottomNavTab = "home" | "cvs" | "vault" | "me";

const tabs: {
  id: BottomNavTab;
  label: string;
  icon: LucideIcon;
  href: string;
}[] = [
  { id: "home", label: "Home", icon: House, href: "/(tabs)/home" },
  { id: "cvs", label: "CVs", icon: FileText, href: "/(tabs)/cvs" },
  { id: "vault", label: "Vault", icon: Archive, href: "/(tabs)/vault" },
  { id: "me", label: "Me", icon: UserRound, href: "/(tabs)/me" },
];

function TabButton({
  label,
  icon,
  isFocused,
  style: _triggerStyle,
  ...props
}: {
  label: string;
  icon: LucideIcon;
  isFocused?: boolean;
  [key: string]: any;
}) {
  const { colors } = useTheme();
  const t = useTranslate();
  const color = isFocused ? colors.tealText : colors.mutedText;

  return (
    <Pressable
      {...props}
      accessibilityLabel={t(label)}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={styles.tab}
    >
      <View style={styles.tabContent}>
        <Icon icon={icon} color={color} size={Spacing.iconSize} />
        <AppText style={[styles.label, { color }]}>{label}</AppText>
      </View>
    </Pressable>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const t = useTranslate();
  const insets = useSafeAreaInsets();
  const cvsTabRef = useAppTourTarget(1);
  const vaultTabRef = useAppTourTarget(2);
  const meTabRef = useAppTourTarget(3);

  const tabRefs: Partial<Record<BottomNavTab, typeof cvsTabRef>> = {
    cvs: cvsTabRef,
    vault: vaultTabRef,
    me: meTabRef,
  };

  return (
    <AppTourProvider>
      <Tabs style={{ flex: 1, backgroundColor: colors.pageBackground }}>
        <TabSlot />
        <TabList
          {...({ tabBarLabelPosition: "below-icon" } as any)}
          accessibilityLabel={t("Main navigation")}
          accessibilityRole="tablist"
          style={[
            styles.navigation,
            {
              backgroundColor: colors.cardSurface,
              borderTopColor: colors.cardBorder,
              paddingBottom: insets.bottom,
              minHeight: Spacing.bottomNavHeight + insets.bottom,
            },
          ]}
        >
          {tabs.map((tab) => {
            const isTourTab = tab.id !== "home";
            return (
              <TabTrigger
                key={tab.id}
                asChild
                name={tab.id}
                href={tab.href as any}
              >
                <TabButton
                  ref={isTourTab ? tabRefs[tab.id] : undefined}
                  label={tab.label}
                  icon={tab.icon}
                />
              </TabTrigger>
            );
          })}
        </TabList>
      </Tabs>
    </AppTourProvider>
  );
}

const styles = StyleSheet.create({
  navigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: Spacing.hairline,
  },
  tab: {
    flex: 1,
    minHeight: Spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: Spacing.extraSmall,
  },
  tabContent: {
    flexDirection: "column",
    alignItems: "center",
    gap: Spacing.extraSmall,
  },
  label: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
});
