CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  nickname text,
  shirt_number int,
  position text NOT NULL CHECK (position IN ('GK', 'DF', 'MF', 'FW')),
  detailed_position text,
  is_current boolean NOT NULL DEFAULT false,
  bio_short text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE player_club_stints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  start_year int NOT NULL,
  end_year int,
  is_active boolean NOT NULL DEFAULT false
);

CREATE TABLE player_honors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  title text NOT NULL,
  year int NOT NULL,
  competition text NOT NULL
);

CREATE TABLE catalog_metadata (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  version int NOT NULL DEFAULT 1,
  content_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);