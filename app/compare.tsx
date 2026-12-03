import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { useCatalogSync } from '@/features/catalog/useCatalogSync';
import { useDuelStore } from '@/store/useDuelStore';
import { resolveCompareDeepLink } from '@/features/duels/deepLinkParser';

const SafeContainer = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  align-items: center;
  justify-content: center;
`;

export default function CompareDeepLinkScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { bundle } = useCatalogSync();
  const { loadDuel } = useDuelStore();

  useEffect(() => {
    if (!bundle) {
      return;
    }

    const resolved = resolveCompareDeepLink(params, bundle);
    if (resolved) {
      loadDuel({
        playerAId: resolved.playerAId,
        playerBId: resolved.playerBId,
        scale: resolved.scale,
        scopeA: resolved.scopeA,
        scopeB: resolved.scopeB,
      });
    }

    router.replace('/(tabs)');
  }, [bundle, params, loadDuel, router]);

  return (
    <SafeContainer>
      <ActivityIndicator size="large" color="#D4AF37" />
    </SafeContainer>
  );
}