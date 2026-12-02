import type { LucideIcon } from 'lucide-react-native';

import { useTranslate } from '@/components/app-text';
import { Colors, Spacing } from '@/theme';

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
  color = Colors.ink,
  strokeWidth = Spacing.iconStrokeWidth,
  accessibilityLabel,
}: IconProps) {
  const t = useTranslate();

  return (
    <IconComponent
      accessibilityLabel={accessibilityLabel ? t(accessibilityLabel) : undefined}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessible={accessibilityLabel ? true : undefined}
      color={color}
      size={size}
      strokeWidth={strokeWidth}
    />
  );
}
