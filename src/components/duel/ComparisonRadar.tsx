import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';
import styled, { useTheme } from 'styled-components/native';
import { RadarAxis } from '@/features/comparison/types';

interface ComparisonRadarProps {
  axes: RadarAxis[];
  nameA: string;
  nameB: string;
  title?: string;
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
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 12px;
`;

const InfoButton = styled.Pressable`
  flex-direction: row;
  align-items: center;
  gap: 4px;
  min-height: 32px;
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

function formatAxisShortLabel(label: string): string {
  if (label.length <= 13) return label;
  return `${label.slice(0, 12).trim()}…`;
}

export function ComparisonRadar({
  axes,
  nameA,
  nameB,
  title = 'Radar Individual (0–100)',
  accessibilitySummary,
  onPressInfo,
}: ComparisonRadarProps) {
  const theme = useTheme();
  const width = 340;
  const height = 264;
  const centerX = width / 2;
  const centerY = height / 2 + 4;
  const radius = 76;
  const count = 6;

  const getPoint = (index: number, normalizedScore: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const clampedScore = Math.min(100, Math.max(8, normalizedScore));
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
  const pointsA = buildPolygonPoints(axes.map((a) => a.scoreA));
  const pointsB = buildPolygonPoints(axes.map((a) => a.scoreB));

  return (
    <Container
      accessible
      accessibilityRole="summary"
      accessibilityLabel={accessibilitySummary}
    >
      <HeaderRow>
        <Title>{title}</Title>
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
              points={buildPolygonPoints(axes.map(() => level))}
              fill="none"
              stroke={level === 100 ? theme.colors.outlineStrong : theme.colors.outline}
              strokeWidth={1}
            />
          ))}

          {axes.map((axis, i) => {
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

          <Polygon
            points={pointsB}
            fill="rgba(212, 175, 55, 0.16)"
            stroke={theme.colors.secondary}
            strokeWidth={2}
            strokeDasharray="5,3"
          />

          <Polygon
            points={pointsA}
            fill="rgba(255, 255, 255, 0.18)"
            stroke={theme.colors.primary}
            strokeWidth={2}
          />

          {axes.map((axis, i) => {
            const ptA = getPoint(i, axis.scoreA);
            const ptB = getPoint(i, axis.scoreB);
            return (
              <Circle
                key={`dot-a-${axis.metricKey}`}
                cx={ptA.x}
                cy={ptA.y}
                r={2.5}
                fill={theme.colors.primary}
              />
            );
          })}

          {axes.map((axis, i) => {
            const ptB = getPoint(i, axis.scoreB);
            return (
              <Circle
                key={`dot-b-${axis.metricKey}`}
                cx={ptB.x}
                cy={ptB.y}
                r={2.5}
                fill={theme.colors.secondary}
              />
            );
          })}

          {axes.map((axis, i) => {
            const lp = getLabelPoint(i);
            const anchor =
              Math.abs(lp.cos) < 0.15
                ? 'middle'
                : lp.cos > 0
                  ? 'start'
                  : 'end';
            const xOffset =
              Math.abs(lp.cos) < 0.15 ? 0 : lp.cos > 0 ? 4 : -4;

            return (
              <SvgText
                key={`label-${axis.metricKey}`}
                x={lp.x + xOffset}
                y={lp.y}
                fill={theme.colors.onSurface}
                fontSize={10.5}
                fontWeight="600"
                textAnchor={anchor}
                alignmentBaseline="middle"
              >
                {formatAxisShortLabel(axis.shortLabel || axis.label)}
              </SvgText>
            );
          })}
        </Svg>
      </ChartBox>
    </Container>
  );
}