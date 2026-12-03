import { ShareableDuelCard } from "@/components/duel/ShareableDuelCard";
import { getPlayerWithCatalogData } from "@/features/catalog/catalogSelectors";
import { useCatalogSync } from "@/features/catalog/useCatalogSync";
import { buildComparison } from "@/features/comparison/buildComparison";
import { captureAndShareDuelCard } from "@/features/duels/shareCard";
import { useDuelStore } from "@/store/useDuelStore";
import { useRouter } from "expo-router";
import { ComponentRef, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import styled from "styled-components/native";

const SafeContainer = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  padding: ${({ theme }) => theme.spacing.lg}px;
  justify-content: space-between;
`;

const TopBar = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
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

const PreviewWrapper = styled.View`
  flex: 1;
  justify-content: center;
  margin-vertical: 16px;
`;

const ShareButton = styled.Pressable`
  min-height: 52px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.playerB};
  align-items: center;
  justify-content: center;
`;

const ShareButtonText = styled.Text`
  color: ${({ theme }) => theme.colors.surface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

export default function SharePreviewScreen() {
  const router = useRouter();
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);

  const { bundle } = useCatalogSync();
  const { playerAId, playerBId, scale, scopeA, scopeB } = useDuelStore();

  const playerAData = useMemo(
    () =>
      bundle && playerAId ? getPlayerWithCatalogData(bundle, playerAId) : null,
    [bundle, playerAId],
  );

  const playerBData = useMemo(
    () =>
      bundle && playerBId ? getPlayerWithCatalogData(bundle, playerBId) : null,
    [bundle, playerBId],
  );

  const comparison = useMemo(() => {
    if (!bundle || !playerAData || !playerBData) {
      return null;
    }
    return buildComparison({
      playerA: playerAData,
      playerB: playerBData,
      scale,
      scopeA,
      scopeB,
      metricDefinitions: bundle.metricDefinitions,
      benchmarks: bundle.benchmarks,
    });
  }, [bundle, playerAData, playerBData, scale, scopeA, scopeB]);

  const handleShare = async () => {
    try {
      setSharing(true);
      await captureAndShareDuelCard(cardRef);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao compartilhar card.";
      Alert.alert("Compartilhamento", message);
    } finally {
      setSharing(false);
    }
  };

  if (!playerAData || !playerBData || !comparison) {
    return (
      <SafeContainer>
        <ActivityIndicator size="large" color="#D4AF37" />
      </SafeContainer>
    );
  }

  return (
    <SafeContainer edges={["top", "bottom"]}>
      <TopBar>
        <Title>Card do Duelo (4:5)</Title>
        <CloseButton onPress={() => router.back()}>
          <CloseText>Fechar</CloseText>
        </CloseButton>
      </TopBar>

      <PreviewWrapper>
        <View ref={cardRef} collapsable={false}>
          <ShareableDuelCard
            playerA={playerAData.player}
            playerB={playerBData.player}
            scopeA={scopeA}
            scopeB={scopeB}
            comparison={comparison}
          />
        </View>
      </PreviewWrapper>

      <ShareButton onPress={handleShare} disabled={sharing}>
        {sharing ? (
          <ActivityIndicator color="#0D0D0F" />
        ) : (
          <ShareButtonText>Compartilhar Duelo</ShareButtonText>
        )}
      </ShareButton>
    </SafeContainer>
  );
}
