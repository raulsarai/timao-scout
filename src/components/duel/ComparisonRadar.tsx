import { Ionicons } from '@expo/vector-icons';
import Svg, {
  Circle,
  Line,
  Polygon,
  Text as SvgText,
  TSpan,
} from 'react-native-svg';
import styled, { useTheme } from 'styled-components/native';
import { RadarAxis } from '@/features/comparison/types';

interface ComparisonRadarProps {
  axes: RadarAxis[];
  nameA: string;
  nameB: string;
  title?: string;
  subtitle?: string;
  accessibilitySummary: string;
  onPressInfo: () => void;
}

const Container = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.lg}px;
  gap: ${({ theme }) => theme.spacing.sm}px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const HeaderRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
`;

const TitleBlock = styled.View`
  flex: 1;
  gap: 2px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 12px;
`;

const Subtitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
`;

const InfoButton = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: 4px;
  min-height: 28px;
`;

const InfoText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const LegendRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 14px;
`;

const LegendItem = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const SolidLine = styled.View`
  width: 12px;
  height: 2px;
  background-color: ${({ theme }) => theme.colors.primary};
`;

const DashedLine = styled.View`
  width: 12px;
  height: 0px;
  border-top-width: 2px;
  border-style: dashed;
  border-color: ${({ theme }) => theme.colors.secondary};
`;

const LegendLabel = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const ChartBox = styled.View`
  align-items: center;
  justify-content: center;
  padding-vertical: 4px;
`;

const TotalsSection = styled.View`
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
  padding-top: 10px;
  gap: 6px;
`;

const TotalsHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-horizontal: 4px;
`;

const TotalsHeaderLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const TotalsPlayersRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 10px;
`;

const PlayerTag = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
  max-width: 90px;
`;

const TotalsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
`;

const TotalCell = styled.View`
  width: 48.8%;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 6px 8px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
`;

const CellMetric = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  flex: 1;
`;

const CellValues = styled.View`
  flex-direction: row;
  align-items: baseline;
  gap: 3px;
`;

const CellValA = styled.Text`
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
`;

const CellSep = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 10px;
`;

const CellValB = styled.Text`
  color: ${({ theme }) => theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
`;

export function ComparisonRadar({
  axes,
  nameA,
  nameB,
  title = 'Radar Individual (0–100)',
  subtitle,
  accessibilitySummary,
  onPressInfo,
}: ComparisonRadarProps) {
  const theme = useTheme();
  const width = 340;
  const height = 276;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 72;
  const count = 6;
  const displayAxes = axes.slice(0, count);

  const getPoint = (index: number, normalizedScore: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const clampedScore = Math.min(100, Math.max(10, normalizedScore));
    const r = (clampedScore / 100) * radius;
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle),
    };
  };

  const getLabelPoint = (index: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const labelRadius = radius + 22;
    return {
      x: centerX + labelRadius * Math.cos(angle),
      y: centerY + labelRadius * Math.sin(angle),
      cos: Math.cos(angle),
      sin: Math.sin(angle),
    };
  };

  const buildPolygonPoints = (scores: number[]) =>
    scores
      .map((score, i) => {
        const p = getPoint(i, score);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const gridLevels = [25, 50, 75, 100];
  const pointsA = buildPolygonPoints(displayAxes.map((a) => a.scoreA));
  const pointsB = buildPolygonPoints(displayAxes.map((a) => a.scoreB));

  const avgA =
    displayAxes.reduce((acc, a) => acc + a.scoreA, 0) /
    Math.max(displayAxes.length, 1);
  const avgB =
    displayAxes.reduce((acc, a) => acc + a.scoreB, 0) /
    Math.max(displayAxes.length, 1);
  const drawAOnTop = avgA <= avgB;

  const polygonA = (
    <Polygon
      key="poly-a"
      points={pointsA}
      fill="rgba(255, 255, 255, 0.18)"
      stroke={theme.colors.primary}
      strokeWidth={2}
    />
  );

  const polygonB = (
    <Polygon
      key="poly-b"
      points={pointsB}
      fill="rgba(212, 175, 55, 0.16)"
      stroke={theme.colors.secondary}
      strokeWidth={2}
      strokeDasharray="5,3"
    />
  );

  return (
    <Container
      accessible
      accessibilityRole="summary"
      accessibilityLabel={accessibilitySummary}
    >
      <HeaderRow>
        <TitleBlock>
          <Title>{title}</Title>
          {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
        </TitleBlock>
        <InfoButton onPress={onPressInfo} accessibilityRole="button">
          <InfoText>Como calculamos?</InfoText>
          <Ionicons
            name="information-circle-outline"
            size={14}
            color={theme.colors.onSurfaceVariant}
          />
        </InfoButton>
      </HeaderRow>

      <LegendRow>
        <LegendItem>
          <SolidLine />
          <LegendLabel $slot="A">{nameA} (sólido)</LegendLabel>
        </LegendItem>
        <LegendItem>
          <DashedLine />
          <LegendLabel $slot="B">{nameB} (tracejado)</LegendLabel>
        </LegendItem>
      </LegendRow>

      <ChartBox>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {gridLevels.map((level) => (
            <Polygon
              key={level}
              points={buildPolygonPoints(displayAxes.map(() => level))}
              fill="none"
              stroke={
                level === 100 ? theme.colors.outlineStrong : theme.colors.outline
              }
              strokeWidth={1}
            />
          ))}

          {displayAxes.map((axis, i) => {
            const end = getPoint(i, 100);
            return (
              <Line
                key={`line-${axis.metricKey}`}
                x1={centerX}
                y1={centerY}
                x2={end.x}
                y2={end.y}
                stroke={theme.colors.outline}
                strokeWidth={1}
              />
            );
          })}

          {drawAOnTop ? [polygonB, polygonA] : [polygonA, polygonB]}

          {displayAxes.map((axis, i) => {
            const ptA = getPoint(i, axis.scoreA);
            const ptB = getPoint(i, axis.scoreB);
            return [
              <Circle
                key={`dot-b-${axis.metricKey}`}
                cx={ptB.x}
                cy={ptB.y}
                r={3}
                fill={theme.colors.secondary}
              />,
              <Circle
                key={`dot-a-${axis.metricKey}`}
                cx={ptA.x}
                cy={ptA.y}
                r={3}
                fill={theme.colors.primary}
              />,
            ];
          })}

          {displayAxes.map((axis, i) => {
            const lp = getLabelPoint(i);
            const isCenter = Math.abs(lp.cos) < 0.15;
            const anchor = isCenter ? 'middle' : lp.cos > 0 ? 'start' : 'end';
            const xPos = isCenter ? centerX : lp.x + (lp.cos > 0 ? 4 : -4);
            const baseY =
              lp.sin < -0.5 ? lp.y - 10 : lp.sin > 0.5 ? lp.y + 4 : lp.y - 4;

            return (
              <SvgText
                key={`label-${axis.metricKey}`}
                x={xPos}
                y={baseY}
                textAnchor={anchor}
                fontSize={10}
                fontWeight="600"
              >
                <TSpan x={xPos} dy={0} fill={theme.colors.onSurface}>
                  {axis.shortLabel}
                </TSpan>
                <TSpan x={xPos} dy={12} fontSize={9.5} fontWeight="700">
                  <TSpan fill={theme.colors.primary}>{axis.formattedA}</TSpan>
                  <TSpan fill={theme.colors.onSurfaceVariant}> x </TSpan>
                  <TSpan fill={theme.colors.secondary}>{axis.formattedB}</TSpan>
                </TSpan>
              </SvgText>
            );
          })}
        </Svg>
      </ChartBox>

      <TotalsSection>
        <TotalsHeader>
          <TotalsHeaderLabel>Totalizadores do Radar</TotalsHeaderLabel>
          <TotalsPlayersRow>
            <PlayerTag $slot="A" numberOfLines={1}>
              {nameA}
            </PlayerTag>
            <PlayerTag $slot="B" numberOfLines={1}>
              {nameB}
            </PlayerTag>
          </TotalsPlayersRow>
        </TotalsHeader>

        <TotalsGrid>
          {displayAxes.map((axis) => (
            <TotalCell key={`total-${axis.metricKey}`}>
              <CellMetric numberOfLines={1}>{axis.shortLabel}</CellMetric>
              <CellValues>
                <CellValA style={{ fontVariant: ['tabular-nums'] }}>
                  {axis.formattedA}
                </CellValA>
                <CellSep>x</CellSep>
                <CellValB style={{ fontVariant: ['tabular-nums'] }}>
                  {axis.formattedB}
                </CellValB>
              </CellValues>
            </TotalCell>
          ))}
        </TotalsGrid>
      </TotalsSection>
    </Container>
  );
}