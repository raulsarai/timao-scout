import styled from 'styled-components/native';
import { formatMetricValue } from '@/features/comparison/formatters';

interface LongevityNeutralCardProps {
  matchesA: number | null;
  matchesB: number | null;
  minutesA: number | null;
  minutesB: number | null;
}

const Card = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.lg}px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Header = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const Subtitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  margin-top: 2px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Row = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-vertical: 8px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
`;

const Value = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.playerA : theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
  width: 30%;
  text-align: ${({ $slot }) => ($slot === 'A' ? 'left' : 'right')};
`;

const Label = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 13px;
  text-align: center;
  flex: 1;
`;

export function LongevityNeutralCard({
  matchesA,
  matchesB,
  minutesA,
  minutesB,
}: LongevityNeutralCardProps) {
  return (
    <Card>
      <Header>Longevidade no Clube</Header>
      <Subtitle>Contexto neutro — sem barra comparativa entre posições</Subtitle>

      <Row>
        <Value $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
          {formatMetricValue(matchesA, 0, null)}
        </Value>
        <Label>Jogos Oficiais</Label>
        <Value $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
          {formatMetricValue(matchesB, 0, null)}
        </Value>
      </Row>

      <Row>
        <Value $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
          {formatMetricValue(minutesA, 0, null)}
        </Value>
        <Label>Minutos</Label>
        <Value $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
          {formatMetricValue(minutesB, 0, null)}
        </Value>
      </Row>
    </Card>
  );
}