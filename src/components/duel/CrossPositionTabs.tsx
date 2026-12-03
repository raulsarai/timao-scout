import styled from 'styled-components/native';
import { CrossPositionTab } from '@/store/useDuelStore';

interface CrossPositionTabsProps {
  value: CrossPositionTab;
  onChange: (tab: CrossPositionTab) => void;
}

const TABS: { key: CrossPositionTab; label: string }[] = [
  { key: 'club_impact', label: 'Impacto' },
  { key: 'role_scout', label: 'Por Papel' },
  { key: 'direct_versus', label: 'Versus' },
];

const Row = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding: 4px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  margin-vertical: ${({ theme }) => theme.spacing.md}px;
`;

const TabButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  min-height: 44px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.goldBadgeBg : 'transparent'};
  border-width: 1px;
  border-color: ${({ theme, $active }) =>
    $active ? theme.colors.playerB : 'transparent'};
  align-items: center;
  justify-content: center;
`;

const TabLabel = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.goldBadgeText : theme.colors.onSurfaceVariant};
  font-family: ${({ theme, $active }) =>
    $active ? theme.fonts.bodySemiBold : theme.fonts.bodyMedium};
  font-size: 13px;
`;

export function CrossPositionTabs({ value, onChange }: CrossPositionTabsProps) {
  return (
    <Row>
      {TABS.map((tab) => {
        const active = value === tab.key;
        return (
          <TabButton
            key={tab.key}
            $active={active}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <TabLabel $active={active}>{tab.label}</TabLabel>
          </TabButton>
        );
      })}
    </Row>
  );
}