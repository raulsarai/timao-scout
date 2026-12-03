INSERT INTO metric_definitions (
  key, label, short_label, unit, precision, tie_tolerance, higher_is_better, is_individual, is_rate, positions, min_sample_matches, min_sample_minutes, description
) VALUES
  ('matches', 'Jogos', 'Jogos', NULL, 0, 0, true, false, false, ARRAY['GK','DF','MF','FW'], 0, 0, 'Total de partidas oficiais disputadas pelo clube.'),
  ('minutes', 'Minutos Jogados', 'Min', 'min', 0, 0, true, false, false, ARRAY['GK','DF','MF','FW'], 0, 0, 'Total de minutos em campo em partidas oficiais.'),
  ('goals', 'Gols', 'Gols', NULL, 0, 0, true, true, false, ARRAY['DF','MF','FW'], 0, 0, 'Total de gols marcados em partidas oficiais.'),
  ('assists', 'Assistências', 'Assist.', NULL, 0, 0, true, true, false, ARRAY['DF','MF','FW'], 0, 0, 'Total de assistências registradas em partidas oficiais.'),
  ('goals_per_match', 'Gols / Jogo', 'Gols/J', NULL, 2, 0.01, true, true, true, ARRAY['DF','MF','FW'], 20, 0, 'Média de gols marcados por partida oficial.'),
  ('assists_per_match', 'Assistências / Jogo', 'Ass/J', NULL, 2, 0.01, true, true, true, ARRAY['DF','MF','FW'], 20, 0, 'Média de assistências por partida oficial.'),
  ('goals_per_90', 'Gols / 90''', 'Gols/90', NULL, 2, 0.01, true, true, true, ARRAY['DF','MF','FW'], 0, 1800, 'Gols marcados a cada 90 minutos em campo.'),
  ('assists_per_90', 'Assistências / 90''', 'Ass/90', NULL, 2, 0.01, true, true, true, ARRAY['DF','MF','FW'], 0, 1800, 'Assistências a cada 90 minutos em campo.'),
  ('clean_sheets', 'Jogos sem Sofrer Gols', 'Clean Sheets', NULL, 0, 0, true, true, false, ARRAY['GK','DF'], 0, 0, 'Partidas oficiais encerradas sem sofrer gols.'),
  ('clean_sheets_pct', '% Jogos sem Sofrer Gols', '% CS', '%', 1, 0.1, true, true, true, ARRAY['GK','DF'], 20, 0, 'Percentual de partidas sem sofrer gols.'),
  ('goals_conceded', 'Gols Sofridos', 'Gols Sof.', NULL, 0, 0, false, true, false, ARRAY['GK'], 0, 0, 'Total de gols sofridos em partidas oficiais.'),
  ('goals_conceded_per_match', 'Gols Sofridos / Jogo', 'GS/J', NULL, 2, 0.01, false, true, true, ARRAY['GK'], 20, 0, 'Média de gols sofridos por partida oficial.'),
  ('goals_conceded_per_90', 'Gols Sofridos / 90''', 'GS/90', NULL, 2, 0.01, false, true, true, ARRAY['GK'], 0, 1800, 'Gols sofridos a cada 90 minutos em campo.'),
  ('saves', 'Defesas', 'Defesas', NULL, 0, 0, true, true, false, ARRAY['GK'], 0, 0, 'Total de defesas registradas.'),
  ('saves_per_match', 'Defesas / Jogo', 'Def/J', NULL, 2, 0.01, true, true, true, ARRAY['GK'], 20, 0, 'Média de defesas por partida.'),
  ('saves_per_90', 'Defesas / 90''', 'Def/90', NULL, 2, 0.01, true, true, true, ARRAY['GK'], 0, 1800, 'Defesas a cada 90 minutos em campo.'),
  ('hard_saves', 'Defesas Difíceis', 'Def. Dif.', NULL, 0, 0, true, true, false, ARRAY['GK'], 0, 0, 'Total de defesas de alto grau de dificuldade.'),
  ('penalties_saved', 'Pênaltis Defendidos', 'Pên. Def.', NULL, 0, 0, true, true, false, ARRAY['GK'], 0, 0, 'Total de cobranças de pênalti defendidas.'),
  ('yellow_cards_per_match', 'Cartões Amarelos / Jogo', 'Amarelos/J', NULL, 2, 0.01, false, true, true, ARRAY['GK','DF','MF','FW'], 20, 0, 'Média de cartões amarelos recebidos por partida.'),
  ('win_rate_pct', 'Aproveitamento', 'Aprov.', '%', 1, 0.1, true, false, true, ARRAY['GK','DF','MF','FW'], 20, 0, 'Percentual de pontos conquistados em campo.'),
  ('finals_played', 'Finais Disputadas', 'Finais', NULL, 0, 0, true, false, false, ARRAY['GK','DF','MF','FW'], 0, 0, 'Quantidade de finais oficiais disputadas pelo clube.')
ON CONFLICT (key) DO NOTHING;