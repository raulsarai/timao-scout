import { Player, PlayerStint, Position } from '@/features/catalog/schemas';

export interface PlayerFilterOptions {
  search?: string;
  query?: string;
  position?: Position | 'ALL';
  onlyCurrent?: boolean;
  periodStart?: number | null;
  periodEnd?: number | null;
  currentYear?: number;
}

export interface FilterPlayersParams extends PlayerFilterOptions {
  players: Player[];
  stints: PlayerStint[];
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function didPlayerPlayInYear(
  stints: PlayerStint[],
  targetYear: number,
  currentYear = new Date().getFullYear()
): boolean {
  return stints.some((stint) => {
    const effectiveEndYear = stint.end_year ?? currentYear;
    return targetYear >= stint.start_year && targetYear <= effectiveEndYear;
  });
}

export function didPlayerPlayInYearRange(
  stints: PlayerStint[],
  startRange: number | null,
  endRange: number | null,
  currentYear = new Date().getFullYear()
): boolean {
  if (startRange === null && endRange === null) {
    return true;
  }

  return stints.some((stint) => {
    const effectiveEndYear = stint.end_year ?? currentYear;
    if (startRange !== null && endRange !== null) {
      const minYear = Math.min(startRange, endRange);
      const maxYear = Math.max(startRange, endRange);
      return stint.start_year <= maxYear && effectiveEndYear >= minYear;
    }
    if (startRange !== null) {
      return effectiveEndYear >= startRange;
    }
    return stint.start_year <= (endRange as number);
  });
}

function didPlayerPlayInYearPrefix(
  stints: PlayerStint[],
  yearPrefix: string,
  currentYear = new Date().getFullYear()
): boolean {
  return stints.some((stint) => {
    const effectiveEndYear = stint.end_year ?? currentYear;
    for (let year = stint.start_year; year <= effectiveEndYear; year += 1) {
      if (String(year).startsWith(yearPrefix)) {
        return true;
      }
    }
    return false;
  });
}

export function formatPlayerStintPeriods(stints: PlayerStint[]): string {
  if (stints.length === 0) {
    return 'Período não informado';
  }

  const ordered = [...stints].sort((a, b) => a.start_year - b.start_year);

  return ordered
    .map((stint) => {
      if (stint.end_year === null) {
        return `${stint.start_year}–Atual`;
      }
      if (stint.start_year === stint.end_year) {
        return `${stint.start_year}`;
      }
      return `${stint.start_year}–${stint.end_year}`;
    })
    .join(' • ');
}

export function filterPlayers(params: FilterPlayersParams): Player[];
export function filterPlayers(
  players: Player[],
  stints: PlayerStint[],
  options?: PlayerFilterOptions
): Player[];
export function filterPlayers(
  first: Player[] | FilterPlayersParams | undefined,
  second?: PlayerStint[],
  third?: PlayerFilterOptions
): Player[] {
  const defaultYear = new Date().getFullYear();

  const players: Player[] = Array.isArray(first)
    ? first
    : Array.isArray(first?.players)
      ? first.players
      : [];

  const stints: PlayerStint[] = Array.isArray(first)
    ? Array.isArray(second)
      ? second
      : []
    : Array.isArray(first?.stints)
      ? first.stints
      : [];

  const options: PlayerFilterOptions = Array.isArray(first)
    ? third ?? {}
    : first ?? {};

  if (players.length === 0) {
    return [];
  }

  const searchText = options.search ?? options.query ?? '';
  const position = options.position ?? 'ALL';
  const onlyCurrent = Boolean(options.onlyCurrent);
  const periodStart = options.periodStart ?? null;
  const periodEnd = options.periodEnd ?? null;
  const currentYear = options.currentYear ?? defaultYear;

  const stintsByPlayer = new Map<string, PlayerStint[]>();
  for (const stint of stints) {
    const list = stintsByPlayer.get(stint.player_id) ?? [];
    list.push(stint);
    stintsByPlayer.set(stint.player_id, list);
  }

  const normalizedQuery = normalizeText(searchText);
  const rawTokens =
    normalizedQuery.length > 0 ? normalizedQuery.split(/\s+/) : [];

  const exactYearTokens: number[] = [];
  const yearRangeTokens: { start: number; end: number }[] = [];
  const yearPrefixTokens: string[] = [];
  const textTokens: string[] = [];

  for (const token of rawTokens) {
    const rangeMatch = token.match(/^((?:19|20)\d{2})[-–/]((?:19|20)\d{2})$/);
    if (rangeMatch) {
      yearRangeTokens.push({
        start: Number(rangeMatch[1]),
        end: Number(rangeMatch[2]),
      });
    } else if (/^(19|20)\d{2}$/.test(token)) {
      exactYearTokens.push(Number(token));
    } else if (/^(19|20)\d$/.test(token)) {
      yearPrefixTokens.push(token);
    } else {
      textTokens.push(token);
    }
  }

  return players.filter((player) => {
    if (position !== 'ALL' && player.position !== position) {
      return false;
    }

    if (onlyCurrent && !player.is_current) {
      return false;
    }

    const playerStints = stintsByPlayer.get(player.id) ?? [];

    if (
      (periodStart !== null || periodEnd !== null) &&
      !didPlayerPlayInYearRange(playerStints, periodStart, periodEnd, currentYear)
    ) {
      return false;
    }

    for (const range of yearRangeTokens) {
      if (
        !didPlayerPlayInYearRange(
          playerStints,
          range.start,
          range.end,
          currentYear
        )
      ) {
        return false;
      }
    }

    for (const year of exactYearTokens) {
      if (!didPlayerPlayInYear(playerStints, year, currentYear)) {
        return false;
      }
    }

    for (const prefix of yearPrefixTokens) {
      if (!didPlayerPlayInYearPrefix(playerStints, prefix, currentYear)) {
        return false;
      }
    }

    if (textTokens.length === 0) {
      return true;
    }

    const searchableFields = [
      player.name,
      player.nickname ?? '',
      player.detailed_position,
      player.shirt_number !== null ? String(player.shirt_number) : '',
      player.bio_short ?? '',
      formatPlayerStintPeriods(playerStints),
    ];
    const searchableCorpus = normalizeText(searchableFields.join(' '));

    return textTokens.every((token) => searchableCorpus.includes(token));
  });
}