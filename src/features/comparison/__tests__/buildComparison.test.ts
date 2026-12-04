import {
  Benchmark,
  MetricDefinition,
  StatRecord,
} from '@/features/catalog/schemas';
import { buildComparison } from '../buildComparison';
import { DuplicatePlayerComparisonError, PlayerWithCatalogData } from '../types';

const METRICS: MetricDefinition[] = [
  { key: 'matches', label: 'Jogos', short_label: 'Jogos', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: false, is_rate: false, positions: ['GK', 'DF', 'MF', 'FW'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'minutes', label: 'Minutos', short_label: 'Min', unit: 'min', precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: false, is_rate: false, positions: ['GK', 'DF', 'MF', 'FW'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'goals', label: 'Gols', short_label: 'Gols', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: false, positions: ['DF', 'MF', 'FW'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'assists', label: 'Assistências', short_label: 'Assist.', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: false, positions: ['DF', 'MF', 'FW'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'clean_sheets', label: 'Clean Sheets', short_label: 'CS', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: false, positions: ['GK', 'DF'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'goals_conceded', label: 'Gols Sofridos', short_label: 'GS', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: false, is_individual: true, is_rate: false, positions: ['GK'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'saves', label: 'Defesas', short_label: 'Defesas', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: false, positions: ['GK'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'penalties_saved', label: 'Pênaltis Defendidos', short_label: 'Pên. Def.', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: false, positions: ['GK'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'goals_conceded_per_match', label: 'GS/J', short_label: 'GS/J', unit: null, precision: 2, tie_tolerance: 0.01, higher_is_better: false, is_individual: true, is_rate: true, positions: ['GK'], min_sample_matches: 20, min_sample_minutes: 0, description: '' },
  { key: 'saves_per_match', label: 'Def/J', short_label: 'Def/J', unit: null, precision: 1, tie_tolerance: 0, higher_is_better: true, is_individual: true, is_rate: true, positions: ['GK'], min_sample_matches: 20, min_sample_minutes: 0, description: '' },
  { key: 'clean_sheets_pct', label: '% CS', short_label: '% CS', unit: '%', precision: 1, tie_tolerance: 0.1, higher_is_better: true, is_individual: true, is_rate: true, positions: ['GK', 'DF'], min_sample_matches: 20, min_sample_minutes: 0, description: '' },
  { key: 'yellow_cards_per_match', label: 'Amarelos/J', short_label: 'Amarelos/J', unit: null, precision: 2, tie_tolerance: 0.01, higher_is_better: false, is_individual: true, is_rate: true, positions: ['GK', 'DF', 'MF', 'FW'], min_sample_matches: 20, min_sample_minutes: 0, description: '' },
  { key: 'win_rate_pct', label: 'Aproveitamento', short_label: 'Aprov.', unit: '%', precision: 1, tie_tolerance: 0.1, higher_is_better: true, is_individual: false, is_rate: true, positions: ['GK', 'DF', 'MF', 'FW'], min_sample_matches: 20, min_sample_minutes: 0, description: '' },
  { key: 'finals_played', label: 'Finais', short_label: 'Finais', unit: null, precision: 0, tie_tolerance: 0, higher_is_better: true, is_individual: false, is_rate: false, positions: ['GK', 'DF', 'MF', 'FW'], min_sample_matches: 0, min_sample_minutes: 0, description: '' },
  { key: 'saves_per_90', label: 'Def/90', short_label: 'Def/90', unit: null, precision: 2, tie_tolerance: 0.01, higher_is_better: true, is_individual: true, is_rate: true, positions: ['GK'], min_sample_matches: 0, min_sample_minutes: 1800, description: '' },
];

const BENCHMARKS: Benchmark[] = [
  { scope: 'career', scale: 'absolute', position: 'GK', metric_key: 'clean_sheets', min_val: 50, max_val: 300, p95_val: 290, sample_size: 10 },
  { scope: 'career', scale: 'absolute', position: 'GK', metric_key: 'goals_conceded', min_val: 100, max_val: 700, p95_val: 650, sample_size: 10 },
  { scope: 'career', scale: 'absolute', position: 'GK', metric_key: 'saves', min_val: 200, max_val: 1800, p95_val: 1700, sample_size: 10 },
  { scope: 'career', scale: 'absolute', position: 'GK', metric_key: 'penalties_saved', min_val: 5, max_val: 35, p95_val: 32, sample_size: 10 },
  { scope: 'season', scale: 'absolute', position: 'GK', metric_key: 'clean_sheets', min_val: 5, max_val: 30, p95_val: 28, sample_size: 10 },
  { scope: 'season', scale: 'absolute', position: 'GK', metric_key: 'goals_conceded', min_val: 20, max_val: 70, p95_val: 65, sample_size: 10 },
  { scope: 'season', scale: 'absolute', position: 'GK', metric_key: 'saves', min_val: 50, max_val: 200, p95_val: 180, sample_size: 10 },
  { scope: 'season', scale: 'absolute', position: 'GK', metric_key: 'penalties_saved', min_val: 0, max_val: 8, p95_val: 7, sample_size: 10 },
  { scope: 'career', scale: 'perMatch', position: 'GK', metric_key: 'goals_conceded_per_match', min_val: 0.7, max_val: 1.5, p95_val: 1.4, sample_size: 10 },
  { scope: 'career', scale: 'perMatch', position: 'GK', metric_key: 'saves_per_match', min_val: 2.0, max_val: 5.0, p95_val: 4.8, sample_size: 10 },
  { scope: 'career', scale: 'perMatch', position: 'GK', metric_key: 'clean_sheets_pct', min_val: 20, max_val: 50, p95_val: 48, sample_size: 10 },
  { scope: 'career', scale: 'perMatch', position: 'GK', metric_key: 'yellow_cards_per_match', min_val: 0.02, max_val: 0.2, p95_val: 0.18, sample_size: 10 },
  { scope: 'season', scale: 'perMatch', position: 'GK', metric_key: 'goals_conceded_per_match', min_val: 0.6, max_val: 1.5, p95_val: 1.4, sample_size: 10 },
  { scope: 'season', scale: 'perMatch', position: 'GK', metric_key: 'saves_per_match', min_val: 2.0, max_val: 5.0, p95_val: 4.8, sample_size: 10 },
  { scope: 'season', scale: 'perMatch', position: 'GK', metric_key: 'clean_sheets_pct', min_val: 20, max_val: 55, p95_val: 50, sample_size: 10 },
  { scope: 'season', scale: 'perMatch', position: 'GK', metric_key: 'yellow_cards_per_match', min_val: 0.02, max_val: 0.2, p95_val: 0.18, sample_size: 10 },
];

function createStats(overrides: Partial<StatRecord> = {}): StatRecord {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    player_id: '00000000-0000-0000-0000-000000000010',
    competition: 'ALL_OFFICIAL',
    matches: 500,
    minutes: 45000,
    goals: 0,
    assists: 0,
    yellow_cards: 40,
    red_cards: 2,
    goals_conceded: 450,
    clean_sheets: 220,
    penalties_saved: 30,
    penalties_faced: 100,
    saves: 1500,
    hard_saves: 300,
    win_rate_pct: 58.5,
    finals_played: 10,
    extra_stats: {},
    data_completeness: 'complete',
    source: 'Almanaque Timão',
    source_url: null,
    updated_at: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

function createPlayer(
  id: string,
  name: string,
  position: 'GK' | 'DF' | 'MF' | 'FW',
  careerOverrides: Partial<StatRecord> = {},
  honorsCount = 4
): PlayerWithCatalogData {
  return {
    player: {
      id,
      slug: name.toLowerCase(),
      name,
      nickname: name,
      shirt_number: 12,
      position,
      detailed_position: position,
      is_current: false,
      bio_short: null,
      created_at: '2026-12-01T00:00:00Z',
    },
    stints: [],
    careerStats: createStats({ player_id: id, ...careerOverrides }),
    seasonStats: [
      { ...createStats({ player_id: id, matches: 50, minutes: 4500, clean_sheets: 25, goals_conceded: 35, saves: 160, penalties_saved: 4 }), season: 2012 },
      { ...createStats({ player_id: id, matches: 45, minutes: 4050, clean_sheets: 20, goals_conceded: 40, saves: 140, penalties_saved: 3 }), season: 1990 },
    ],
    honors: Array.from({ length: honorsCount }, (_, i) => ({
      id: `00000000-0000-0000-0000-00000000010${i}`,
      player_id: id,
      title: `Título ${i + 1}`,
      year: 2012,
      competition: 'Oficial',
    })),
  };
}

describe('buildComparison - 14 cenários críticos obrigatórios', () => {
  const gkA = createPlayer('11111111-1111-1111-1111-111111111111', 'Cássio', 'GK', { clean_sheets: 290, penalties_saved: 32 }, 9);
  const gkB = createPlayer('22222222-2222-2222-2222-222222222222', 'Ronaldo', 'GK', { clean_sheets: 210, penalties_saved: 27 }, 3);
  const fwA = createPlayer('33333333-3333-3333-3333-333333333333', 'Marcelinho', 'FW', { goals: 206, assists: 150 }, 10);

  test('1. Dois goleiros em carreira', () => {
    const res = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.mode).toBe('same_position');
    expect(res.radar.isVisible).toBe(true);
    expect(res.radar.axes.length).toBeGreaterThanOrEqual(4);
    expect(res.titlesComparison.countA).toBe(9);
    expect(res.titlesComparison.countB).toBe(3);
  });

  test('2. Dois goleiros em temporada (2012 vs 1990)', () => {
    const res = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'absolute',
      scopeA: 2012,
      scopeB: 1990,
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.isHybridScope).toBe(false);
    expect(res.radar.isVisible).toBe(true);
    const csRow = res.headToHeadRows.find((r) => r.metricKey === 'clean_sheets');
    expect(csRow?.rawA).toBe(25);
    expect(csRow?.rawB).toBe(20);
  });

  test('3. Goleiro x Atacante (posições diferentes)', () => {
    const res = buildComparison({
      playerA: gkA,
      playerB: fwA,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.mode).toBe('cross_position');
    expect(res.radar.isVisible).toBe(false);
    expect(res.radar.hiddenReason).toBe('cross_position');
    expect(res.crossPositionData?.longevityCard.matchesA).toBe(500);
    expect(res.crossPositionData?.universalRows.some((r) => r.contextLabel === 'Contexto coletivo')).toBe(true);
    expect(res.crossPositionData?.universalRows.some((r) => r.contextLabel === 'Menor é melhor')).toBe(true);
  });

  test('4. Carreira x Temporada (híbrido)', () => {
    const resAbs = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 1990,
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(resAbs.isHybridScope).toBe(true);
    expect(resAbs.radar.isVisible).toBe(false);
    expect(resAbs.radar.hiddenReason).toBe('hybrid_absolute');
    expect(resAbs.showHybridRadarWarning).toBe(true);

    const resPerMatch = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'perMatch',
      scopeA: 'career',
      scopeB: 1990,
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(resPerMatch.radar.isVisible).toBe(true);
  });

  test('5. Métrica NULL em um dos jogadores', () => {
    const gkNull = createPlayer('44444444-4444-4444-4444-444444444444', 'Dida', 'GK', { saves: null });
    const res = buildComparison({
      playerA: gkA,
      playerB: gkNull,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    const savesRow = res.headToHeadRows.find((r) => r.metricKey === 'saves');
    expect(savesRow?.isComparable).toBe(false);
    expect(savesRow?.winner).toBeNull();
    expect(savesRow?.formattedB).toBe('—');
    expect(savesRow?.barWidthA).toBeNull();
  });

  test('6. Métrica NULL nos dois jogadores', () => {
    const gk1 = createPlayer('55555555-5555-5555-5555-555555555551', 'GK1', 'GK', { saves: null });
    const gk2 = createPlayer('55555555-5555-5555-5555-555555555552', 'GK2', 'GK', { saves: null });
    const res = buildComparison({
      playerA: gk1,
      playerB: gk2,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    const savesRow = res.headToHeadRows.find((r) => r.metricKey === 'saves');
    expect(savesRow?.formattedA).toBe('—');
    expect(savesRow?.formattedB).toBe('—');
    expect(savesRow?.winner).toBeNull();
  });

  test('7. Amostra menor que 20 jogos em perMatch', () => {
    const gkSmall = createPlayer('66666666-6666-6666-6666-666666666666', 'Jovem', 'GK', { matches: 15 });
    const res = buildComparison({
      playerA: gkA,
      playerB: gkSmall,
      scale: 'perMatch',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.sampleWarning).toBe('Amostra pequena: comparação indicativa');
  });

  test('8. Minutagem menor que 1.800 minutos em per90', () => {
    const gkLowMin = createPlayer('77777777-7777-7777-7777-777777777777', 'Reserva', 'GK', { minutes: 1500 });
    const res = buildComparison({
      playerA: gkA,
      playerB: gkLowMin,
      scale: 'per90',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.sampleWarning).toBe('Amostra mín.: 1.800 min');
  });

  test('9. Empate após arredondamento (4.52 vs 4.48 com precision 1)', () => {
    const gkT1 = createPlayer('88888888-8888-8888-8888-888888888881', 'T1', 'GK', { matches: 100, saves: 452 });
    const gkT2 = createPlayer('88888888-8888-8888-8888-888888888882', 'T2', 'GK', { matches: 100, saves: 448 });
    const res = buildComparison({
      playerA: gkT1,
      playerB: gkT2,
      scale: 'perMatch',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    const row = res.headToHeadRows.find((r) => r.metricKey === 'saves_per_match');
    expect(row?.roundedA).toBe(4.5);
    expect(row?.roundedB).toBe(4.5);
    expect(row?.winner).toBe('tie');
  });

  test('10. Métrica em que menor é melhor (goals_conceded_per_match)', () => {
    const gkGood = createPlayer('99999999-9999-9999-9999-999999999991', 'Bom', 'GK', { matches: 100, goals_conceded: 80 });
    const gkBad = createPlayer('99999999-9999-9999-9999-999999999992', 'Ruim', 'GK', { matches: 100, goals_conceded: 130 });
    const res = buildComparison({
      playerA: gkGood,
      playerB: gkBad,
      scale: 'perMatch',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    const row = res.headToHeadRows.find((r) => r.metricKey === 'goals_conceded_per_match');
    expect(row?.winner).toBe('A');
    const axis = res.radar.axes.find((a) => a.metricKey === 'goals_conceded_per_match');
    expect(axis!.scoreA).toBeGreaterThan(axis!.scoreB);
  });

  test('11. Menos de 4 métricas individuais válidas oculta radar', () => {
    const gkSparse = createPlayer('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Antigo', 'GK', { saves: null, penalties_saved: null });
    const res = buildComparison({
      playerA: gkA,
      playerB: gkSparse,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(res.radar.isVisible).toBe(false);
    expect(res.radar.hiddenReason).toBe('insufficient_metrics');
  });

  test('12. Benchmark inexistente para a métrica', () => {
    const res = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: [],
    });

    expect(res.radar.isVisible).toBe(false);
    expect(res.radar.hiddenReason).toBe('insufficient_metrics');
    const csRow = res.headToHeadRows.find((r) => r.metricKey === 'clean_sheets');
    expect(csRow?.benchmarkMissing).toBe(true);
    expect(csRow?.barWidthA).toBe(100);
  });

  test('13. Divisão por zero (max === min, matches === 0, minutes === 0)', () => {
    const flatBenchmarks = BENCHMARKS.map((b) => ({ ...b, min_val: 100, max_val: 100 }));
    const resFlat = buildComparison({
      playerA: gkA,
      playerB: gkB,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: flatBenchmarks,
    });
    expect(resFlat.radar.axes.every((a) => a.scoreA === 50 && a.scoreB === 50)).toBe(true);

    const gkZero = createPlayer('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Zero', 'GK', { matches: 0, minutes: 0 });
    const resZero = buildComparison({
      playerA: gkA,
      playerB: gkZero,
      scale: 'per90',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });
    const row90 = resZero.headToHeadRows.find((r) => r.metricKey === 'saves_per_90');
    expect(row90?.rawB).toBeNull();
    expect(row90?.nullReasonB).toBe('no_minutes');
  });

  test('14. Jogador duplicado lança DuplicatePlayerComparisonError', () => {
    expect(() =>
      buildComparison({
        playerA: gkA,
        playerB: gkA,
        scale: 'absolute',
        scopeA: 'career',
        scopeB: 'career',
        metricDefinitions: METRICS,
        benchmarks: BENCHMARKS,
      })
    ).toThrow(DuplicatePlayerComparisonError);
  });

  it('gera 6 eixos hexagonais para goleiros com nomenclatura Sem Vazar', () => {
    const cassio = createPlayer(
      '00000000-0000-0000-0000-000000000101',
      'Cássio',
      'GK',
      {
        matches: 712,
        clean_sheets: 297,
        goals_conceded: 625,
        saves: 1980,
        penalties_saved: 32,
      },
      9
    );
    const ronaldo = createPlayer(
      '00000000-0000-0000-0000-000000000102',
      'Ronaldo G.',
      'GK',
      {
        matches: 602,
        clean_sheets: 218,
        goals_conceded: 598,
        saves: 1620,
        penalties_saved: 27,
      },
      5
    );

    const result = buildComparison({
      playerA: cassio,
      playerB: ronaldo,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(result.radar.isVisible).toBe(true);
    expect(result.radar.axes).toHaveLength(6);
    expect(result.radar.axes.map((a) => a.shortLabel)).toEqual([
      'Jogos',
      'Sem Vazar',
      'Gols Sof.',
      'Defesas',
      'Pên. Def.',
      'Títulos',
    ]);
  });

  it('gera 6 eixos hexagonais para jogadores de linha (DF, MF e FW)', () => {
    const garro = createPlayer(
      '00000000-0000-0000-0000-000000000201',
      'Garro',
      'MF',
      { matches: 88, goals: 19, assists: 24 },
      1
    );
    const marcelinho = createPlayer(
      '00000000-0000-0000-0000-000000000202',
      'Marcelinho',
      'MF',
      { matches: 433, goals: 206, assists: 132 },
      8
    );

    const mfResult = buildComparison({
      playerA: garro,
      playerB: marcelinho,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(mfResult.radar.isVisible).toBe(true);
    expect(mfResult.radar.axes).toHaveLength(6);
    expect(mfResult.radar.axes.map((a) => a.shortLabel)).toEqual([
      'Jogos',
      'Gols',
      'Assist.',
      'Part. Gols',
      'Aproveit.',
      'Títulos',
    ]);
  });

  it('habilita radar universal de 6 eixos para posicoes diferentes', () => {
    const cassio = createPlayer(
      '00000000-0000-0000-0000-000000000101',
      'Cássio',
      'GK',
      { matches: 712, minutes: 63850, finals_played: 14 },
      9
    );
    const ronaldoF = createPlayer(
      '00000000-0000-0000-0000-000000000301',
      'Ronaldo F.',
      'FW',
      { matches: 69, minutes: 5420, finals_played: 4 },
      2
    );

    const result = buildComparison({
      playerA: cassio,
      playerB: ronaldoF,
      scale: 'absolute',
      scopeA: 'career',
      scopeB: 'career',
      metricDefinitions: METRICS,
      benchmarks: BENCHMARKS,
    });

    expect(result.mode).toBe('cross_position');
    expect(result.radar.isVisible).toBe(true);
    expect(result.radar.axes).toHaveLength(6);
    expect(result.radar.axes.map((a) => a.shortLabel)).toEqual([
      'Jogos',
      'Minutos',
      'Títulos',
      'Finais',
      'Aproveit.',
      'Cartões/J',
    ]);
  });
});