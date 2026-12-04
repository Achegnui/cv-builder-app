import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Chip, OnboardingScreen, ScreenHeader } from '@/components';
import { getCvExportSettings, useCvBuilderStore, type CvStyle } from '@/store/cv-builder';
import { Colors, Fonts, Spacing, fontLibrary, useLoadedFont } from '@/theme';

type FontFilter = 'All' | 'ATS-safe' | 'Serif' | 'Sans';

export default function FontsScreen() {
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const cv = useCvBuilderStore((state) => state.cvs.find((item) => item.id === cvId));
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const updateCvStyle = useCvBuilderStore((state) => state.updateCvStyle);

  const [filter, setFilter] = useState<FontFilter>('All');
  const [selectedFontId, setSelectedFontId] = useState(settings.fontId || 'inter');

  const filteredFonts = fontLibrary.filter((font: (typeof fontLibrary)[number]) => {
    if (filter === 'ATS-safe') return font.isAtssafe;
    if (filter === 'Serif') return font.category === 'Serif';
    if (filter === 'Sans') return font.category === 'Sans';
    return true;
  });

  const saveFont = () => {
    const style: Partial<CvStyle> = { fontId: selectedFontId };
    if (cv) {
      updateCvStyle(cv.id, style);
    } else {
      updateExportSettings(style);
    }
    router.back();
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Font" />
      <View style={styles.filterRow}>
        {(['All', 'ATS-safe', 'Serif', 'Sans'] as const).map((item) => (
          <Chip
            key={item}
            label={item}
            onPress={() => setFilter(item)}
            selected={filter === item}
          />
        ))}
      </View>
      <View style={styles.list}>
        {filteredFonts.map((font: (typeof fontLibrary)[number]) => {
          const loadedFamily = useLoadedFont(font.id);
          const isSelected = selectedFontId === font.id;
          const isNotSafe = !font.isAtssafe && font.tag === 'Not ATS-safe';
          return (
            <Pressable
              key={font.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedFontId(font.id)}
              style={[styles.card, isSelected && styles.selectedCard]}>
              <AppText
                style={[styles.fontName, { fontFamily: loadedFamily }]}
                translate={false}>
                {font.displayName}
              </AppText>
              <View
                style={[
                  styles.tag,
                  isNotSafe ? styles.amberTag : styles.greenTag,
                ]}>
                <AppText
                  style={[
                    styles.tagText,
                    isNotSafe ? styles.amberTagText : styles.greenTagText,
                  ]}>
                  {font.tag}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.sp}>
        <Button label="Use this font" onPress={saveFont} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
    paddingBottom: Spacing.extraLarge,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  list: {
    gap: Spacing.medium,
  },
  card: {
    backgroundColor: Colors.cardSurface,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusCard,
    padding: Spacing.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Spacing.touchTarget + 4,
  },
  selectedCard: {
    borderWidth: Spacing.hairline * 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.mint,
  },
  fontName: {
    fontSize: 20,
    color: Colors.ink,
  },
  tag: {
    borderRadius: Spacing.radiusPill,
    paddingHorizontal: Spacing.small,
    paddingVertical: Spacing.extraSmall,
  },
  greenTag: {
    backgroundColor: Colors.mint,
  },
  amberTag: {
    backgroundColor: Colors.warningSurface,
  },
  tagText: {
    fontSize: Fonts.size.small,
    fontFamily: Fonts.family.bodySemibold,
  },
  greenTagText: {
    color: Colors.darkTealText,
  },
  amberTagText: {
    color: Colors.warningText,
  },
  sp: {
    marginTop: Spacing.medium,
  },
});