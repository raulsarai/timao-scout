import { useMemo, useState } from 'react';
import { FlatList, Modal } from 'react-native';
import styled from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { Player, PlayerStint, Position } from '@/features/catalog/schemas';
import { filterPlayers } from '@/features/players/filterPlayers';

interface PlayerSelectorSheetProps {
  visible: boolean;
  slot: 'A' | 'B';
  otherSlotPlayerId: string | null;
  players: Player[];
  stints: PlayerStint[];
  onSelect: (playerId: string) => void;
  onClose: () => void;
}

const POSITIONS: { key: Position | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: 'GK', label: 'GK' },
  { key: 'DF', label: 'DF' },
  { key: 'MF', label: 'MF' },
  { key: 'FW', label: 'FW' },
];

const Backdrop = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.72);
  justify-content: flex-end;
`;

const Sheet = styled.View`
  height: 85%;
  background-color: ${({ theme }) => theme.colors.surface};
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  border-top-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.lg}px;
`;

const HeaderRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 18px;
`;

const CloseButton = styled.Pressable`
  min-width: 44px;
  min-height: 44px;
  align-items: flex-end;
  justify-content: center;
`;

const CloseText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

const SearchInput = styled.TextInput.attrs(({ theme }) => ({
  placeholderTextColor: theme.colors.onSurfaceVariant,
}))`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  border-radius: ${({ theme }) => theme.radii.md}px;
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  padding: 12px 14px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const ChipsRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const Chip = styled.Pressable<{ $active: boolean; $gold?: boolean }>`
  min-height: 36px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme, $active, $gold }) => {
    if (!$active) return theme.colors.surfaceContainer;
    return $gold ? theme.colors.goldBadgeBg : theme.colors.surfaceContainerHigh;
  }};
  border-width: 1px;
  border-color: ${({ theme, $active, $gold }) => {
    if (!$active) return theme.colors.outline;
    return $gold ? theme.colors.playerB : theme.colors.playerA;
  }};
  justify-content: center;
`;

const ChipText = styled.Text<{ $active: boolean; $gold?: boolean }>`
  color: ${({ theme, $active, $gold }) => {
    if (!$active) return theme.colors.onSurfaceVariant;
    return $gold ? theme.colors.goldBadgeText : theme.colors.onSurface;
  }};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 12px;
`;

const PlayerRow = styled.Pressable<{ $disabled: boolean }>`
  flex-direction: row;
  align-items: center;
  padding: 12px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  margin-bottom: 8px;
  opacity: ${({ $disabled }) => ($disabled ? 0.45 : 1)};
`;

const PlayerInfo = styled.View`
  flex: 1;
  margin-left: 12px;
`;

const PlayerName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const PlayerMeta = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  margin-top: 2px;
`;

const LockedTag = styled.Text`
  color: ${({ theme }) => theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const EmptyBox = styled.View`
  align-items: center;
  padding: 32px 16px;
`;

const EmptyText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  text-align: center;
  margin-bottom: 16px;
`;

const ResetButton = styled.Pressable`
  min-height: 48px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outlineStrong};
  align-items: center;
  justify-content: center;
`;

const ResetText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

export function PlayerSelectorSheet({
  visible,
  slot,
  otherSlotPlayerId,
  players,
  stints,
  onSelect,
  onClose,
}: PlayerSelectorSheetProps) {
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<Position | 'ALL'>('ALL');
  const [onlyCurrent, setOnlyCurrent] = useState(false);

  const filtered = useMemo(
    () =>
      filterPlayers(players, stints, {
        search,
        position,
        onlyCurrent,
        periodStart: null,
        periodEnd: null,
      }),
    [players, stints, search, position, onlyCurrent]
  );

  const otherSlotLabel = slot === 'A' ? 'B' : 'A';

  const handleClear = () => {
    setSearch('');
    setPosition('ALL');
    setOnlyCurrent(false);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Backdrop>
        <Sheet>
          <HeaderRow>
            <Title>Trocar Jogador {slot}</Title>
            <CloseButton onPress={onClose} accessibilityRole="button">
              <CloseText>Fechar</CloseText>
            </CloseButton>
          </HeaderRow>

          <SearchInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por nome, apelido ou ano..."
            returnKeyType="search"
          />

          <ChipsRow>
            {POSITIONS.map((item) => (
              <Chip
                key={item.key}
                $active={position === item.key}
                onPress={() => setPosition(item.key)}
              >
                <ChipText $active={position === item.key}>{item.label}</ChipText>
              </Chip>
            ))}
            <Chip
              $active={onlyCurrent}
              $gold
              onPress={() => setOnlyCurrent((prev) => !prev)}
            >
              <ChipText $active={onlyCurrent} $gold>
                Elenco Atual
              </ChipText>
            </Chip>
          </ChipsRow>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyBox>
                <EmptyText>Nenhum jogador encontrado para estes filtros</EmptyText>
                <ResetButton onPress={handleClear}>
                  <ResetText>Limpar filtros</ResetText>
                </ResetButton>
              </EmptyBox>
            }
            renderItem={({ item }) => {
              const isLocked = item.id === otherSlotPlayerId;
              return (
                <PlayerRow
                  $disabled={isLocked}
                  disabled={isLocked}
                  onPress={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                >
                  <PlayerAvatar shirtNumber={item.shirt_number} slot={slot} size={42} />
                  <PlayerInfo>
                    <PlayerName>{item.nickname ?? item.name}</PlayerName>
                    <PlayerMeta>
                      {item.detailed_position ?? item.position}
                      {item.is_current ? ' • Elenco Atual' : ''}
                    </PlayerMeta>
                  </PlayerInfo>
                  {isLocked ? (
                    <LockedTag>Já no duelo ({otherSlotLabel})</LockedTag>
                  ) : null}
                </PlayerRow>
              );
            }}
          />
        </Sheet>
      </Backdrop>
    </Modal>
  );
}