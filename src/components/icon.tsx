import type { LucideIcon } from 'lucide-react-native';

import { useTranslate } from '@/components/app-text';
import { Spacing, useTheme } from '@/theme';

type IconProps = {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  accessibilityLabel?: string;
};

export function Icon({
  icon: IconComponent,
  size = Spacing.iconSize,
  color,
  strokeWidth = Spacing.iconStrokeWidth,
  accessibilityLabel,
}: IconProps) {
  const t = useTranslate();
  const { colors } = useTheme();
  const iconColor = color || colors.ink;

  return (
    <IconComponent
      accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : undefined}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessible={accessibilityLabel ? true : undefined}
      color={iconColor}
      size={size}
      strokeWidth={strokeWidth}
    />
  );
}

