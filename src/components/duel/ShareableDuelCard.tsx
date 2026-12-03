import styled from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { Player, Position, ScopeSelection } from '@/features/catalog/schemas';
import { ComparisonResult, POSITION_LABELS } from '@/features/comparison/types';

interface ShareableDuelCardProps {
  playerA: Player;
  playerB: Player;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  comparison: ComparisonResult;
}

const CARD_4_5_METRICS: Record<Position, string[]> = {
  GK: ['matches', 'clean_sheets', 'goals_conceded_per_match', 'penalties_saved'],
  DF: ['matches', 'clean_sheets', 'goals', 'yellow_cards_per_match'],
  MF: ['matches', 'goals', 'assists', 'goals_per_90'],
  FW: ['matches', 'goals', 'assists', 'goals_per_match'],
};

const Poster = styled.View`
  width: 100%;
  aspect-ratio: 0.8;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outlineStrong};
  padding: 20px;
  justify-content: space-between;
`;

const TopHeader = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const Brand = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
`;

const TagPill = styled.View`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.goldBadgeBg};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.playerB};
`;

const TagText = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const VersusRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-vertical: 12px;
`;

const PlayerColumn = styled.View`
  flex: 1;
  align-items: center;
`;

const PlayerName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  margin-top: 8px;
  text-align: center;
`;

const ScopeLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  margin-top: 2px;
`;

const VsText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
  margin-horizontal: 8px;
`;

const MetricsBox = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 12px;
`;

const MetricLine = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-vertical: 7px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.outline};
`;

const MetricVal = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.playerA : theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  width: 28%;
  text-align: ${({ $slot }) => ($slot === 'A' ? 'left' : 'right')};
`;

const MetricName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 12px;
  flex: 1;
  text-align: center;
`;

const Footer = styled.View`
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
  padding-top: 10px;
  align-items: center;
`;

const FooterText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
  text-align: center;
`;

const DeepLinkText = styled.Text`
  color: ${({ theme }) => theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 10px;
  margin-top: 2px;
`;

export function ShareableDuelCard({
  playerA,
  playerB,
  scopeA,
  scopeB,
  comparison,
}: ShareableDuelCardProps) {
  const nameA = playerA.nickname ?? playerA.name;
  const nameB = playerB.nickname ?? playerB.name;
  const scopeTextA = scopeA === 'career' ? 'Carreira' : `Temp. ${scopeA}`;
  const scopeTextB = scopeB === 'career' ? 'Carreira' : `Temp. ${scopeB}`;
  const isCross = comparison.mode === 'cross_position';

  const samePosKeys = CARD_4_5_METRICS[playerA.position];
  const samePosRows = samePosKeys
    .map((key) => comparison.headToHeadRows.find((r) => r.metricKey === key))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const fallbackRows =
    samePosRows.length > 0 ? samePosRows : comparison.headToHeadRows.slice(0, 4);

  const deepLink = `timaoscout://compare?a=${playerA.slug}&b=${playerB.slug}&mode=${comparison.scale}&sa=${scopeA}&sb=${scopeB}`;

  return (
    <Poster>
      <TopHeader>
        <Brand>TIMÃO SCOUT</Brand>
        <TagPill>
          <TagText>{isCross ? 'Contextual' : POSITION_LABELS[playerA.position]}</TagText>
        </TagPill>
      </TopHeader>

      <VersusRow>
        <PlayerColumn>
          <PlayerAvatar shirtNumber={playerA.shirt_number} slot="A" size={52} />
          <PlayerName numberOfLines={1}>{nameA}</PlayerName>
          <ScopeLabel>
            {playerA.position} • {scopeTextA}
          </ScopeLabel>
        </PlayerColumn>
        <VsText>VS</VsText>
        <PlayerColumn>
          <PlayerAvatar shirtNumber={playerB.shirt_number} slot="B" size={52} />
          <PlayerName numberOfLines={1}>{nameB}</PlayerName>
          <ScopeLabel>
            {playerB.position} • {scopeTextB}
          </ScopeLabel>
        </PlayerColumn>
      </VersusRow>

      <MetricsBox>
        {isCross && comparison.crossPositionData ? (
          <>
            <MetricLine>
              <MetricVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.clubImpact.matchesA ?? '—'}
              </MetricVal>
              <MetricName>Jogos Oficiais</MetricName>
              <MetricVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.clubImpact.matchesB ?? '—'}
              </MetricVal>
            </MetricLine>
            <MetricLine>
              <MetricVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.titlesComparison.countA}
              </MetricVal>
              <MetricName>Títulos</MetricName>
              <MetricVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.titlesComparison.countB}
              </MetricVal>
            </MetricLine>
            <MetricLine>
              <MetricVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.roleScoutA[0]?.formattedA ?? '—'}
              </MetricVal>
              <MetricName>
                {comparison.crossPositionData.roleScoutA[0]?.shortLabel ?? 'Papel A'} /{' '}
                {comparison.crossPositionData.roleScoutB[0]?.shortLabel ?? 'Papel B'}
              </MetricName>
              <MetricVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.roleScoutB[0]?.formattedB ?? '—'}
              </MetricVal>
            </MetricLine>
            <MetricLine style={{ borderBottomWidth: 0 }}>
              <MetricVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.roleScoutA[1]?.formattedA ?? '—'}
              </MetricVal>
              <MetricName>
                {comparison.crossPositionData.roleScoutA[1]?.shortLabel ?? 'Scout A'} /{' '}
                {comparison.crossPositionData.roleScoutB[1]?.shortLabel ?? 'Scout B'}
              </MetricName>
              <MetricVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {comparison.crossPositionData.roleScoutB[1]?.formattedB ?? '—'}
              </MetricVal>
            </MetricLine>
          </>
        ) : (
          fallbackRows.map((row, index) => (
            <MetricLine
              key={row.metricKey}
              style={index === fallbackRows.length - 1 ? { borderBottomWidth: 0 } : undefined}
            >
              <MetricVal $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                {row.formattedA}
              </MetricVal>
              <MetricName>{row.shortLabel}</MetricName>
              <MetricVal $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                {row.formattedB}
              </MetricVal>
            </MetricLine>
          ))
        )}
      </MetricsBox>

      <Footer>
        <FooterText>Fonte: {comparison.sources.sourceA}</FooterText>
        <DeepLinkText numberOfLines={1}>{deepLink}</DeepLinkText>
      </Footer>
    </Poster>
  );
}