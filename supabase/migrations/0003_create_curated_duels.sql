CREATE TABLE curated_duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_a_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  player_b_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  headline text NOT NULL,
  category_tags text[] NOT NULL DEFAULT '{}',
  display_order int NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  CHECK (player_a_id <> player_b_id)
);