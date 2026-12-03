import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { PlayerAvatar } from '@/components/common/PlayerAvatar';
import { getPlayerHonorsCount } from '@/features/catalog/catalogSelectors';
import { Position } from '@/features/catalog/schemas';
import { useCatalogSync } from '@/features/catalog/useCatalogSync';
import { filterPlayers } from '@/features/players/filterPlayers';

const POSITIONS: { key: Position | 'ALL'; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: 'GK', label: 'GK' },
  { key: 'DF', label: 'DF' },
  { key: 'MF', label: 'MF' },
  { key: 'FW', label: 'FW' },
];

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

const SectionLabel = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  margin: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px 8px;
`;

const RecordCard = styled.Pressable`
  width: 168px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.goldBadgeBg};
  padding: 12px;
  margin-right: 10px;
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
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 13px;
  margin-top: 2px;
`;

const ChipsRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 ${({ theme }) => theme.spacing.lg}px ${({ theme }) => theme.spacing.md}px;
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
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<Position | 'ALL'>('ALL');
  const [onlyCurrent, setOnlyCurrent] = useState(false);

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

    const byMatches = [...bundle.careerStats]
      .filter((s) => s.matches !== null)
      .sort((a, b) => (b.matches ?? 0) - (a.matches ?? 0))[0];

    const byGoals = [...bundle.careerStats]
      .filter((s) => s.goals !== null)
      .sort((a, b) => (b.goals ?? 0) - (a.goals ?? 0))[0];

    const byPenalties = [...bundle.careerStats]
      .filter((s) => s.penalties_saved !== null)
      .sort((a, b) => (b.penalties_saved ?? 0) - (a.penalties_saved ?? 0))[0];

    const byTitles = [...bundle.players]
      .map((p) => ({ player: p, count: getPlayerHonorsCount(bundle, p.id) }))
      .sort((a, b) => b.count - a.count)[0];

    const list: { key: string; label: string; value: string; playerId: string; name: string }[] = [];

    if (byMatches) {
      const p = bundle.players.find((pl) => pl.id === byMatches.player_id);
      if (p) list.push({ key: 'matches', label: 'Mais Jogos', value: String(byMatches.matches), playerId: p.id, name: p.nickname ?? p.name });
    }
    if (byGoals) {
      const p = bundle.players.find((pl) => pl.id === byGoals.player_id);
      if (p) list.push({ key: 'goals', label: 'Maior Artilheiro', value: String(byGoals.goals), playerId: p.id, name: p.nickname ?? p.name });
    }
    if (byPenalties) {
      const p = bundle.players.find((pl) => pl.id === byPenalties.player_id);
      if (p) list.push({ key: 'penalties', label: 'Pênaltis Def.', value: String(byPenalties.penalties_saved), playerId: p.id, name: p.nickname ?? p.name });
    }
    if (byTitles) {
      list.push({ key: 'titles', label: 'Mais Títulos', value: String(byTitles.count), playerId: byTitles.player.id, name: byTitles.player.nickname ?? byTitles.player.name });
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

  return (
    <SafeContainer edges={['top']}>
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
              <Subtitle>{bundle.players.length} atletas catalogados</Subtitle>
              <SearchInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar jogador, apelido ou ano..."
                returnKeyType="search"
              />
            </Header>

            <SectionLabel>Recordistas do Clube</SectionLabel>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }}
            >
              {records.map((rec) => (
                <RecordCard
                  key={rec.key}
                  onPress={() => router.push(`/players/${rec.playerId}`)}
                >
                  <RecordBadge>{rec.label}</RecordBadge>
                  <RecordValue style={{ fontVariant: ['tabular-nums'] }}>
                    {rec.value}
                  </RecordValue>
                  <RecordName numberOfLines={1}>{rec.name}</RecordName>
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
          </>
        }
        ListEmptyComponent={
          <CenterBox>
            <EmptyText>Nenhum jogador encontrado para estes filtros</EmptyText>
            <ResetButton
              onPress={() => {
                setSearch('');
                setPosition('ALL');
                setOnlyCurrent(false);
              }}
            >
              <ResetText>Limpar filtros</ResetText>
            </ResetButton>
          </CenterBox>
        }
        renderItem={({ item }) => {
          const titlesCount = getPlayerHonorsCount(bundle, item.id);
          return (
            <PlayerGridCard onPress={() => router.push(`/players/${item.id}`)}>
              <PlayerAvatar shirtNumber={item.shirt_number} slot="A" size={52} />
              <PlayerName numberOfLines={1}>{item.nickname ?? item.name}</PlayerName>
              <PlayerMeta>
                {item.position} • {titlesCount} {titlesCount === 1 ? 'título' : 'títulos'}
              </PlayerMeta>
            </PlayerGridCard>
          );
        }}
      />
    </SafeContainer>
  );
}