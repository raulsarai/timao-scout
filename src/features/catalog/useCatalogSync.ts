import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNetworkStatus } from '@/lib/networkStatus';
import { fetchFullCatalogBundle, fetchRemoteCatalogMetadata } from './catalogApi';
import { CatalogBundle } from './schemas';

export const CATALOG_QUERY_KEY = ['catalog', 'bundle'] as const;

export function useCatalogSync() {
  const queryClient = useQueryClient();
  const { isConnected } = useNetworkStatus();
  const [syncError, setSyncError] = useState<string | null>(null);

  const query = useQuery<CatalogBundle>({
    queryKey: CATALOG_QUERY_KEY,
    queryFn: fetchFullCatalogBundle,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60 * 24 * 30,
  });

  const checkAndSync = async () => {
    if (!isConnected) {
      return;
    }

    try {
      setSyncError(null);
      const localBundle = queryClient.getQueryData<CatalogBundle>(CATALOG_QUERY_KEY);
      const remoteMeta = await fetchRemoteCatalogMetadata();

      const shouldDownload =
        !localBundle ||
        remoteMeta.version > localBundle.metadata.version ||
        remoteMeta.content_hash !== localBundle.metadata.content_hash;

      if (shouldDownload) {
        const freshBundle = await fetchFullCatalogBundle();
        if (freshBundle.metadata.content_hash !== remoteMeta.content_hash) {
          throw new Error('Divergência de content_hash durante sincronização.');
        }
        queryClient.setQueryData(CATALOG_QUERY_KEY, freshBundle);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao sincronizar base.';
      setSyncError(message);
    }
  };

  useEffect(() => {
    void checkAndSync();
  }, [isConnected]);

  return {
    bundle: query.data ?? null,
    isLoading: query.isLoading && !query.data,
    isOffline: !isConnected,
    syncError,
    retrySync: checkAndSync,
  };
}