import { Ionicons } from '@expo/vector-icons';
import styled, { useTheme } from 'styled-components/native';

interface TitlesComparisonCardProps {
  countA: number;
  countB: number;
  nameA: string;
  nameB: string;
  onPressViewTitles?: () => void;
}

const Card = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Left = styled.View`
  flex: 1;
  gap: 2px;
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const Subtitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
`;

const PillButton = styled.Pressable`
  min-height: 44px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.goldBadgeBg};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  align-items: center;
  justify-content: center;
`;

const PillText = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

export function TitlesComparisonCard({
  countA,
  countB,
  nameA,
  nameB,
  onPressViewTitles,
}: TitlesComparisonCardProps) {
  const theme = useTheme();

  return (
    <Card>
      <Left>
        <TitleRow>
          <Ionicons name="trophy" size={16} color={theme.colors.secondary} />
          <Title>Títulos no Timão</Title>
        </TitleRow>
        <Subtitle style={{ fontVariant: ['tabular-nums'] }} numberOfLines={1}>
          {nameA} {countA} x {countB} {nameB}
        </Subtitle>
      </Left>

      <PillButton onPress={onPressViewTitles} accessibilityRole="button">
        <PillText>Ver taças →</PillText>
      </PillButton>
    </Card>
  );
}