import styled from 'styled-components/native';
import { ComparisonMetricRow } from '@/features/comparison/types';

interface HeadToHeadBarProps {
  row: ComparisonMetricRow;
}

const Wrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: 6px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const TopRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
`;

const ValueText = styled.Text<{ $highlight: boolean; $slot: 'A' | 'B' }>`
  color: ${({ theme, $highlight, $slot }) => {
    if (!$highlight) return theme.colors.onSurfaceVariant;
    return $slot === 'A' ? theme.colors.primary : theme.colors.secondary;
  }};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
  min-width: 48px;
  text-align: ${({ $slot }) => ($slot === 'A' ? 'left' : 'right')};
`;

const CenterBlock = styled.View`
  flex: 1;
  align-items: center;
  gap: 2px;
`;

const LabelRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const MetricLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 12px;
  text-align: center;
`;

const SubLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
`;

const DiffPill = styled.View<{ $isTie: boolean }>`
  padding: 2px 6px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme, $isTie }) =>
    $isTie ? theme.colors.goldBadgeBg : theme.colors.surfaceContainerHigh};
`;

const DiffText = styled.Text<{ $isTie: boolean }>`
  color: ${({ theme, $isTie }) =>
    $isTie ? theme.colors.goldBadgeText : theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const BarsContainer = styled.View`
  flex-direction: row;
  gap: 4px;
  height: 8px;
`;

const BarTrack = styled.View<{ $side: 'left' | 'right' }>`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
  border-top-left-radius: ${({ $side }) => ($side === 'left' ? 999 : 0)}px;
  border-bottom-left-radius: ${({ $side }) => ($side === 'left' ? 999 : 0)}px;
  border-top-right-radius: ${({ $side }) => ($side === 'right' ? 999 : 0)}px;
  border-bottom-right-radius: ${({ $side }) => ($side === 'right' ? 999 : 0)}px;
  overflow: hidden;
  align-items: ${({ $side }) => ($side === 'left' ? 'flex-end' : 'flex-start')};
`;

const BarFill = styled.View<{
  $width: number;
  $slot: 'A' | 'B';
  $isWinner: boolean;
}>`
  width: ${({ $width }) => $width}%;
  height: 100%;
  background-color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  opacity: ${({ $isWinner }) => ($isWinner ? 1 : 0.45)};
  border-radius: 999px;
`;

const MissingRow = styled.View`
  align-items: flex-end;
`;

const MissingBadge = styled.View`
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme }) => theme.colors.contextualAlert};
`;

const MissingText = styled.Text`
  color: ${({ theme }) => theme.colors.onContextualAlert};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

export function HeadToHeadBar({ row }: HeadToHeadBarProps) {
  const isTie = row.winner === 'tie';
  const winA = row.winner === 'A' || isTie;
  const winB = row.winner === 'B' || isTie;

  return (
    <Wrapper>
      <TopRow>
        <ValueText
          $highlight={winA}
          $slot="A"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {row.formattedA}
        </ValueText>

        <CenterBlock>
          <LabelRow>
            <MetricLabel>{row.label}</MetricLabel>
            {isTie ? (
              <DiffPill $isTie>
                <DiffText $isTie>Empate</DiffText>
              </DiffPill>
            ) : row.formattedDiff ? (
              <DiffPill $isTie={false}>
                <DiffText $isTie={false} style={{ fontVariant: ['tabular-nums'] }}>
                  {row.formattedDiff}
                </DiffText>
              </DiffPill>
            ) : null}
          </LabelRow>
          {row.contextLabel ? (
            <SubLabel>{row.contextLabel}</SubLabel>
          ) : !row.higherIsBetter ? (
            <SubLabel>Menor é melhor</SubLabel>
          ) : null}
        </CenterBlock>

        <ValueText
          $highlight={winB}
          $slot="B"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {row.formattedB}
        </ValueText>
      </TopRow>

      {row.isComparable && row.barWidthA !== null && row.barWidthB !== null ? (
        <BarsContainer>
          <BarTrack $side="left">
            <BarFill $width={row.barWidthA} $slot="A" $isWinner={winA} />
          </BarTrack>
          <BarTrack $side="right">
            <BarFill $width={row.barWidthB} $slot="B" $isWinner={winB} />
          </BarTrack>
        </BarsContainer>
      ) : (
        <MissingRow>
          <MissingBadge>
            <MissingText>
              {row.nullReasonA === 'no_minutes' || row.nullReasonB === 'no_minutes'
                ? 'Sem registro de minutagem'
                : 'Sem registro histórico'}
            </MissingText>
          </MissingBadge>
        </MissingRow>
      )}
    </Wrapper>
  );
}