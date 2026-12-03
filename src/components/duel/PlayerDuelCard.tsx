import { Ionicons } from '@expo/vector-icons';
import styled, { useTheme } from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { Player, PlayerStint, ScopeSelection } from '@/features/catalog/schemas';

interface PlayerDuelCardProps {
  player: Player;
  stints: PlayerStint[];
  slot: 'A' | 'B';
  scope: ScopeSelection;
  onPressChangePlayer: () => void;
  onPressChangeScope: () => void;
}

const Card = styled.View<{ $slot: 'A' | 'B' }>`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ $slot }) =>
    $slot === 'A' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(212, 175, 55, 0.4)'};
  padding: ${({ theme }) => theme.spacing.md}px;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

const TopButton = styled.Pressable`
  gap: 4px;
`;

const AvatarRow = styled.View<{ $reverse: boolean }>`
  flex-direction: ${({ $reverse }) => ($reverse ? 'row-reverse' : 'row')};
  align-items: flex-start;
  justify-content: space-between;
  gap: 4px;
`;

const SwapPill = styled.View`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
`;

const SwapText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const NameRow = styled.View<{ $reverse: boolean }>`
  flex-direction: ${({ $reverse }) => ($reverse ? 'row-reverse' : 'row')};
  align-items: center;
  gap: 5px;
  padding-top: 4px;
`;

const SlotDot = styled.View<{ $slot: 'A' | 'B' }>`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
`;

const Name = styled.Text<{ $alignRight: boolean }>`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  flex-shrink: 1;
  text-align: ${({ $alignRight }) => ($alignRight ? 'right' : 'left')};
`;

const MetaText = styled.Text<{ $alignRight: boolean }>`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  text-align: ${({ $alignRight }) => ($alignRight ? 'right' : 'left')};
`;

const ScopeWrapper = styled.View`
  padding-top: 6px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.outline};
`;

const ScopeButton = styled.Pressable<{ $isSeason: boolean }>`
  min-height: 44px;
  padding: 0 8px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme, $isSeason }) =>
    $isSeason ? theme.colors.goldBadgeBg : theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme, $isSeason }) =>
    $isSeason ? 'rgba(212, 175, 55, 0.45)' : theme.colors.outline};
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;

const ScopeText = styled.Text<{ $isSeason: boolean }>`
  color: ${({ theme, $isSeason }) =>
    $isSeason ? theme.colors.goldBadgeText : theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

function formatStintRange(stints: PlayerStint[]): string {
  if (stints.length === 0) {
    return '';
  }
  const minYear = Math.min(...stints.map((s) => s.start_year));
  const hasActive = stints.some((s) => s.is_active || s.end_year === null);
  if (hasActive) {
    return `${minYear}–atual`;
  }
  const maxYear = Math.max(...stints.map((s) => s.end_year ?? s.start_year));
  return `${minYear}–${maxYear}`;
}

export function PlayerDuelCard({
  player,
  stints,
  slot,
  scope,
  onPressChangePlayer,
  onPressChangeScope,
}: PlayerDuelCardProps) {
  const theme = useTheme();
  const isB = slot === 'B';
  const isSeason = scope !== 'career';
  const displayName = player.nickname ?? player.name;
  const stintText = formatStintRange(stints);
  const subtitle = stintText ? `${player.position} • ${stintText}` : player.position;
  const scopeLabel = isSeason ? `Temp. ${scope} ▾` : 'Carreira ▾';

  return (
    <Card $slot={slot}>
      <TopButton
        onPress={onPressChangePlayer}
        accessibilityRole="button"
        accessibilityLabel={`Trocar jogador ${displayName}`}
      >
        <AvatarRow $reverse={isB}>
          <PlayerAvatar shirtNumber={player.shirt_number} slot={slot} size={48} />
          <SwapPill>
            <SwapText>Trocar ▾</SwapText>
          </SwapPill>
        </AvatarRow>

        <NameRow $reverse={isB}>
          <SlotDot $slot={slot} />
          <Name $alignRight={isB} numberOfLines={1}>
            {displayName}
          </Name>
        </NameRow>

        <MetaText $alignRight={isB} style={{ fontVariant: ['tabular-nums'] }}>
          {subtitle}
        </MetaText>
      </TopButton>

      <ScopeWrapper>
        <ScopeButton
          $isSeason={isSeason}
          onPress={onPressChangeScope}
          accessibilityRole="button"
          accessibilityLabel={`Selecionar recorte de temporada para ${displayName}`}
        >
          <Ionicons
            name="calendar-outline"
            size={14}
            color={theme.colors.secondary}
          />
          <ScopeText $isSeason={isSeason} style={{ fontVariant: ['tabular-nums'] }}>
            {scopeLabel}
          </ScopeText>
        </ScopeButton>
      </ScopeWrapper>
    </Card>
  );
}