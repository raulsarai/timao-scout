import { Ionicons } from '@expo/vector-icons';
import styled, { useTheme } from 'styled-components/native';
import { ComparisonScale } from '@/features/catalog/schemas';

interface StatScaleTabsProps {
  value: ComparisonScale;
  onChange: (scale: ComparisonScale) => void;
}

const OPTIONS: { key: ComparisonScale; label: string }[] = [
  { key: 'absolute', label: 'Totais' },
  { key: 'perMatch', label: 'Por Jogo' },
  { key: 'per90', label: "Por 90'" },
];

const Wrapper = styled.View`
  gap: 6px;
  margin-vertical: ${({ theme }) => theme.spacing.md}px;
`;

const Row = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.pill}px;
  padding: 4px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  gap: 4px;
`;

const TabButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  min-height: 44px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary : 'transparent'};
  align-items: center;
  justify-content: center;
`;

const TabLabel = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.onPrimary : theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 12px;
`;

const HintPill = styled.View`
  align-self: center;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
`;

const HintText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

export function StatScaleTabs({ value, onChange }: StatScaleTabsProps) {
  const theme = useTheme();

  return (
    <Wrapper>
      <Row>
        {OPTIONS.map((option) => {
          const active = value === option.key;
          return (
            <TabButton
              key={option.key}
              $active={active}
              onPress={() => onChange(option.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <TabLabel $active={active}>{option.label}</TabLabel>
            </TabButton>
          );
        })}
      </Row>

      {value === 'perMatch' ? (
        <HintPill>
          <Ionicons name="funnel-outline" size={12} color={theme.colors.secondary} />
          <HintText>Amostra mínima: 20 jogos</HintText>
        </HintPill>
      ) : null}

      {value === 'per90' ? (
        <HintPill>
          <Ionicons name="timer-outline" size={12} color={theme.colors.secondary} />
          <HintText>Normalizado a cada 90 min • Amostra mín.: 1.800 min</HintText>
        </HintPill>
      ) : null}
    </Wrapper>
  );
}