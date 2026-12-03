import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { useCatalogSync } from '@/features/catalog/useCatalogSync';
import { useDuelStore } from '@/store/useDuelStore';
import { useSavedDuelsStore } from '@/store/useSavedDuelsStore';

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

const SegmentedRow = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding: 4px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  margin-top: ${({ theme }) => theme.spacing.md}px;
`;

const SegButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  min-height: 44px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.surfaceContainerHigh : 'transparent'};
  align-items: center;
  justify-content: center;
`;

const SegText = styled.Text<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.onSurface : theme.colors.onSurfaceVariant};
  font-family: ${({ theme, $active }) =>
    $active ? theme.fonts.bodySemiBold : theme.fonts.bodyMedium};
  font-size: 13px;
`;

const DuelCard = styled.Pressable`
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
  padding: ${({ theme }) => theme.spacing.lg}px;
  margin-bottom: 10px;
`;

const Headline = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
  line-height: 22px;
`;

const TagsRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
`;

const Tag = styled.Text`
  color: ${({ theme }) => theme.colors.goldBadgeText};
  background-color: ${({ theme }) => theme.colors.goldBadgeBg};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 6px;
`;

const CardFooter = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
`;

const OpenCta = styled.Text`
  color: ${({ theme }) => theme.colors.playerB};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 13px;
`;

const RemoveButton = styled.Pressable`
  padding: 6px 10px;
`;

const RemoveText = styled.Text`
  color: ${({ theme }) => theme.colors.danger};
  font-family: ${({ theme }) => theme.fonts.bodyMedium};
  font-size: 12px;
`;

const EmptyBox = styled.View`
  padding: 40px 24px;
  align-items: center;
`;

const EmptyText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  text-align: center;
`;

export default function DuelosScreen() {
  const router = useRouter();
  const { bundle, isLoading } = useCatalogSync();
  const { loadDuel } = useDuelStore();
  const { savedDuels, removeDuel } = useSavedDuelsStore();
  const [tab, setTab] = useState<'curated' | 'saved'>('curated');

  if (isLoading || !bundle) {
    return (
      <SafeContainer>
        <EmptyBox>
          <ActivityIndicator size="large" color="#D4AF37" />
        </EmptyBox>
      </SafeContainer>
    );
  }

  return (
    <SafeContainer edges={['top']}>
      <Header>
        <Title>Duelos</Title>
        <SegmentedRow>
          <SegButton $active={tab === 'curated'} onPress={() => setTab('curated')}>
            <SegText $active={tab === 'curated'}>Duelos de Bar</SegText>
          </SegButton>
          <SegButton $active={tab === 'saved'} onPress={() => setTab('saved')}>
            <SegText $active={tab === 'saved'}>Salvos ({savedDuels.length})</SegText>
          </SegButton>
        </SegmentedRow>
      </Header>

      {tab === 'curated' ? (
        <FlatList
          data={bundle.curatedDuels}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <DuelCard
              onPress={() => {
                loadDuel({
                  playerAId: item.player_a_id,
                  playerBId: item.player_b_id,
                });
                router.navigate('/(tabs)');
              }}
            >
              <Headline>{item.headline}</Headline>
              <TagsRow>
                {item.category_tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </TagsRow>
              <CardFooter>
                <OpenCta>Abrir na Arena →</OpenCta>
              </CardFooter>
            </DuelCard>
          )}
        />
      ) : (
        <FlatList
          data={savedDuels}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <EmptyBox>
              <EmptyText>
                Você ainda não salvou nenhum duelo. Salve um confronto na Arena para acessá-lo aqui mesmo offline.
              </EmptyText>
            </EmptyBox>
          }
          renderItem={({ item }) => {
            const pA = bundle.players.find((p) => p.slug === item.playerASlug);
            const pB = bundle.players.find((p) => p.slug === item.playerBSlug);
            if (!pA || !pB) return null;

            return (
              <DuelCard
                onPress={() => {
                  loadDuel({
                    playerAId: pA.id,
                    playerBId: pB.id,
                    scale: item.scale,
                    scopeA: item.scopeA,
                    scopeB: item.scopeB,
                  });
                  router.navigate('/(tabs)');
                }}
              >
                <Headline>
                  {pA.nickname ?? pA.name} x {pB.nickname ?? pB.name}
                </Headline>
                <CardFooter>
                  <OpenCta>Abrir na Arena →</OpenCta>
                  <RemoveButton onPress={() => removeDuel(item.id)}>
                    <RemoveText>Remover</RemoveText>
                  </RemoveButton>
                </CardFooter>
              </DuelCard>
            );
          }}
        />
      )}
    </SafeContainer>
  );
}