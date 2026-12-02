import React, { useCallback } from 'react';
import { Text as NativeText, type TextProps } from 'react-native';

import { translateText } from '@/localization/messages';
import { useLanguageStore } from '@/store/language';

type AppTextProps = TextProps & {
  translate?: boolean;
};

export function useTranslate() {
  const language = useLanguageStore((state) => state.language);

  return useCallback((text: string) => translateText(text, language), [language]);
}

export function AppText({ children, translate = true, ...props }: AppTextProps) {
  const language = useLanguageStore((state) => state.language);
  const childArray = React.Children.toArray(children);
  const hasOnlyText = childArray.every(
    (child) => typeof child === 'string' || typeof child === 'number',
  );
  const localizedChildren = !translate
    ? children
    : hasOnlyText
      ? translateText(childArray.map(String).join(''), language)
      : React.Children.map(children, (child) =>
          typeof child === 'string' ? translateText(child, language) : child,
        );

  return (
    <NativeText
      {...props}
      accessibilityLanguage={language === 'Français' ? 'fr-FR' : 'en-US'}
    >
      {localizedChildren}
    </NativeText>
  );
}
