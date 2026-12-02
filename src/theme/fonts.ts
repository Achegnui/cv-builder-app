import {
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';

export const fontAssets = {
  Inter_500Medium,
  Inter_600SemiBold,
  SpaceGrotesk_700Bold,
} as const;

export const Fonts = {
  family: {
    heading: 'SpaceGrotesk_700Bold',
    body: 'Inter_500Medium',
    bodySemibold: 'Inter_600SemiBold',
  },
  size: {
    screenTitle: 28,
    sectionTitle: 17,
    bigNumber: 34,
    body: 15,
    bodySmall: 14,
    label: 13,
    button: 16,
    small: 12,
  },
} as const;
