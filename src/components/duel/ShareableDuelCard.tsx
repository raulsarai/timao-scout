import Svg, { Line, Polygon } from 'react-native-svg';
import styled, { useTheme } from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { Player, ScopeSelection } from '@/features/catalog/schemas';
import { ComparisonResult, POSITION_LABELS } from '@/features/comparison/types';

interface ShareableDuelCardProps {
  playerA: Player;
  playerB: Player;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  comparison: ComparisonResult;
}

const Poster = styled.View`
  width: 340px;
  aspect-ratio: 0.8;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.xl}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outlineStrong};
  padding: 18px;
  justify-content: space-between;
  overflow: hidden;
`;

const TopBar = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.outline};
  padding-bottom: 10px;
`;

const BrandLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 11px;
  letter-spacing: 1.2px;
`;

const GoldDot = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.secondary};
`;

const PlayersRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-top: 4px;
`;

const PlayerColumn = styled.View`
  flex: 1;
  align-items: center;
  gap: 4px;
`;

const PlayerName = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
  text-align: center;
`;

const ScopeTag = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
`;

const VsPill = styled.View`
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outlineStrong};
`;

const VsText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
`;

const MiniRadarBox = styled.View`
  align-items: center;
  justify-content: center;
`;

const StatsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const StatCell = styled.View`
  width: 48.5%;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 7px 10px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const StatLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  flex: 1;
`;

const StatValueRow = styled.View`
  flex-direction: row;
  align-items: baseline;
  gap: 3px;
`;

const ValA = styled.Text`
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
`;

const ValX = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
`;

const ValB = styled.Text`
  color: ${({ theme }) => theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
`;

const RoleColumns = styled.View`
  flex-direction: row;
  gap: 8px;
`;

const RoleCard = styled.View<{ $slot: 'A' | 'B' }>`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ $slot }) =>
    $slot === 'A' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(212, 175, 55, 0.3)'};
  padding: 8px 10px;
  gap: 4px;
`;

const RoleTitle = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 10px;
  text-transform: uppercase;
`;

const RoleRow = styled.View`
  flex-direction: row;
  align-items: baseline;
  justify-content: space-between;
`;

const RoleMetric = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
`;

const RoleStat = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 11px;
`;

const FooterBox = styled.View`
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
  padding-top: 8px;
  align-items: center;
`;

const FooterCallout = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 13px;
  text-align: center;
`;

function formatScopeLabel(scope: ScopeSelection): string {
  return scope === 'career' ? 'Carreira' : `Temporada ${scope}`;
}

export function ShareableDuelCard({
  playerA,
  playerB,
  scopeA,
  scopeB,
  comparison,
}: ShareableDuelCardProps) {
  const theme = useTheme();
  const nameA = playerA.nickname ?? playerA.name;
  const nameB = playerB.nickname ?? playerB.name;
  const shirtA = playerA.shirt_number ? ` #${playerA.shirt_number}` : '';
  const shirtB = playerB.shirt_number ? ` #${playerB.shirt_number}` : '';
  const isSamePosition = comparison.mode === 'same_position';

  const renderMiniRadar = () => {
    if (!comparison.radar.isVisible || comparison.radar.axes.length < 6) {
      return null;
    }

    const axes = comparison.radar.axes.slice(0, 6);
    const cx = 80;
    const cy = 54;
    const maxR = 42;
    const getPt = (idx: number, score: number) => {
      const angle = (Math.PI * 2 * idx) / 6 - Math.PI / 2;
      const r = (Math.min(100, Math.max(10, score)) / 100) * maxR;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    };

    const outerHex = axes.map((_, i) => getPt(i, 100)).join(' ');
    const innerHex = axes.map((_, i) => getPt(i, 50)).join(' ');
    const polyA = axes.map((a, i) => getPt(i, a.scoreA)).join(' ');
    const polyB = axes.map((a, i) => getPt(i, a.scoreB)).join(' ');

    return (
      <MiniRadarBox>
        <Svg width={160} height={108} viewBox="0 0 160 108">
          <Polygon
            points={outerHex}
            fill="none"
            stroke={theme.colors.outlineStrong}
            strokeWidth={1}
          />
          <Polygon
            points={innerHex}
            fill="none"
            stroke={theme.colors.outline}
            strokeWidth={1}
          />
          {axes.map((axis, i) => {
            const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
            return (
              <Line
                key={axis.metricKey}
                x1={cx}
                y1={cy}
                x2={cx + maxR * Math.cos(angle)}
                y2={cy + maxR * Math.sin(angle)}
                stroke={theme.colors.outline}
                strokeWidth={1}
              />
            );
          })}
          <Polygon
            points={polyB}
            fill="rgba(212, 175, 55, 0.18)"
            stroke={theme.colors.secondary}
            strokeWidth={1.75}
            strokeDasharray="4,2"
          />
          <Polygon
            points={polyA}
            fill="rgba(255, 255, 255, 0.2)"
            stroke={theme.colors.primary}
            strokeWidth={1.75}
          />
        </Svg>
      </MiniRadarBox>
    );
  };

  const highlightRows = comparison.headToHeadRows.slice(0, 4);

  return (
    <Poster>
      <TopBar>
        <BrandLabel>
          {isSamePosition
            ? 'TIMÃO SCOUT • DUELO DE BAR'
            : 'TIMÃO SCOUT • COMPARAÇÃO CONTEXTUAL'}
        </BrandLabel>
        <GoldDot />
      </TopBar>

      <PlayersRow>
        <PlayerColumn>
          <PlayerAvatar
            shirtNumber={playerA.shirt_number}
            slot="A"
            size={48}
          />
          <PlayerName $slot="A" numberOfLines={1}>
            {nameA}
            {shirtA}
          </PlayerName>
          <ScopeTag>{formatScopeLabel(scopeA)}</ScopeTag>
        </PlayerColumn>

        <VsPill>
          <VsText>VS</VsText>
        </VsPill>

        <PlayerColumn>
          <PlayerAvatar
            shirtNumber={playerB.shirt_number}
            slot="B"
            size={48}
          />
          <PlayerName $slot="B" numberOfLines={1}>
            {nameB}
            {shirtB}
          </PlayerName>
          <ScopeTag>{formatScopeLabel(scopeB)}</ScopeTag>
        </PlayerColumn>
      </PlayersRow>

      {renderMiniRadar()}

      {isSamePosition ? (
        <StatsGrid>
          {highlightRows.map((row) => (
            <StatCell key={row.metricKey}>
              <StatLabel numberOfLines={1}>{row.shortLabel}</StatLabel>
              <StatValueRow>
                <ValA style={{ fontVariant: ['tabular-nums'] }}>
                  {row.formattedA}
                </ValA>
                <ValX>x</ValX>
                <ValB style={{ fontVariant: ['tabular-nums'] }}>
                  {row.formattedB}
                </ValB>
              </StatValueRow>
            </StatCell>
          ))}
        </StatsGrid>
      ) : (
        <RoleColumns>
          <RoleCard $slot="A">
            <RoleTitle $slot="A">
              {POSITION_LABELS[playerA.position]}
            </RoleTitle>
            {(comparison.crossPositionData?.roleScoutA ?? [])
              .slice(0, 3)
              .map((row) => (
                <RoleRow key={row.metricKey}>
                  <RoleMetric numberOfLines={1}>{row.shortLabel}</RoleMetric>
                  <RoleStat $slot="A" style={{ fontVariant: ['tabular-nums'] }}>
                    {row.formattedA}
                  </RoleStat>
                </RoleRow>
              ))}
          </RoleCard>

          <RoleCard $slot="B">
            <RoleTitle $slot="B">
              {POSITION_LABELS[playerB.position]}
            </RoleTitle>
            {(comparison.crossPositionData?.roleScoutB ?? [])
              .slice(0, 3)
              .map((row) => (
                <RoleRow key={row.metricKey}>
                  <RoleMetric numberOfLines={1}>{row.shortLabel}</RoleMetric>
                  <RoleStat $slot="B" style={{ fontVariant: ['tabular-nums'] }}>
                    {row.formattedB}
                  </RoleStat>
                </RoleRow>
              ))}
          </RoleCard>
        </RoleColumns>
      )}

      <FooterBox>
        <FooterCallout>
          {isSamePosition
            ? 'Quem foi mais decisivo pelo Timão?'
            : 'Longevidade histórica ou impacto imediato?'}
        </FooterCallout>
      </FooterBox>
    </Poster>
  );
}