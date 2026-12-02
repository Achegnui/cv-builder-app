import type { LucideIcon } from 'lucide-react-native';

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
  return (
    <IconComponent
      accessibilityLabel={accessibilityLabel}
      color={color}
      size={size}
      strokeWidth={strokeWidth}
    />
  );
}
