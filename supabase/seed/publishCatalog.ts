import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';
import { z } from 'zod';
import {
  CuratedDuelSchema,
  PlayerHonorSchema,
  PlayerSchema,
  PlayerStintSchema,
  SeasonStatRecordSchema,
  StatRecordSchema,
} from '../../src/features/catalog/schemas';

const SeedPayloadSchema = z.object({
  players: z.array(PlayerSchema).min(1),
  stints: z.array(PlayerStintSchema),
  careerStats: z.array(StatRecordSchema),
  seasonStats: z.array(SeasonStatRecordSchema),
  honors: z.array(PlayerHonorSchema),
  curatedDuels: z.array(CuratedDuelSchema),
});

const PUBLISH_LOCK_KEY = 9101910;

async function publishCatalog(seedFilePath: string) {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL não definida no ambiente.');
  }

  const rawJson = fs.readFileSync(path.resolve(seedFilePath), 'utf-8');
  const parsed = SeedPayloadSchema.parse(JSON.parse(rawJson));
  const contentHash = crypto.createHash('sha256').update(rawJson).digest('hex');

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();

  let lockAcquired = false;

  try {
    const lockRes = await client.query<{ locked: boolean }>(
      'SELECT pg_try_advisory_lock($1) AS locked',
      [PUBLISH_LOCK_KEY]
    );

    lockAcquired = Boolean(lockRes.rows[0]?.locked);
    if (!lockAcquired) {
      throw new Error('Outra publicação está em andamento (advisory lock ativo).');
    }

    await client.query('BEGIN');

    await client.query('TRUNCATE TABLE curated_duels, player_honors, player_season_stats, player_career_stats, player_club_stints, players CASCADE');

    for (const p of parsed.players) {
      await client.query(
        `INSERT INTO players (id, slug, name, nickname, shirt_number, position, detailed_position, is_current, bio_short, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [p.id, p.slug, p.name, p.nickname, p.shirt_number, p.position, p.detailed_position, p.is_current, p.bio_short, p.created_at]
      );
    }

    for (const s of parsed.stints) {
      await client.query(
        `INSERT INTO player_club_stints (id, player_id, start_year, end_year, is_active)
         VALUES ($1,$2,$3,$4,$5)`,
        [s.id, s.player_id, s.start_year, s.end_year, s.is_active]
      );
    }

    for (const c of parsed.careerStats) {
      await client.query(
        `INSERT INTO player_career_stats (
          id, player_id, competition, matches, minutes, goals, assists, yellow_cards, red_cards,
          goals_conceded, clean_sheets, penalties_saved, penalties_faced, saves, hard_saves,
          win_rate_pct, finals_played, extra_stats, data_completeness, source, source_url, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
        [
          c.id, c.player_id, c.competition, c.matches, c.minutes, c.goals, c.assists, c.yellow_cards, c.red_cards,
          c.goals_conceded, c.clean_sheets, c.penalties_saved, c.penalties_faced, c.saves, c.hard_saves,
          c.win_rate_pct, c.finals_played, JSON.stringify(c.extra_stats), c.data_completeness, c.source, c.source_url, c.updated_at,
        ]
      );
    }

    for (const s of parsed.seasonStats) {
      await client.query(
        `INSERT INTO player_season_stats (
          id, player_id, season, competition, matches, minutes, goals, assists, yellow_cards, red_cards,
          goals_conceded, clean_sheets, penalties_saved, penalties_faced, saves, hard_saves,
          win_rate_pct, finals_played, extra_stats, data_completeness, source, source_url, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)`,
        [
          s.id, s.player_id, s.season, s.competition, s.matches, s.minutes, s.goals, s.assists, s.yellow_cards, s.red_cards,
          s.goals_conceded, s.clean_sheets, s.penalties_saved, s.penalties_faced, s.saves, s.hard_saves,
          s.win_rate_pct, s.finals_played, JSON.stringify(s.extra_stats), s.data_completeness, s.source, s.source_url, s.updated_at,
        ]
      );
    }

    for (const h of parsed.honors) {
      await client.query(
        `INSERT INTO player_honors (id, player_id, title, year, competition)
         VALUES ($1,$2,$3,$4,$5)`,
        [h.id, h.player_id, h.title, h.year, h.competition]
      );
    }

    for (const d of parsed.curatedDuels) {
      await client.query(
        `INSERT INTO curated_duels (id, player_a_id, player_b_id, headline, category_tags, display_order, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [d.id, d.player_a_id, d.player_b_id, d.headline, d.category_tags, d.display_order, d.is_active]
      );
    }

    await client.query('COMMIT');

    await client.query('REFRESH MATERIALIZED VIEW CONCURRENTLY position_metric_benchmarks');

    const sanityRes = await client.query<{ total: string; invalid: string }>(
      `SELECT
        COUNT(*)::text AS total,
        COUNT(*) FILTER (
          WHERE sample_size <= 0
             OR min_val = 'NaN'::numeric
             OR max_val = 'NaN'::numeric
             OR p95_val = 'NaN'::numeric
        )::text AS invalid
      FROM position_metric_benchmarks`
    );

    const totalBenchmarks = Number(sanityRes.rows[0]?.total ?? '0');
    const invalidBenchmarks = Number(sanityRes.rows[0]?.invalid ?? '0');

    if (totalBenchmarks === 0 || invalidBenchmarks > 0) {
      throw new Error(`Sanity check falhou: total=${totalBenchmarks}, invalid=${invalidBenchmarks}`);
    }

    await client.query(
      `INSERT INTO catalog_metadata (id, version, content_hash, updated_at)
       VALUES (1, 1, $1, now())
       ON CONFLICT (id) DO UPDATE
       SET version = catalog_metadata.version + 1,
           content_hash = EXCLUDED.content_hash,
           updated_at = now()`,
      [contentHash]
    );

    console.log(`Publicação concluída com sucesso. Hash: ${contentHash} | Benchmarks: ${totalBenchmarks}`);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    if (lockAcquired) {
      await client.query('SELECT pg_advisory_unlock($1)', [PUBLISH_LOCK_KEY]);
    }
    await client.end();
  }
}

const targetFile = process.argv[2] ?? 'supabase/seed/data/catalog.json';

publishCatalog(targetFile).catch((err) => {
  console.error(err);
  process.exit(1);
});