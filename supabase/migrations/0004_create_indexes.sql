CREATE INDEX idx_players_position_current ON players (position, is_current);
CREATE INDEX idx_players_name_trgm ON players USING gin (name gin_trgm_ops);
CREATE INDEX idx_players_nickname_trgm ON players USING gin (nickname gin_trgm_ops);

CREATE INDEX idx_player_club_stints_player ON player_club_stints (player_id);
CREATE INDEX idx_player_club_stints_years ON player_club_stints (start_year, end_year);

CREATE INDEX idx_player_season_stats_official
  ON player_season_stats (player_id, season)
  WHERE competition = 'ALL_OFFICIAL';

CREATE INDEX idx_player_honors_player ON player_honors (player_id);
CREATE INDEX idx_curated_duels_active_order ON curated_duels (is_active, display_order);