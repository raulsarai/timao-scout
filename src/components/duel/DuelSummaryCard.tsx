import styled from 'styled-components/native';
import { ComparisonMetricRow } from '@/features/comparison/types';

interface DuelSummaryCardProps {
  nameA: string;
  nameB: string;
  metrics: ComparisonMetricRow[];
}

const Card = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.sm}px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 12px;
`;

const LegendRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const LegendItem = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
`;

const Dot = styled.View<{ $slot: 'A' | 'B' }>`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
`;

const LegendText = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
  max-width: 84px;
`;

const Grid = styled.View`
  flex-direction: row;
  gap: 6px;
`;

const KpiBox = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 8px 6px;
  align-items: center;
  gap: 2px;
`;

const KpiLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
`;

const ValuesRow = styled.View`
  flex-direction: row;
  align-items: baseline;
  gap: 4px;
`;

const ValA = styled.Text`
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const Cross = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
`;

const ValB = styled.Text`
  color: ${({ theme }) => theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 13px;
`;

export function DuelSummaryCard({ nameA, nameB, metrics }: DuelSummaryCardProps) {
  if (metrics.length === 0) {
    return null;
  }

  return (
    <Card>
      <Header>
        <Title>Resumo do Duelo</Title>
        <LegendRow>
          <LegendItem>
            <Dot $slot="A" />
            <LegendText $slot="A" numberOfLines={1}>
              {nameA}
            </LegendText>
          </LegendItem>
          <LegendItem>
            <Dot $slot="B" />
            <LegendText $slot="B" numberOfLines={1}>
              {nameB}
            </LegendText>
          </LegendItem>
        </LegendRow>
      </Header>

      <Grid>
        {metrics.slice(0, 3).map((metric) => (
          <KpiBox key={metric.metricKey}>
            <KpiLabel numberOfLines={1}>{metric.shortLabel}</KpiLabel>
            <ValuesRow>
              <ValA style={{ fontVariant: ['tabular-nums'] }}>
                {metric.formattedA}
              </ValA>
              <Cross>x</Cross>
              <ValB style={{ fontVariant: ['tabular-nums'] }}>
                {metric.formattedB}
              </ValB>
            </ValuesRow>
          </KpiBox>
        ))}
      </Grid>
    </Card>
  );
}