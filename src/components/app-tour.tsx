import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { ArrowDown, ArrowUp } from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppText, useTranslate } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/theme';

type TargetRect = { x: number; y: number; width: number; height: number };

const tourSteps = [
  {
    title: 'Your CV health',
    description: 'Check your CV score and tap any issue to fix it.',
  },
  {
    title: 'CVs',
    description: 'Create, edit, and export CVs tailored for each country.',
  },
  {
    title: 'Vault',
    description: 'Save verified facts the AI is allowed to use.',
  },
  {
    title: 'Me',
    description: 'Manage your account, language, and replay this tour.',
  },
];

type AppTourContextType = {
  registerTarget: (
    step: number,
    ref: React.RefObject<React.ElementRef<typeof View> | null>,
  ) => void;
};

const AppTourContext = createContext<AppTourContextType | null>(null);

export function useAppTourTarget(step: number) {
  const context = useContext(AppTourContext);
  const ref = useRef<React.ElementRef<typeof View> | null>(null);
  useEffect(() => {
    context?.registerTarget(step, ref);
  }, [context, step]);
  return ref;
}

export function AppTourProvider({ children }: { children: React.ReactNode }) {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const hasSeenTour = useAuthStore((state) => state.hasSeenTour);
  const setHasSeenTour = useAuthStore((state) => state.setHasSeenTour);
  const t = useTranslate();

  const [currentStep, setCurrentStep] = useState(0);
  const [targetLayout, setTargetLayout] = useState<TargetRect | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [reduceMotion, setReduceMotion] = useState(false);

  const containerRef = useRef<React.ElementRef<typeof View> | null>(null);
  const refsRef = useRef<Record<number, React.RefObject<React.ElementRef<typeof View> | null>>>({});
  const wasActiveRef = useRef(false);

  const registerTarget = useCallback(
    (step: number, ref: React.RefObject<React.ElementRef<typeof View> | null>) => {
      refsRef.current[step] = ref;
    },
    [],
  );

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => subscription.remove();
  }, []);

  const isActive = hasHydrated && isLoggedIn && !hasSeenTour;

  useEffect(() => {
    if (isActive && !wasActiveRef.current) {
      setCurrentStep(0);
    }
    wasActiveRef.current = isActive;
  }, [isActive]);

  const measureTarget = useCallback(() => {
    if (!isActive) return;
    const target = refsRef.current[currentStep]?.current;
    const container = containerRef.current;
    if (!target || !container) {
      setTargetLayout(null);
      return;
    }

    container.measureInWindow((cx, cy) => {
      target.measureInWindow((tx, ty, width, height) => {
        if (width > 0 && height > 0) {
          setTargetLayout({ x: tx - cx, y: ty - cy, width, height });
        }
      });
    });
  }, [currentStep, isActive]);

  useEffect(() => {
    if (!isActive) {
      setTargetLayout(null);
      return;
    }

    const frame = requestAnimationFrame(measureTarget);
    const shortTimer = setTimeout(measureTarget, 120);
    const settleTimer = setTimeout(measureTarget, 320);

    const stepInfo = tourSteps[currentStep];
    if (stepInfo) {
      AccessibilityInfo.announceForAccessibility(
        `${t(`Step ${currentStep + 1} of ${tourSteps.length}`)}: ${t(stepInfo.title)}. ${t(stepInfo.description)}`,
      );
    }

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(shortTimer);
      clearTimeout(settleTimer);
    };
  }, [currentStep, isActive, measureTarget, t]);

  const handleSkip = useCallback(() => {
    setHasSeenTour(true);
    setCurrentStep(0);
  }, [setHasSeenTour]);

  const handleNext = useCallback(() => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setHasSeenTour(true);
      setCurrentStep(0);
    }
  }, [currentStep, setHasSeenTour]);

  useEffect(() => {
    if (!isActive) return;

    const backSub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleSkip();
      return true;
    });

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          handleSkip();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        backSub.remove();
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    return () => backSub.remove();
  }, [isActive, handleSkip]);

  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.65);
  const arrowOffset = useSharedValue(0);

  useEffect(() => {
    if (!isActive || reduceMotion) {
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(arrowOffset);
      ringScale.value = 1;
      ringOpacity.value = 0.5;
      arrowOffset.value = 0;
      return;
    }

    ringScale.value = withRepeat(
      withSequence(withTiming(1.06, { duration: 750 }), withTiming(1, { duration: 750 })),
      -1,
      true,
    );
    ringOpacity.value = withRepeat(
      withSequence(withTiming(0.25, { duration: 750 }), withTiming(0.7, { duration: 750 })),
      -1,
      true,
    );
    arrowOffset.value = withRepeat(
      withSequence(withTiming(1, { duration: 500 }), withTiming(0, { duration: 500 })),
      -1,
      true,
    );

    return () => {
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(arrowOffset);
    };
  }, [isActive, currentStep, reduceMotion, ringScale, ringOpacity, arrowOffset]);

  const animatedRingStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  const arrowUpStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -arrowOffset.value * Spacing.small }],
  }));

  const arrowDownStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: arrowOffset.value * Spacing.small }],
  }));

  const stepData = tourSteps[currentStep];
  const pad = Spacing.extraSmall;
  const spotlight = targetLayout
    ? {
        x: Math.max(0, targetLayout.x - pad),
        y: Math.max(0, targetLayout.y - pad),
        width: targetLayout.width + pad * 2,
        height: targetLayout.height + pad * 2,
      }
    : null;

  const isTargetAbove = spotlight
    ? spotlight.y + spotlight.height / 2 < containerSize.height / 2
    : true;

  const targetCenterX = spotlight ? spotlight.x + spotlight.width / 2 : containerSize.width / 2;
  const minArrowLeft = Spacing.screenPadding + Spacing.large;
  const maxArrowLeft = Math.max(
    minArrowLeft,
    containerSize.width - Spacing.screenPadding - Spacing.large - Spacing.iconSize,
  );
  const arrowLeft = Math.max(minArrowLeft, Math.min(targetCenterX - Spacing.iconSize / 2, maxArrowLeft));

  const r = Math.min(
    Spacing.radiusCard,
    spotlight ? spotlight.width / 2 : Spacing.radiusCard,
    spotlight ? spotlight.height / 2 : Spacing.radiusCard,
  );
  const backdropPath =
    spotlight && containerSize.width > 0 && containerSize.height > 0
      ? `M0 0 H${containerSize.width} V${containerSize.height} H0 Z ` +
        `M${spotlight.x + r} ${spotlight.y} ` +
        `H${spotlight.x + spotlight.width - r} ` +
        `A${r} ${r} 0 0 1 ${spotlight.x + spotlight.width} ${spotlight.y + r} ` +
        `V${spotlight.y + spotlight.height - r} ` +
        `A${r} ${r} 0 0 1 ${spotlight.x + spotlight.width - r} ${spotlight.y + spotlight.height} ` +
        `H${spotlight.x + r} ` +
        `A${r} ${r} 0 0 1 ${spotlight.x} ${spotlight.y + spotlight.height - r} ` +
        `V${spotlight.y + r} ` +
        `A${r} ${r} 0 0 1 ${spotlight.x + r} ${spotlight.y} Z`
      : null;

  const tooltipPositionStyle = spotlight
    ? isTargetAbove
      ? { top: spotlight.y + spotlight.height + Spacing.extraLarge + Spacing.small }
      : { bottom: Math.max(Spacing.screenPadding, containerSize.height - spotlight.y + Spacing.extraLarge + Spacing.small) }
    : { bottom: Spacing.bottomNavHeight + Spacing.large };

  return (
    <AppTourContext.Provider value={{ registerTarget }}>
      <View
        ref={containerRef}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setContainerSize({ width, height });
          if (isActive) requestAnimationFrame(measureTarget);
        }}
        style={styles.root}>
        {children}
        {isActive ? (
          <View accessibilityViewIsModal onAccessibilityEscape={handleSkip} style={StyleSheet.absoluteFill}>
            {backdropPath ? (
              <Svg height={containerSize.height} pointerEvents="none" style={StyleSheet.absoluteFill} width={containerSize.width}>
                <Path d={backdropPath} fill={Colors.ink} fillOpacity={0.74} fillRule="evenodd" />
              </Svg>
            ) : (
              <View pointerEvents="none" style={styles.fallbackBackdrop} />
            )}

            {spotlight ? (
              <>
                <View
                  pointerEvents="none"
                  style={[
                    styles.spotlightBorder,
                    { left: spotlight.x, top: spotlight.y, width: spotlight.width, height: spotlight.height },
                  ]}
                />
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.spotlightRing,
                    {
                      left: spotlight.x - Spacing.small,
                      top: spotlight.y - Spacing.small,
                      width: spotlight.width + Spacing.sectionGap,
                      height: spotlight.height + Spacing.sectionGap,
                    },
                    animatedRingStyle,
                  ]}
                />
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.arrowContainer,
                    { left: arrowLeft },
                    isTargetAbove
                      ? { top: spotlight.y + spotlight.height + Spacing.medium }
                      : { bottom: containerSize.height - spotlight.y + Spacing.medium },
                    isTargetAbove ? arrowUpStyle : arrowDownStyle,
                  ]}>
                  <Icon color={Colors.amber} icon={isTargetAbove ? ArrowUp : ArrowDown} size={Spacing.iconSize} />
                </Animated.View>
              </>
            ) : null}

            <View style={[styles.tooltipContainer, tooltipPositionStyle]}>
              <View style={styles.tooltipCard}>
                <View accessibilityLabel={t(`Step ${currentStep + 1} of ${tourSteps.length}`)} style={styles.dotsRow}>
                  {tourSteps.map((step, idx) => (
                    <View key={step.title} style={[styles.dot, idx === currentStep ? styles.dotActive : styles.dotInactive]} />
                  ))}
                </View>
                <AppText accessibilityRole="header" style={styles.tooltipTitle}>
                  {stepData.title}
                </AppText>
                <AppText style={styles.tooltipDescription}>{stepData.description}</AppText>
                <View style={styles.tourFooter}>
                  <Pressable accessibilityLabel={t('Skip tour')} accessibilityRole="button" onPress={handleSkip} style={styles.skipButton}>
                    <AppText style={styles.skipText}>Skip tour</AppText>
                  </Pressable>
                  <Button label={currentStep === tourSteps.length - 1 ? 'Done' : 'Next'} onPress={handleNext} />
                </View>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </AppTourContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  fallbackBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.ink,
    opacity: 0.74,
  },
  spotlightBorder: {
    position: 'absolute',
    borderRadius: Spacing.radiusCard,
    borderWidth: Spacing.extraSmall,
    borderColor: Colors.amber,
  },
  spotlightRing: {
    position: 'absolute',
    borderRadius: Spacing.radiusCard + Spacing.extraSmall,
    borderWidth: Spacing.hairline * 2,
    borderColor: Colors.amber,
  },
  arrowContainer: {
    position: 'absolute',
    width: Spacing.iconSize,
    height: Spacing.iconSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltipContainer: {
    position: 'absolute',
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
  },
  tooltipCard: {
    backgroundColor: Colors.cardSurface,
    borderRadius: Spacing.radiusCard,
    padding: Spacing.sectionGap,
    gap: Spacing.small,
  },
  tooltipTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  tooltipDescription: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  dot: {
    width: Spacing.small,
    height: Spacing.small,
    borderRadius: Spacing.extraSmall,
  },
  dotActive: {
    backgroundColor: Colors.primary,
  },
  dotInactive: {
    backgroundColor: Colors.inputBorder,
  },
  tourFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.small,
  },
  skipButton: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: Spacing.small,
  },
  skipText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});

