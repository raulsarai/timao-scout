import { Modal, ScrollView } from 'react-native';
import styled from 'styled-components/native';
import { ComparisonResult, DeterministicBadge } from '@/features/comparison/types';

interface CriteriaSourcesSheetProps {
  visible: boolean;
  selectedBadge: DeterministicBadge | null;
  sources: ComparisonResult['sources'];
  onClose: () => void;
}

const Backdrop = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.72);
  justify-content: flex-end;
`;

const Sheet = styled.View`
  height: 55%;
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

const Block = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const BlockTitle = styled.Text`
  color: ${({ theme }) => theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 13px;
  margin-bottom: 4px;
`;

const BlockText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  line-height: 19px;
`;

export function CriteriaSourcesSheet({
  visible,
  selectedBadge,
  sources,
  onClose,
}: CriteriaSourcesSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Backdrop>
        <Sheet>
          <HeaderRow>
            <Title>Critérios e Fontes</Title>
            <CloseButton onPress={onClose} accessibilityRole="button">
              <CloseText>Fechar</CloseText>
            </CloseButton>
          </HeaderRow>

          <ScrollView showsVerticalScrollIndicator={false}>
            {selectedBadge ? (
              <Block>
                <BlockTitle>Regra do selo: {selectedBadge.label}</BlockTitle>
                <BlockText>{selectedBadge.ruleDescription}</BlockText>
              </Block>
            ) : null}

            <Block>
              <BlockTitle>Normalização do Radar (0–100)</BlockTitle>
              <BlockText>
                Cada eixo individual é normalizado entre o mínimo (0) e o máximo (100) dos atletas
                da mesma posição na base. Métricas em que menor é melhor têm escala invertida.
                Títulos e aproveitamento coletivo nunca entram no radar.
              </BlockText>
            </Block>

            <Block>
              <BlockTitle>Legenda do traço (—)</BlockTitle>
              <BlockText>
                O símbolo — indica ausência de registro histórico confiável (NULL). O app nunca
                converte dado ausente em zero.
              </BlockText>
            </Block>

            <Block>
              <BlockTitle>Fontes curadas</BlockTitle>
              <BlockText>
                Jogador A: {sources.sourceA} ({sources.completenessA === 'complete' ? 'Base completa' : 'Base parcial'}){'\n'}
                Jogador B: {sources.sourceB} ({sources.completenessB === 'complete' ? 'Base completa' : 'Base parcial'})
              </BlockText>
            </Block>
          </ScrollView>
        </Sheet>
      </Backdrop>
    </Modal>
  );
}