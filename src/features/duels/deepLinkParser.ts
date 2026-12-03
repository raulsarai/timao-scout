import { z } from 'zod';
import {
  CatalogBundle,
  ComparisonScale,
  ComparisonScaleSchema,
  ScopeSelection,
} from '@/features/catalog/schemas';

const RawDeepLinkParamsSchema = z.object({
  a: z.string().min(1).optional(),
  b: z.string().min(1).optional(),
  mode: ComparisonScaleSchema.optional(),
  sa: z.string().optional(),
  sb: z.string().optional(),
});

export interface ResolvedDeepLinkDuel {
  playerAId: string;
  playerBId: string;
  scale: ComparisonScale;
  scopeA: ScopeSelection;
  scopeB: ScopeSelection;
  usedFallback: boolean;
}

function parseScopeParam(raw?: string): ScopeSelection {
  if (!raw || raw === 'career') {
    return 'career';
  }
  const year = Number(raw);
  if (Number.isInteger(year) && year >= 1910 && year <= 2030) {
    return year;
  }
  return 'career';
}

export function resolveCompareDeepLink(
  params: Record<string, string | string[] | undefined>,
  bundle: CatalogBundle
): ResolvedDeepLinkDuel | null {
  const normalized = {
    a: Array.isArray(params.a) ? params.a[0] : params.a,
    b: Array.isArray(params.b) ? params.b[0] : params.b,
    mode: Array.isArray(params.mode) ? params.mode[0] : params.mode,
    sa: Array.isArray(params.sa) ? params.sa[0] : params.sa,
    sb: Array.isArray(params.sb) ? params.sb[0] : params.sb,
  };

  const parsed = RawDeepLinkParamsSchema.safeParse(normalized);
  const firstCurated = bundle.curatedDuels[0];

  const buildFallback = (): ResolvedDeepLinkDuel | null => {
    if (!firstCurated) {
      return null;
    }
    return {
      playerAId: firstCurated.player_a_id,
      playerBId: firstCurated.player_b_id,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      usedFallback: true,
    };
  };

  if (!parsed.success || !parsed.data.a || !parsed.data.b) {
    return buildFallback();
  }

  const playerA = bundle.players.find((p) => p.slug === parsed.data.a);
  const playerB = bundle.players.find((p) => p.slug === parsed.data.b);

  if (!playerA || !playerB || playerA.id === playerB.id) {
    return buildFallback();
  }

  return {
    playerAId: playerA.id,
    playerBId: playerB.id,
    scale: parsed.data.mode ?? 'absolute',
    scopeA: parseScopeParam(parsed.data.sa),
    scopeB: parseScopeParam(parsed.data.sb),
    usedFallback: false,
  };
}