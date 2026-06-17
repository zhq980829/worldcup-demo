insert into teams (id, provider, code, name, country_code, flag, source_url, source_updated_at)
values (
  'team-por',
  'manual_seed',
  'POR',
  'Portugal',
  'POR',
  'PT',
  'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad',
  '2026-05-19T00:00:00Z'
)
on conflict (id) do update set
  name = excluded.name,
  source_url = excluded.source_url,
  source_updated_at = excluded.source_updated_at,
  updated_at = now();

insert into players (id, provider, name, display_name, nationality, position, club_name, rating, source_url, source_updated_at)
values
  ('por-diogo-costa', 'manual_seed', 'Diogo Costa', 'Diogo Costa', 'POR', 'GK', 'Porto', 88, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-jose-sa', 'manual_seed', 'Jose Sa', 'Jose Sa', 'POR', 'GK', 'Wolverhampton Wanderers', 82, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-rui-silva', 'manual_seed', 'Rui Silva', 'Rui Silva', 'POR', 'GK', 'Sporting CP', 80, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-ricardo-velho', 'manual_seed', 'Ricardo Velho', 'Ricardo Velho', 'POR', 'GK', 'Genclerbirligi', 78, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-ruben-dias', 'manual_seed', 'Ruben Dias', 'Ruben Dias', 'POR', 'CB', 'Manchester City', 90, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-joao-cancelo', 'manual_seed', 'Joao Cancelo', 'Joao Cancelo', 'POR', 'RB', 'Barcelona', 87, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-nelson-semedo', 'manual_seed', 'Nelson Semedo', 'Nelson Semedo', 'POR', 'RB', 'Fenerbahce', 81, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-nuno-mendes', 'manual_seed', 'Nuno Mendes', 'Nuno Mendes', 'POR', 'LB', 'Paris Saint-Germain', 88, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-diogo-dalot', 'manual_seed', 'Diogo Dalot', 'Diogo Dalot', 'POR', 'RB', 'Manchester United', 83, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-goncalo-inacio', 'manual_seed', 'Goncalo Inacio', 'Goncalo Inacio', 'POR', 'CB', 'Sporting CP', 84, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-renato-veiga', 'manual_seed', 'Renato Veiga', 'Renato Veiga', 'POR', 'CB', 'Villarreal', 80, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-tomas-araujo', 'manual_seed', 'Tomas Araujo', 'Tomas Araujo', 'POR', 'CB', 'Benfica', 79, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-bernardo-silva', 'manual_seed', 'Bernardo Silva', 'Bernardo Silva', 'POR', 'AM', 'Manchester City', 89, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-bruno-fernandes', 'manual_seed', 'Bruno Fernandes', 'Bruno Fernandes', 'POR', 'CAM', 'Manchester United', 90, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-ruben-neves', 'manual_seed', 'Ruben Neves', 'Ruben Neves', 'POR', 'DM', 'Al-Hilal', 83, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-vitinha', 'manual_seed', 'Vitinha', 'Vitinha', 'POR', 'CM', 'Paris Saint-Germain', 89, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-joao-neves', 'manual_seed', 'Joao Neves', 'Joao Neves', 'POR', 'CM', 'Paris Saint-Germain', 86, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-matheus-nunes', 'manual_seed', 'Matheus Nunes', 'Matheus Nunes', 'POR', 'CM', 'Manchester City', 83, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-francisco-trincao', 'manual_seed', 'Francisco Trincao', 'Francisco Trincao', 'POR', 'AM', 'Sporting CP', 82, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-samu-costa', 'manual_seed', 'Samu Costa', 'Samu Costa', 'POR', 'DM', 'Mallorca', 80, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-cristiano-ronaldo', 'manual_seed', 'Cristiano Ronaldo', 'Cristiano Ronaldo', 'POR', 'ST', 'Al-Nassr', 89, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-joao-felix', 'manual_seed', 'Joao Felix', 'Joao Felix', 'POR', 'AM', 'Al-Nassr', 84, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-rafael-leao', 'manual_seed', 'Rafael Leao', 'Rafael Leao', 'POR', 'LW', 'Milan', 87, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-goncalo-guedes', 'manual_seed', 'Goncalo Guedes', 'Goncalo Guedes', 'POR', 'LW', 'Real Sociedad', 81, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-goncalo-ramos', 'manual_seed', 'Goncalo Ramos', 'Goncalo Ramos', 'POR', 'ST', 'Paris Saint-Germain', 84, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-pedro-neto', 'manual_seed', 'Pedro Neto', 'Pedro Neto', 'POR', 'RW', 'Chelsea', 84, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z'),
  ('por-francisco-conceicao', 'manual_seed', 'Francisco Conceicao', 'Francisco Conceicao', 'POR', 'RW', 'Juventus', 83, 'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad', '2026-05-19T00:00:00Z')
on conflict (id) do update set
  name = excluded.name,
  display_name = excluded.display_name,
  position = excluded.position,
  club_name = excluded.club_name,
  rating = excluded.rating,
  source_url = excluded.source_url,
  source_updated_at = excluded.source_updated_at,
  updated_at = now();

insert into team_squad_members (id, team_id, player_id, competition, season, squad_status, is_active, source_url, source_updated_at)
select
  'por-2026-' || id,
  'team-por',
  id,
  'FIFA World Cup 2026',
  '2026',
  'preliminary',
  true,
  'https://www.fourfourtwo.com/team/portugal-world-cup-2026-squad',
  '2026-05-19T00:00:00Z'
from players
where id like 'por-%'
on conflict (team_id, player_id, competition, season) do update set
  squad_status = excluded.squad_status,
  is_active = excluded.is_active,
  source_url = excluded.source_url,
  source_updated_at = excluded.source_updated_at,
  updated_at = now();
