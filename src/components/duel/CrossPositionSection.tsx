import styled from 'styled-components/native';
import { HeadToHeadBar } from '@/components/duel/HeadToHeadBar';
import { LongevityNeutralCard } from '@/components/duel/LongevityNeutralCard';
import { formatMetricValue } from '@/features/comparison/formatters';
import {
  ComparisonMetricRow,
  ComparisonResult,
  POSITION_LABELS,
} from '@/features/comparison/types';
import { Position } from '@/features/catalog/schemas';
import { CrossPositionTab } from '@/store/useDuelStore';
import { View } from 'react-native';

interface CrossPositionSectionProps {
  activeTab: CrossPositionTab;
  data: NonNullable<ComparisonResult['crossPositionData']>;
  nameA: string;
  nameB: string;
  positionA: Position;
  positionB: Position;
}

const ImpactGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const ImpactCard = styled.View`
  width: 48.5%;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const ImpactLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 12px;
  margin-bottom: 8px;
`;

const ImpactRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
`;

const ImpactVal = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.playerA : theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 18px;
`;

const RoleBlock = styled.View<{ $slot: 'A' | 'B' }>`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-width: 1px;
  border-color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.outlineStrong : theme.colors.goldBadgeBg};
  padding: ${({ theme }) => theme.spacing.lg}px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const RoleHeader = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.playerA : theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const StatLine = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding-vertical: 8px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
`;

const StatName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
`;

const StatNum = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
`;

const ContextTag = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 11px;
  margin-bottom: 4px;
`;

export function CrossPositionSection({
  activeTab,
  data,
  nameA,
  nameB,
  positionA,
  positionB,
}: CrossPositionSectionProps) {
  if (activeTab === 'club_impact') {
    const items = [
      {
        label: 'Jogos Oficiais',
        a: formatMetricValue(data.clubImpact.matchesA, 0, null),
        b: formatMetricValue(data.clubImpact.matchesB, 0, null),
      },
      {
        label: 'Títulos no Timão',
        a: String(data.clubImpact.titlesA),
        b: String(data.clubImpact.titlesB),
      },
      {
        label: 'Finais Disputadas',
        a: formatMetricValue(data.clubImpact.finalsA, 0, null),
        b: formatMetricValue(data.clubImpact.finalsB, 0, null),
      },
      {
        label: 'Aproveitamento',
        a: formatMetricValue(data.clubImpact.winRateA, 1, '%'),
        b: formatMetricValue(data.clubImpact.winRateB, 1, '%'),
      },
    ];

    return (
      <ImpactGrid>
        {items.map((item) => (
          <ImpactCard key={item.label}>
            <ImpactLabel>{item.label}</ImpactLabel>
            <ImpactRow>
              <ImpactVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {item.a}
              </ImpactVal>
              <ImpactVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {item.b}
              </ImpactVal>
            </ImpactRow>
          </ImpactCard>
        ))}
      </ImpactGrid>
    );
  }

  if (activeTab === 'role_scout') {
    const renderRoleList = (rows: ComparisonMetricRow[], slot: 'A' | 'B') =>
      rows.slice(0, 6).map((row) => (
        <StatLine key={row.metricKey}>
          <StatName>{row.label}</StatName>
          <StatNum style={{ fontVariant: ['tabular-nums'] }}>
            {slot === 'A' ? row.formattedA : row.formattedB}
          </StatNum>
        </StatLine>
      ));

    return (
      <>
        <RoleBlock $slot="A">
          <RoleHeader $slot="A">
            {nameA} • {POSITION_LABELS[positionA]}
          </RoleHeader>
          {renderRoleList(data.roleScoutA, 'A')}
        </RoleBlock>

        <RoleBlock $slot="B">
          <RoleHeader $slot="B">
            {nameB} • {POSITION_LABELS[positionB]}
          </RoleHeader>
          {renderRoleList(data.roleScoutB, 'B')}
        </RoleBlock>
      </>
    );
  }

  return (
    <>
      <LongevityNeutralCard
        matchesA={data.longevityCard.matchesA}
        matchesB={data.longevityCard.matchesB}
        minutesA={data.longevityCard.minutesA}
        minutesB={data.longevityCard.minutesB}
      />
      {data.universalRows.map((row) => (
        <View key={row.metricKey}>
          {row.contextLabel ? <ContextTag>{row.contextLabel}</ContextTag> : null}
          <HeadToHeadBar row={row} />
        </View>
      ))}
    </>
  );
}