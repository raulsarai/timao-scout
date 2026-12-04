import { PlayerAvatar } from "@/components/common/PlayerAvatar";
import { getPlayerHonorsCount } from "@/features/catalog/catalogSelectors";
import { PlayerStint, Position, StatRecord } from "@/features/catalog/schemas";
import { useCatalogSync } from "@/features/catalog/useCatalogSync";
import { formatMetricValue } from "@/features/comparison/formatters";
import {
  filterPlayers,
  formatPlayerStintPeriods,
} from "@/features/players/filterPlayers";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import styled from "styled-components/native";

const POSITIONS: { key: Position | "ALL"; label: string }[] = [
  { key: "ALL", label: "Todos" },
  { key: "GK", label: "GK" },
  { key: "DF", label: "DF" },
  { key: "MF", label: "MF" },
  { key: "FW", label: "FW" },
];

interface ClubRecordItem {
  key: string;
  label: string;
  value: string;
  detail: string;
  playerId: string;
  name: string;
}

const SafeContainer = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const Header = styled.View`
  padding: ${({ theme }) => theme.spacing.lg}px;
  padding-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 24px;
`;

const Subtitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  margin-top: 2px;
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
  margin-top: ${({ theme }) => theme.spacing.md}px;
`;

const SectionHeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin: ${({ theme }) => theme.spacing.md}px
    ${({ theme }) => theme.spacing.lg}px 8px;
`;

const SectionLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
`;

const SectionCounter = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
`;

const RecordCard = styled.Pressable`
  width: 174px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.goldBadgeBg};
  padding: 12px;
  margin-right: 10px;
  justify-content: space-between;
`;

const RecordBadge = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

const RecordValue = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 22px;
  margin-top: 4px;
`;

const RecordName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 13px;
  margin-top: 4px;
`;

const RecordDetail = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  margin-top: 2px;
`;

const ChipsRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  padding: 4px ${({ theme }) => theme.spacing.lg}px
    ${({ theme }) => theme.spacing.md}px;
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

const PlayerGridCard = styled.Pressable`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: 14px;
  align-items: center;
  margin-bottom: 10px;
`;

const PlayerName = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
  margin-top: 10px;
  text-align: center;
`;

const PlayerMeta = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  margin-top: 2px;
`;

const PlayerPeriod = styled.Text`
  color: ${({ theme }) => theme.colors.secondary};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 11px;
  margin-top: 4px;
  text-align: center;
`;

const CenterBox = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 24px;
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
  align-items: center;
  justify-content: center;
`;

const ResetText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 14px;
`;

export default function AlmanaqueScreen() {
  const router = useRouter();
  const { bundle, isLoading } = useCatalogSync();
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState<Position | "ALL">("ALL");
  const [onlyCurrent, setOnlyCurrent] = useState(false);

  const stintsByPlayer = useMemo(() => {
    const map = new Map<string, PlayerStint[]>();
    if (!bundle) return map;
    for (const stint of bundle.stints) {
      const current = map.get(stint.player_id) ?? [];
      current.push(stint);
      map.set(stint.player_id, current);
    }
    return map;
  }, [bundle]);

  const filteredPlayers = useMemo(() => {
    if (!bundle) return [];
    return filterPlayers(bundle.players, bundle.stints, {
      search,
      position,
      onlyCurrent,
      periodStart: null,
      periodEnd: null,
    });
  }, [bundle, search, position, onlyCurrent]);

  const records = useMemo(() => {
    if (!bundle) return [];

    const playerMap = new Map(bundle.players.map((p) => [p.id, p]));
    const list: ClubRecordItem[] = [];

    const addCareerMax = (params: {
      key: string;
      label: string;
      getValue: (s: StatRecord) => number | null;
      formatValue: (v: number) => string;
      getDetail: (s: StatRecord) => string;
      minMatches?: number;
    }) => {
      const candidates = bundle.careerStats
        .filter((s) => {
          if (params.minMatches && (s.matches ?? 0) < params.minMatches) {
            return false;
          }
          const val = params.getValue(s);
          return val !== null && !Number.isNaN(val);
        })
        .sort((a, b) => (params.getValue(b) ?? 0) - (params.getValue(a) ?? 0));

      const top = candidates[0];
      if (!top) return;
      const val = params.getValue(top);
      const player = playerMap.get(top.player_id);
      if (val === null || !player) return;

      list.push({
        key: params.key,
        label: params.label,
        value: params.formatValue(val),
        detail: params.getDetail(top),
        playerId: player.id,
        name: player.nickname ?? player.name,
      });
    };

    addCareerMax({
      key: "matches",
      label: "Mais Jogos",
      getValue: (s) => s.matches,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `${formatMetricValue(s.minutes, 0, null)} min`,
    });

    addCareerMax({
      key: "goals",
      label: "Maior Artilheiro",
      getValue: (s) => s.goals,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `em ${s.matches ?? 0} jogos`,
    });

    addCareerMax({
      key: "assists",
      label: "Mais Assistências",
      getValue: (s) => s.assists,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `em ${s.matches ?? 0} jogos`,
    });

    addCareerMax({
      key: "goal_contributions",
      label: "Part. em Gols",
      getValue: (s) =>
        s.goals === null && s.assists === null
          ? null
          : (s.goals ?? 0) + (s.assists ?? 0),
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `${s.goals ?? 0}G + ${s.assists ?? 0}A`,
    });

    addCareerMax({
      key: "goals_per_match",
      label: "Melhor Média Gols",
      minMatches: 50,
      getValue: (s) =>
        s.goals !== null && s.matches && s.matches > 0
          ? s.goals / s.matches
          : null,
      formatValue: (v) => formatMetricValue(v, 2, null),
      getDetail: (s) => `${s.goals ?? 0} gols em ${s.matches ?? 0}J`,
    });

    const byTitles = [...bundle.players]
      .map((p) => ({ player: p, count: getPlayerHonorsCount(bundle, p.id) }))
      .sort((a, b) => b.count - a.count)[0];

    if (byTitles && byTitles.count > 0) {
      list.push({
        key: "titles",
        label: "Mais Títulos",
        value: String(byTitles.count),
        detail: "conquistas catalogadas",
        playerId: byTitles.player.id,
        name: byTitles.player.nickname ?? byTitles.player.name,
      });
    }

    addCareerMax({
      key: "clean_sheets",
      label: "Jogos sem Vazar",
      getValue: (s) => s.clean_sheets,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `em ${s.matches ?? 0} jogos`,
    });

    addCareerMax({
      key: "saves",
      label: "Mais Defesas",
      getValue: (s) => s.saves,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) => `${s.hard_saves ?? 0} difíceis`,
    });

    addCareerMax({
      key: "penalties",
      label: "Pênaltis Def.",
      getValue: (s) => s.penalties_saved,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: (s) =>
        s.penalties_faced ? `de ${s.penalties_faced} cobrados` : "penalidades",
    });

    addCareerMax({
      key: "win_rate",
      label: "Aproveitamento",
      minMatches: 50,
      getValue: (s) => s.win_rate_pct,
      formatValue: (v) => formatMetricValue(v, 1, "%"),
      getDetail: (s) => `mín. 50J (${s.matches ?? 0}J)`,
    });

    addCareerMax({
      key: "finals",
      label: "Mais Finais",
      getValue: (s) => s.finals_played,
      formatValue: (v) => formatMetricValue(v, 0, null),
      getDetail: () => "decisões disputadas",
    });

    const topSeasonGoals = [...bundle.seasonStats]
      .filter((s) => s.goals !== null && s.goals > 0)
      .sort((a, b) => (b.goals ?? 0) - (a.goals ?? 0))[0];

    if (topSeasonGoals && topSeasonGoals.goals !== null) {
      const seasonPlayer = playerMap.get(topSeasonGoals.player_id);
      if (seasonPlayer) {
        list.push({
          key: "season_goals",
          label: "Gols em 1 Ano",
          value: formatMetricValue(topSeasonGoals.goals, 0, null),
          detail: `Temporada ${topSeasonGoals.season}`,
          playerId: seasonPlayer.id,
          name: seasonPlayer.nickname ?? seasonPlayer.name,
        });
      }
    }

    return list;
  }, [bundle]);

  if (isLoading || !bundle) {
    return (
      <SafeContainer>
        <CenterBox>
          <ActivityIndicator size="large" color="#D4AF37" />
        </CenterBox>
      </SafeContainer>
    );
  }

  const hasActiveFilter =
    search.trim().length > 0 || position !== "ALL" || onlyCurrent;

  return (
    <SafeContainer edges={["top"]}>
      <FlatList
        data={filteredPlayers}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, paddingHorizontal: 16 }}
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Header>
              <Title>Almanaque do Timão</Title>
              <Subtitle>
                {hasActiveFilter
                  ? `${filteredPlayers.length} de ${bundle.players.length} atletas`
                  : `${bundle.players.length} atletas catalogados`}
              </Subtitle>
              <SearchInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar jogador, apelido ou ano..."
                returnKeyType="search"
              />
            </Header>

            <SectionHeaderRow>
              <SectionLabel>Recordistas do Clube</SectionLabel>
              <SectionCounter>{records.length} marcas</SectionCounter>
            </SectionHeaderRow>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: 12,
              }}
            >
              {records.map((rec) => (
                <RecordCard
                  key={rec.key}
                  onPress={() => router.push(`/players/${rec.playerId}`)}
                >
                  <RecordBadge numberOfLines={1}>{rec.label}</RecordBadge>
                  <RecordValue style={{ fontVariant: ["tabular-nums"] }}>
                    {rec.value}
                  </RecordValue>
                  <RecordName numberOfLines={1}>{rec.name}</RecordName>
                  <RecordDetail numberOfLines={1}>{rec.detail}</RecordDetail>
                </RecordCard>
              ))}
            </ScrollView>

            <ChipsRow>
              {POSITIONS.map((item) => (
                <Chip
                  key={item.key}
                  $active={position === item.key}
                  onPress={() => setPosition(item.key)}
                >
                  <ChipText $active={position === item.key}>
                    {item.label}
                  </ChipText>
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
          </>
        }
        ListEmptyComponent={
          <CenterBox>
            <EmptyText>Nenhum jogador encontrado para estes filtros</EmptyText>
            <ResetButton
              onPress={() => {
                setSearch("");
                setPosition("ALL");
                setOnlyCurrent(false);
              }}
            >
              <ResetText>Limpar filtros</ResetText>
            </ResetButton>
          </CenterBox>
        }
        renderItem={({ item }) => {
          const titlesCount = getPlayerHonorsCount(bundle, item.id);
          const periodLabel = formatPlayerStintPeriods(
            stintsByPlayer.get(item.id) ?? [],
          );
          return (
            <PlayerGridCard onPress={() => router.push(`/players/${item.id}`)}>
              <PlayerAvatar
                shirtNumber={item.shirt_number}
                slot="A"
                size={52}
              />
              <PlayerName numberOfLines={1}>
                {item.nickname ?? item.name}
              </PlayerName>
              <PlayerMeta>
                {item.position} • {titlesCount}{" "}
                {titlesCount === 1 ? "título" : "títulos"}
              </PlayerMeta>
              <PlayerPeriod numberOfLines={1}>{periodLabel}</PlayerPeriod>
            </PlayerGridCard>
          );
        }}
      />
    </SafeContainer>
  );
}
