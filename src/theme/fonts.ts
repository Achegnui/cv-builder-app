import * as Font from 'expo-font';
import { useEffect, useState } from 'react';
import { Arimo_400Regular } from '@expo-google-fonts/arimo';
import { Gelasio_400Regular } from '@expo-google-fonts/gelasio';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { Lora_400Regular } from '@expo-google-fonts/lora';
import { Merriweather_400Regular } from '@expo-google-fonts/merriweather';
import { PlayfairDisplay_400Regular } from '@expo-google-fonts/playfair-display';
import { SourceSans3_400Regular } from '@expo-google-fonts/source-sans-3';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';

export { Fonts } from './typography';

export const fontLibrary = [
  {
    id: 'inter',
    name: 'Inter',
    displayName: 'Inter',
    family: 'Inter_500Medium',
    asset: Inter_500Medium,
    isAtssafe: true,
    category: 'Sans' as const,
    tag: 'ATS-safe',
  },
  {
    id: 'arimo',
    name: 'Arimo',
    displayName: 'Arimo, like Arial',
    family: 'Arimo_400Regular',
    asset: Arimo_400Regular,
    isAtssafe: true,
    category: 'Sans' as const,
    tag: 'ATS-safe',
  },
  {
    id: 'gelasio',
    name: 'Gelasio',
    displayName: 'Gelasio, like Georgia',
    family: 'Gelasio_400Regular',
    asset: Gelasio_400Regular,
    isAtssafe: true,
    category: 'Serif' as const,
    tag: 'ATS-safe',
  },
  {
    id: 'lora',
    name: 'Lora',
    displayName: 'Lora',
    family: 'Lora_400Regular',
    asset: Lora_400Regular,
    isAtssafe: false,
    category: 'Serif' as const,
    tag: 'Serif',
  },
  {
    id: 'merriweather',
    name: 'Merriweather',
    displayName: 'Merriweather',
    family: 'Merriweather_400Regular',
    asset: Merriweather_400Regular,
    isAtssafe: false,
    category: 'Serif' as const,
    tag: 'Serif',
  },
  {
    id: 'source-sans-3',
    name: 'Source Sans 3',
    displayName: 'Source Sans 3',
    family: 'SourceSans3_400Regular',
    asset: SourceSans3_400Regular,
    isAtssafe: false,
    category: 'Sans' as const,
    tag: 'Sans',
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    displayName: 'Playfair Display',
    family: 'PlayfairDisplay_400Regular',
    asset: PlayfairDisplay_400Regular,
    isAtssafe: false,
    category: 'Serif' as const,
    tag: 'Not ATS-safe',
    isNotAtssafe: true,
  },
] as const;

export function useLoadedFont(fontId: string): string {
  const fontDef = fontLibrary.find((f) => f.id === fontId) || fontLibrary[0];
  const [isLoaded, setIsLoaded] = useState(() => Font.isLoaded(fontDef.family));

  useEffect(() => {
    let active = true;
    if (Font.isLoaded(fontDef.family)) {
      setIsLoaded(true);
      return;
    }
    setIsLoaded(false);
    void Font.loadAsync({ [fontDef.family]: fontDef.asset })
      .then(() => {
        if (active) {
          setIsLoaded(true);
        }
      })
      .catch((err) => {
        console.error('Failed to load font:', err);
      });

    return () => {
      active = false;
    };
  }, [fontDef]);

  return isLoaded ? fontDef.family : 'Inter_500Medium';
}

export const fontAssets = {
  Inter_500Medium,
  Inter_600SemiBold,
  SpaceGrotesk_700Bold,
} as const;
