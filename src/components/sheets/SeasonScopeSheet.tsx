import { Modal } from 'react-native';
import styled from 'styled-components/native';
import { ScopeSelection } from '@/features/catalog/schemas';

interface SeasonScopeSheetProps {
  visible: boolean;
  playerName: string;
  currentScope: ScopeSelection;
  availableSeasons: number[];
  onSelect: (scope: ScopeSelection) => void;
  onClose: () => void;
}

const Backdrop = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.72);
  justify-content: flex-end;
`;

const Sheet = styled.View`
  min-height: 45%;
  max-height: 60%;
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
  font-size: 17px;
  flex: 1;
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

const CareerButton = styled.Pressable<{ $active: boolean }>`
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.goldBadgeBg : theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme, $active }) =>
    $active ? theme.colors.playerB : theme.colors.outline};
  align-items: center;
  justify-content: center;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const CareerText = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.goldBadgeText : theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

const SectionLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 12px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const Grid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const SeasonChip = styled.Pressable<{ $active: boolean }>`
  width: 31%;
  min-height: 44px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.surfaceContainerHigh : theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme, $active }) =>
    $active ? theme.colors.playerA : theme.colors.outline};
  align-items: center;
  justify-content: center;
`;

const SeasonText = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.onSurface : theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
`;

const Note = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  margin-top: 8px;
`;

export function SeasonScopeSheet({
  visible,
  playerName,
  currentScope,
  availableSeasons,
  onSelect,
  onClose,
}: SeasonScopeSheetProps) {
  const sortedSeasons = [...availableSeasons].sort((a, b) => b - a);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Backdrop>
        <Sheet>
          <HeaderRow>
            <Title>Recorte: {playerName}</Title>
            <CloseButton onPress={onClose} accessibilityRole="button">
              <CloseText>Fechar</CloseText>
            </CloseButton>
          </HeaderRow>

          <CareerButton
            $active={currentScope === 'career'}
            onPress={() => {
              onSelect('career');
              onClose();
            }}
          >
            <CareerText $active={currentScope === 'career'}>
              Carreira Completa (Oficiais)
            </CareerText>
          </CareerButton>

          <SectionLabel>Temporadas disponíveis</SectionLabel>

          {sortedSeasons.length > 0 ? (
            <Grid>
              {sortedSeasons.map((year) => {
                const active = currentScope === year;
                return (
                  <SeasonChip
                    key={year}
                    $active={active}
                    onPress={() => {
                      onSelect(year);
                      onClose();
                    }}
                  >
                    <SeasonText $active={active}>{year}</SeasonText>
                  </SeasonChip>
                );
              })}
            </Grid>
          ) : (
            <Note>
              Este atleta possui apenas estatísticas consolidadas de carreira na base atual.
            </Note>
          )}
        </Sheet>
      </Backdrop>
    </Modal>
  );
}