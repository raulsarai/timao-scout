import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { DataSourcePill } from '@/components/common/DataSourcePill';
import { ComparisonRadar } from '@/components/duel/ComparisonRadar';
import { CrossPositionSection } from '@/components/duel/CrossPositionSection';
import { CrossPositionTabs } from '@/components/duel/CrossPositionTabs';
import { HeadToHeadBar } from '@/components/duel/HeadToHeadBar';
import { InsightBadge } from '@/components/duel/InsightBadge';
import { PlayerDuelCard } from '@/components/duel/PlayerDuelCard';
import { StatScaleTabs } from '@/components/duel/StatScaleTabs';
import { TitlesComparisonCard } from '@/components/duel/TitlesComparisonCard';
import { CriteriaSourcesSheet } from '@/components/sheets/CriteriaSourcesSheet';
import { PlayerSelectorSheet } from '@/components/sheets/PlayerSelectorSheet';
import { SeasonScopeSheet } from '@/components/sheets/SeasonScopeSheet';
import { getPlayerWithCatalogData } from '@/features/catalog/catalogSelectors';
import { useCatalogSync } from '@/features/catalog/useCatalogSync';
import { buildComparison } from '@/features/comparison/buildComparison';
import { DeterministicBadge } from '@/features/comparison/types';
import { useDuelStore } from '@/store/useDuelStore';
import { useSavedDuelsStore } from '@/store/useSavedDuelsStore';
import { DuelSummaryCard } from '@/components/duel/DuelSummaryCard';

const SafeContainer = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const Content = styled.View`
  padding: ${({ theme }) => theme.spacing.lg}px;
  padding-bottom: 92px;
`;

const CardsWrapper = styled.View`
  position: relative;
  flex-direction: row;
  align-items: stretch;
  gap: 12px;
`;

const VsBadge = styled.View`
  position: absolute;
  left: 50%;
  top: 50%;
  margin-left: -18px;
  margin-top: -18px;
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outlineStrong};
  align-items: center;
  justify-content: center;
  z-index: 10;
`;

const VsLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
  letter-spacing: 0.6px;
`;

const ContextBanner = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
  background-color: ${({ theme }) => theme.colors.contextualAlert};
  border-radius: ${({ theme }) => theme.radii.default}px;
  padding: 10px 12px;
  margin-top: ${({ theme }) => theme.spacing.md}px;
`;

const ContextText = styled.Text`
  flex: 1;
  color: ${({ theme }) => theme.colors.onContextualAlert};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  line-height: 16px;
`;

const HybridCta = styled.Pressable`
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.primary};
`;

const HybridCtaText = styled.Text`
  color: ${({ theme }) => theme.colors.onPrimary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const BadgesCard = styled.View`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: 12px;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const BadgesTitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const BadgesSub = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
`;

const BadgeGroup = styled.View<{ $bordered?: boolean }>`
  gap: 8px;
  padding-top: ${({ $bordered }) => ($bordered ? 10 : 0)}px;
  border-top-width: ${({ $bordered }) => ($bordered ? 1 : 0)}px;
  border-top-color: ${({ theme }) => theme.colors.outline};
`;

const GroupHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const GroupDot = styled.View<{ $slot: 'A' | 'B' }>`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
`;

const GroupName = styled.Text<{ $slot: 'A' | 'B' }>`
  color: ${({ theme, $slot }) =>
    $slot === 'A' ? theme.colors.primary : theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const BadgesWrap = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const SourceFooterPill = styled.Pressable`
  align-self: center;
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const SourceFooterText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const FixedBottomBar = styled.View`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12px;
  padding-horizontal: ${({ theme }) => theme.spacing.lg}px;
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const SaveIconButton = styled.Pressable<{ $saved: boolean }>`
  width: 48px;
  height: 48px;
  border-radius: 24px;
  background-color: ${({ theme, $saved }) =>
    $saved ? theme.colors.goldBadgeBg : theme.colors.surfaceContainerHigh};
  border-width: 1px;
  border-color: ${({ theme, $saved }) =>
    $saved ? theme.colors.secondary : theme.colors.outlineStrong};
  align-items: center;
  justify-content: center;
`;

const PrimaryShareCta = styled.Pressable`
  flex: 1;
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.primary};
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const PrimaryShareText = styled.Text`
  color: ${({ theme }) => theme.colors.onPrimary};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

const CenterBox = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const InfoText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  text-align: center;
  margin-top: 12px;
`;

export default function ArenaScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { bundle, isLoading, isOffline, syncError } = useCatalogSync();
  const {
    playerAId,
    playerBId,
    scale,
    scopeA,
    scopeB,
    crossPositionTab,
    setSlotA,
    setSlotB,
    setScale,
    setScopeA,
    setScopeB,
    setCrossPositionTab,
    loadDuel,
  } = useDuelStore();
  const { saveDuel, isDuelSaved } = useSavedDuelsStore();

  const [playerSheetSlot, setPlayerSheetSlot] = useState<'A' | 'B' | null>(null);
  const [scopeSheetSlot, setScopeSheetSlot] = useState<'A' | 'B' | null>(null);
  const [criteriaVisible, setCriteriaVisible] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<DeterministicBadge | null>(null);

  useEffect(() => {
    if (!bundle || (playerAId && playerBId)) {
      return;
    }
    const firstDuel = bundle.curatedDuels[0];
    if (firstDuel) {
      loadDuel({
        playerAId: firstDuel.player_a_id,
        playerBId: firstDuel.player_b_id,
      });
    }
  }, [bundle, playerAId, playerBId, loadDuel]);

  const playerAData = useMemo(
    () => (bundle && playerAId ? getPlayerWithCatalogData(bundle, playerAId) : null),
    [bundle, playerAId]
  );

  const playerBData = useMemo(
    () => (bundle && playerBId ? getPlayerWithCatalogData(bundle, playerBId) : null),
    [bundle, playerBId]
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

  if (isLoading || !bundle || !playerAData || !playerBData || !comparison) {
    return (
      <SafeContainer>
        <CenterBox>
          <ActivityIndicator size="large" color={theme.colors.secondary} />
          <InfoText>{syncError ?? 'Carregando base do Timão Scout...'}</InfoText>
        </CenterBox>
      </SafeContainer>
    );
  }

  const nameA = playerAData.player.nickname ?? playerAData.player.name;
  const nameB = playerBData.player.nickname ?? playerBData.player.name;
  const seasonsA = playerAData.seasonStats.map((s) => s.season);
  const seasonsB = playerBData.seasonStats.map((s) => s.season);
  const duelSaved = isDuelSaved(
    playerAData.player.slug,
    playerBData.player.slug,
    scopeA,
    scopeB
  );

  const badgesA = comparison.badges.filter((b) => b.playerSlot === 'A');
  const badgesB = comparison.badges.filter((b) => b.playerSlot === 'B');
  const isBothSeason = scopeA !== 'career' && scopeB !== 'career';

  return (
    <SafeContainer edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Content>
          <DataSourcePill
            isOffline={isOffline}
            updatedAt={bundle.metadata.updated_at}
          />

          <CardsWrapper>
            <PlayerDuelCard
              player={playerAData.player}
              stints={playerAData.stints}
              slot="A"
              scope={scopeA}
              onPressChangePlayer={() => setPlayerSheetSlot('A')}
              onPressChangeScope={() => setScopeSheetSlot('A')}
            />
            <VsBadge pointerEvents="none">
              <VsLabel>VS</VsLabel>
            </VsBadge>
            <PlayerDuelCard
              player={playerBData.player}
              stints={playerBData.stints}
              slot="B"
              scope={scopeB}
              onPressChangePlayer={() => setPlayerSheetSlot('B')}
              onPressChangeScope={() => setScopeSheetSlot('B')}
            />
          </CardsWrapper>

          {isBothSeason ? (
            <ContextBanner>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={theme.colors.secondary}
              />
              <ContextText>
                Comparando recortes específicos de temporada ({scopeA} vs {scopeB})
              </ContextText>
            </ContextBanner>
          ) : null}

          {comparison.isHybridScope ? (
            <ContextBanner>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={theme.colors.secondary}
              />
              <ContextText>
                Comparando recortes diferentes (Carreira vs. Temporada).
              </ContextText>
              {comparison.showHybridRadarWarning ? (
                <HybridCta onPress={() => setScale('perMatch')}>
                  <HybridCtaText>Por Jogo</HybridCtaText>
                </HybridCta>
              ) : null}
            </ContextBanner>
          ) : null}

          {comparison.mode === 'same_position' ? (
            <StatScaleTabs value={scale} onChange={setScale} />
          ) : (
            <>
              <ContextBanner>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color={theme.colors.secondary}
                />
                <ContextText>
                  Posições diferentes — comparação contextual, sem radar direto.
                </ContextText>
              </ContextBanner>
              <CrossPositionTabs
                value={crossPositionTab}
                onChange={setCrossPositionTab}
              />
            </>
          )}

          {comparison.sampleWarning ? (
            <ContextBanner style={{ marginTop: 0, marginBottom: 12 }}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={theme.colors.secondary}
              />
              <ContextText>{comparison.sampleWarning}</ContextText>
            </ContextBanner>
          ) : null}

          {comparison.mode === 'same_position' ? (
            <DuelSummaryCard
              nameA={nameA}
              nameB={nameB}
              metrics={comparison.summary.headlineMetrics}
            />
          ) : null}

          {comparison.radar.isVisible ? (
            <ComparisonRadar
              axes={comparison.radar.axes}
              nameA={nameA}
              nameB={nameB}
              title={
                isBothSeason
                  ? `Radar de Temporada (${scopeA} x ${scopeB})`
                  : scale === 'per90'
                    ? "Eficiência por 90' (0–100)"
                    : 'Radar Individual (0–100)'
              }
              accessibilitySummary={comparison.radar.accessibilitySummary}
              onPressInfo={() => {
                setSelectedBadge(null);
                setCriteriaVisible(true);
              }}
            />
          ) : null}

          {comparison.mode === 'same_position' ? (
            comparison.headToHeadRows
              .slice(0, 8)
              .map((row) => <HeadToHeadBar key={row.metricKey} row={row} />)
          ) : comparison.crossPositionData ? (
            <CrossPositionSection
              activeTab={crossPositionTab}
              data={comparison.crossPositionData}
              nameA={nameA}
              nameB={nameB}
              positionA={playerAData.player.position}
              positionB={playerBData.player.position}
            />
          ) : null}

          {comparison.mode === 'same_position' ? (
            <TitlesComparisonCard
              countA={comparison.titlesComparison.countA}
              countB={comparison.titlesComparison.countB}
              nameA={nameA}
              nameB={nameB}
              onPressViewTitles={() => router.push(`/players/${playerAData.player.id}`)}
            />
          ) : null}

          {comparison.badges.length > 0 ? (
            <BadgesCard>
              <BadgeGroup>
                <BadgesTitle>Destaques do Duelo</BadgesTitle>
                <BadgesSub>Toque no selo para ver o critério</BadgesSub>
              </BadgeGroup>

              {badgesA.length > 0 ? (
                <BadgeGroup>
                  <GroupHeader>
                    <GroupDot $slot="A" />
                    <GroupName $slot="A">{nameA}</GroupName>
                  </GroupHeader>
                  <BadgesWrap>
                    {badgesA.map((badge) => (
                      <InsightBadge
                        key={badge.id}
                        badge={badge}
                        onPress={(b) => {
                          setSelectedBadge(b);
                          setCriteriaVisible(true);
                        }}
                      />
                    ))}
                  </BadgesWrap>
                </BadgeGroup>
              ) : null}

              {badgesB.length > 0 ? (
                <BadgeGroup $bordered={badgesA.length > 0}>
                  <GroupHeader>
                    <GroupDot $slot="B" />
                    <GroupName $slot="B">{nameB}</GroupName>
                  </GroupHeader>
                  <BadgesWrap>
                    {badgesB.map((badge) => (
                      <InsightBadge
                        key={badge.id}
                        badge={badge}
                        onPress={(b) => {
                          setSelectedBadge(b);
                          setCriteriaVisible(true);
                        }}
                      />
                    ))}
                  </BadgesWrap>
                </BadgeGroup>
              ) : null}
            </BadgesCard>
          ) : null}

          <SourceFooterPill
            onPress={() => {
              setSelectedBadge(null);
              setCriteriaVisible(true);
            }}
          >
            <Ionicons
              name="checkmark-done-circle"
              size={15}
              color={theme.colors.secondary}
            />
            <SourceFooterText>
              Fonte: Base Histórica Curada • Ver critérios
            </SourceFooterText>
          </SourceFooterPill>
        </Content>
      </ScrollView>

      <FixedBottomBar>
        <SaveIconButton
          $saved={duelSaved}
          accessibilityRole="button"
          accessibilityLabel={duelSaved ? 'Duelo salvo' : 'Salvar duelo'}
          onPress={() =>
            saveDuel({
              playerASlug: playerAData.player.slug,
              playerBSlug: playerBData.player.slug,
              scale,
              scopeA,
              scopeB,
            })
          }
        >
          <Ionicons
            name={duelSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={duelSaved ? theme.colors.secondary : theme.colors.onSurface}
          />
        </SaveIconButton>

        <PrimaryShareCta onPress={() => router.push('/share-preview')}>
          <Ionicons
            name="share-social-outline"
            size={18}
            color={theme.colors.onPrimary}
          />
          <PrimaryShareText>Levar pro grupo</PrimaryShareText>
        </PrimaryShareCta>
      </FixedBottomBar>

      <PlayerSelectorSheet
        visible={playerSheetSlot !== null}
        slot={playerSheetSlot ?? 'A'}
        otherSlotPlayerId={playerSheetSlot === 'A' ? playerBId : playerAId}
        players={bundle.players}
        stints={bundle.stints}
        onSelect={(id) => {
          if (playerSheetSlot === 'A') {
            setSlotA(id);
          } else if (playerSheetSlot === 'B') {
            setSlotB(id);
          }
        }}
        onClose={() => setPlayerSheetSlot(null)}
      />

      <SeasonScopeSheet
        visible={scopeSheetSlot !== null}
        playerName={scopeSheetSlot === 'A' ? nameA : nameB}
        currentScope={scopeSheetSlot === 'A' ? scopeA : scopeB}
        availableSeasons={scopeSheetSlot === 'A' ? seasonsA : seasonsB}
        onSelect={(scope) => {
          if (scopeSheetSlot === 'A') {
            setScopeA(scope);
          } else if (scopeSheetSlot === 'B') {
            setScopeB(scope);
          }
        }}
        onClose={() => setScopeSheetSlot(null)}
      />

      <CriteriaSourcesSheet
        visible={criteriaVisible}
        selectedBadge={selectedBadge}
        sources={comparison.sources}
        onClose={() => setCriteriaVisible(false)}
      />
    </SafeContainer>
  );
}