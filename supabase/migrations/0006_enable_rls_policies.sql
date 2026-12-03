ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_club_stints ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_career_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_season_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_honors ENABLE ROW LEVEL SECURITY;
ALTER TABLE metric_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE curated_duels ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog_metadata ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_players" ON players FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_stints" ON player_club_stints FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_career_stats" ON player_career_stats FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_season_stats" ON player_season_stats FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_honors" ON player_honors FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_metrics" ON metric_definitions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_duels" ON curated_duels FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public_read_metadata" ON catalog_metadata FOR SELECT TO anon, authenticated USING (true);

GRANT SELECT ON position_metric_benchmarks, club_records_view TO anon, authenticated;