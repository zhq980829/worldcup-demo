create table if not exists teams (
  id text primary key,
  provider text not null default 'manual_seed',
  provider_team_id text,
  code text not null unique,
  name text not null,
  country_code text,
  flag text,
  source_url text,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists players (
  id text primary key,
  provider text not null default 'manual_seed',
  provider_player_id text,
  name text not null,
  display_name text,
  nationality text,
  position text not null,
  detailed_position text,
  club_name text,
  rating integer,
  avatar_url text,
  avatar_cutout_path text,
  avatar_source text,
  avatar_license_name text,
  avatar_license_url text,
  avatar_author text,
  avatar_attribution text,
  source_url text,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists team_squad_members (
  id text primary key,
  team_id text not null references teams(id),
  player_id text not null references players(id),
  competition text not null,
  season text not null,
  shirt_number integer,
  squad_status text not null check (squad_status in ('preliminary', 'final', 'fallback')),
  is_active boolean not null default true,
  source_url text,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (team_id, player_id, competition, season)
);

create table if not exists data_sync_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  target_type text not null,
  target_id text not null,
  status text not null check (status in ('success', 'failed', 'partial')),
  message text,
  synced_at timestamptz not null default now()
);

create index if not exists idx_players_position on players(position);
create index if not exists idx_team_squad_members_team on team_squad_members(team_id);
create index if not exists idx_team_squad_members_player on team_squad_members(player_id);
