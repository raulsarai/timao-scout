import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { getPlayerWithCatalogData } from '@/features/catalog/catalogSelectors';
import { useCatalogSync } from '@/features/catalog/useCatalogSync';
import { formatMetricValue } from '@/features/comparison/formatters';
import { useDuelStore } from '@/store/useDuelStore';

const SafeContainer = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const TopBar = styled.View`
  padding: 8px 16px;
  flex-direction: row;
  align-items: center;
`;

const BackButton = styled.Pressable`
  min-width: 44px;
  min-height: 44px;
  justify-content: center;
`;

const BackText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

const Content = styled.View`
  padding: ${({ theme }) => theme.spacing.lg}px;
  padding-bottom: 40px;
`;

const Hero = styled.View`
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

const Name = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 24px;
  margin-top: 12px;
  text-align: center;
`;

const Role = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  margin-top: 4px;
`;

const Bio = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  text-align: center;
  margin-top: 10px;
  line-height: 19px;
`;

const KpiRow = styled.View`
  flex-direction: row;
  gap: 8px;
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

const KpiCard = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 12px;
  align-items: center;
`;

const KpiValue = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 20px;
`;

const KpiLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  margin-top: 2px;
`;

const SectionTitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
  margin-bottom: 10px;
`;

const HonorItem = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 12px;
  margin-bottom: 8px;
  flex-direction: row;
  justify-content: space-between;
`;

const HonorTitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 13px;
  flex: 1;
`;

const HonorYear = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 13px;
`;

const ActionsRow = styled.View`
  flex-direction: row;
  gap: 10px;
  margin-top: ${({ theme }) => theme.spacing.lg}px;
`;

const ActionButton = styled.Pressable<{ $gold?: boolean }>`
  flex: 1;
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme, $gold }) =>
    $gold ? theme.colors.goldBadgeBg : theme.colors.surfaceContainerHigh};
  border-width: 1px;
  border-color: ${({ theme, $gold }) =>
    $gold ? theme.colors.playerB : theme.colors.playerA};
  align-items: center;
  justify-content: center;
`;

const ActionText = styled.Text<{ $gold?: boolean }>`
  color: ${({ theme, $gold }) =>
    $gold ? theme.colors.goldBadgeText : theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 13px;
`;

export default function PlayerProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { bundle } = useCatalogSync();
  const { setSlotA, setSlotB } = useDuelStore();

  const data = useMemo(
    () => (bundle && id ? getPlayerWithCatalogData(bundle, id) : null),
    [bundle, id]
  );

  if (!data) {
    return (
      <SafeContainer>
        <TopBar>
          <BackButton onPress={() => router.back()}>
            <BackText>← Voltar</BackText>
          </BackButton>
        </TopBar>
      </SafeContainer>
    );
  }

  const { player, careerStats, honors } = data;
  const thirdKpiLabel = player.position === 'GK' ? 'Clean Sheets' : 'Gols';
  const thirdKpiValue =
    player.position === 'GK'
      ? formatMetricValue(careerStats?.clean_sheets ?? null, 0, null)
      : formatMetricValue(careerStats?.goals ?? null, 0, null);

  return (
    <SafeContainer edges={['top']}>
      <TopBar>
        <BackButton onPress={() => router.back()}>
          <BackText>← Voltar</BackText>
        </BackButton>
      </TopBar>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Content>
          <Hero>
            <PlayerAvatar shirtNumber={player.shirt_number} slot="A" size={72} />
            <Name>{player.nickname ?? player.name}</Name>
            <Role>
              {player.detailed_position ?? player.position}
              {player.is_current ? ' • Elenco Atual' : ''}
            </Role>
            {player.bio_short ? <Bio>{player.bio_short}</Bio> : null}
          </Hero>

          <KpiRow>
            <KpiCard>
              <KpiValue style={{ fontVariant: ['tabular-nums'] }}>
                {formatMetricValue(careerStats?.matches ?? null, 0, null)}
              </KpiValue>
              <KpiLabel>Jogos</KpiLabel>
            </KpiCard>
            <KpiCard>
              <KpiValue style={{ fontVariant: ['tabular-nums'] }}>
                {honors.length}
              </KpiValue>
              <KpiLabel>Títulos</KpiLabel>
            </KpiCard>
            <KpiCard>
              <KpiValue style={{ fontVariant: ['tabular-nums'] }}>
                {thirdKpiValue}
              </KpiValue>
              <KpiLabel>{thirdKpiLabel}</KpiLabel>
            </KpiCard>
          </KpiRow>

          <SectionTitle>Títulos no Timão ({honors.length})</SectionTitle>
          {honors.map((honor) => (
            <HonorItem key={honor.id}>
              <HonorTitle>{honor.title}</HonorTitle>
              <HonorYear>{honor.year}</HonorYear>
            </HonorItem>
          ))}

          <ActionsRow>
            <ActionButton
              onPress={() => {
                setSlotA(player.id);
                router.navigate('/(tabs)');
              }}
            >
              <ActionText>Enviar p/ Slot A</ActionText>
            </ActionButton>
            <ActionButton
              $gold
              onPress={() => {
                setSlotB(player.id);
                router.navigate('/(tabs)');
              }}
            >
              <ActionText $gold>Enviar p/ Slot B</ActionText>
            </ActionButton>
          </ActionsRow>
        </Content>
      </ScrollView>
    </SafeContainer>
  );
}