import { Ionicons } from '@expo/vector-icons';
import styled, { useTheme } from 'styled-components/native';
import { DeterministicBadge } from '@/features/comparison/types';

interface InsightBadgeProps {
  badge: DeterministicBadge;
  onPress: (badge: DeterministicBadge) => void;
}

const ChipButton = styled.Pressable`
  min-height: 44px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.goldBadgeBg};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const Label = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

function getIconName(metricKey: string): keyof typeof Ionicons.glyphMap {
  if (metricKey === 'titles') return 'trophy-outline';
  if (metricKey === 'clean_sheets') return 'shield-outline';
  if (metricKey === 'penalties_saved') return 'hand-left-outline';
  return 'flame-outline';
}

export function InsightBadge({ badge, onPress }: InsightBadgeProps) {
  const theme = useTheme();

  return (
    <ChipButton
      onPress={() => onPress(badge)}
      accessibilityRole="button"
      accessibilityLabel={`${badge.label}. Toque para ver o critério.`}
    >
      <Ionicons
        name={getIconName(badge.metricKey)}
        size={15}
        color={theme.colors.goldBadgeText}
      />
      <Label>{badge.label}</Label>
      <Ionicons
        name="information-circle-outline"
        size={14}
        color={theme.colors.goldBadgeText}
      />
    </ChipButton>
  );
}