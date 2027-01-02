create table if not exists public.bp_state (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  season     text        not null,
  xp         integer     not null default 0,
  claimed    integer[]   not null default '{}',
  equipped   jsonb       not null default '{}'::jsonb,
  week       text        not null default '',
  progress   jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bp_look (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  look       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.bp_matches (
  id         text        primary key check (char_length(id) between 6 and 64),
  p1         uuid        not null references auth.users (id) on delete cascade,
  p2         uuid        not null references auth.users (id) on delete cascade,
  reports    jsonb       not null default '{}'::jsonb,
  status     text        not null default 'pending',
  created_at timestamptz not null default now(),
  applied_at timestamptz
);

create index if not exists bp_matches_pair_idx on public.bp_matches (p1, p2, applied_at);

create table if not exists public.bp_rewards (
  season text    not null,
  tier   integer not null,
  kind   text    not null,
  key    text    not null default '',
  extra  text    not null default '',
  primary key (season, tier)
);

create table if not exists public.bp_owned (
  user_id uuid    not null references auth.users (id) on delete cascade,
  season  text    not null,
  tier    integer not null,
  primary key (user_id, season, tier)
);

alter table public.bp_matches add column if not exists started jsonb not null default '{}'::jsonb;

alter table public.bp_owned enable row level security;
alter table public.bp_state enable row level security;
alter table public.bp_look enable row level security;
alter table public.bp_matches enable row level security;
alter table public.bp_rewards enable row level security;

drop policy if exists "bp_state_read_own" on public.bp_state;
create policy "bp_state_read_own" on public.bp_state for select using (auth.uid() = user_id);

drop policy if exists "bp_look_read_all" on public.bp_look;
create policy "bp_look_read_all" on public.bp_look for select using (true);

drop policy if exists "bp_rewards_read_all" on public.bp_rewards;
create policy "bp_rewards_read_all" on public.bp_rewards for select using (true);

create or replace function public.bp_season_no(t timestamptz default now())
returns integer
language sql
stable
as $$
  select case when (t at time zone 'Europe/Kiev')::date < date '2026-12-28' then 0
    else ((t at time zone 'Europe/Kiev')::date - date '2026-12-28') / 28 + 1 end;
$$;

create or replace function public.bp_season()
returns text
language sql
stable
as $$
  select 'S' || public.bp_season_no();
$$;

create or replace function public.bp_season_end()
returns timestamptz
language sql
stable
as $$
  select ((date '2026-12-28' + 28 * public.bp_season_no()) :: timestamp) at time zone 'Europe/Kiev';
$$;

create or replace function public.bp_reward_season(p_season text)
returns text
language sql
stable
as $$
  select coalesce(
    (select season from public.bp_rewards where season = p_season limit 1),
    (select max(season) from public.bp_rewards)
  );
$$;

create or replace function public.bp_xp_per_level()
returns integer
language sql
immutable
as $$
  select 1000;
$$;

create or replace function public.bp_level(p_xp integer)
returns integer
language sql
immutable
as $$
  select least(30, 1 + greatest(0, p_xp) / public.bp_xp_per_level());
$$;

delete from public.bp_rewards where season = 'S1';
insert into public.bp_rewards (season, tier, kind, key, extra) values
  ('S1', 1, 'frame', 'chain', ''),
  ('S1', 2, 'holo', 'Sinbad/commanding_impact', ''),
  ('S1', 3, 'title', 'studentofwar', ''),
  ('S1', 4, 'holo', 'Medusa/a_momentary_glance', ''),
  ('S1', 5, 'frame', 'marble', ''),
  ('S1', 6, 'holo', 'Dracula/baptism_of_blood', ''),
  ('S1', 7, 'alt', 'Robin Hood/a_hunters_eye', ''),
  ('S1', 8, 'title', 'shapeshifter', ''),
  ('S1', 9, 'frame', 'goldchain', ''),
  ('S1', 10, 'holo', 'Alice/drink_me', ''),
  ('S1', 11, 'frame', 'plasma', ''),
  ('S1', 12, 'holo', 'Ciri/blink', ''),
  ('S1', 13, 'alt', 'Ciri/blink', ''),
  ('S1', 14, 'frame', 'frostrunes', ''),
  ('S1', 15, 'title', 'littledragon', ''),
  ('S1', 16, 'frame', 'cursedfire', ''),
  ('S1', 17, 'alt', 'Dracula/beastform', ''),
  ('S1', 18, 'frame', 'redlightning', ''),
  ('S1', 19, 'alt', 'Donatello/quick_strike', ''),
  ('S1', 20, 'frame', 'arcane', ''),
  ('S1', 21, 'holo', 'King Arthur/command_the_storms', ''),
  ('S1', 22, 'alt', 'Leonardo/spatial_awareness', ''),
  ('S1', 23, 'frame', 'voidfire', ''),
  ('S1', 24, 'title', 'withoutfear', ''),
  ('S1', 25, 'frame', 'soulfire', ''),
  ('S1', 26, 'alt', 'Krang/iq', ''),
  ('S1', 27, 'frame', 'runes', ''),
  ('S1', 28, 'title', 'lakelady', ''),
  ('S1', 29, 'holo', '*', ''),
  ('S1', 30, 'bundle', 'fire', 'mischief');

create or replace function public.bp_week(t timestamptz default now())
returns text
language sql
stable
as $$
  select to_char(t at time zone 'Europe/Kiev', 'IYYY-"W"IW');
$$;

create or replace function public.bp_quests(p_week text)
returns jsonb
language plpgsql
immutable
as $$
declare
  seed integer := abs(hashtext(p_week));
  maps text[] := array['hells-kitchen', 'sherwood-forest', 'soho', 'baskerville-manor', 'marmoreal',
    'sarpedon', 'yukon', 'sanctum-sanctorum', 'king-solomons-mine', 'globe-theatre', 'venice', 'point-pleasant'];
  games integer := 10 + seed % 3;
  wins integer := 5 + (seed / 3) % 2;
  heroes integer := 6 + (seed / 7) % 2;
begin
  return jsonb_build_array(
    jsonb_build_object('id', 'games', 'goal', games, 'xp', 2500),
    jsonb_build_object('id', 'wins', 'goal', wins, 'xp', 2500),
    jsonb_build_object('id', 'heroes', 'goal', heroes, 'xp', 2000),
    jsonb_build_object('id', 'map', 'goal', 2, 'xp', 1750, 'map', maps[1 + (seed / 11) % array_length(maps, 1)])
  );
end;
$$;

create or replace function public.bp_roll(uid uuid)
returns public.bp_state
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.bp_state;
begin
  insert into public.bp_state (user_id, season, week)
    values (uid, public.bp_season(), public.bp_week())
    on conflict (user_id) do nothing;
  select * into s from public.bp_state where user_id = uid for update;
  if s.season <> public.bp_season() then
    if s.xp > 0 then
      insert into public.bp_owned (user_id, season, tier)
        select uid, season, tier from public.bp_rewards
        where season = public.bp_reward_season(s.season) and tier <= public.bp_level(s.xp)
        on conflict do nothing;
    end if;
    s.season := public.bp_season();
    s.xp := 0;
    s.week := public.bp_week();
    s.progress := '{}'::jsonb;
  elsif s.week <> public.bp_week() then
    s.week := public.bp_week();
    s.progress := '{}'::jsonb;
  end if;
  update public.bp_state set season = s.season, xp = s.xp, week = s.week, progress = s.progress where user_id = uid;
  return s;
end;
$$;

create or replace function public.bp_view(s public.bp_state)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'season', s.season,
    'seasonNo', public.bp_season_no(),
    'seasonEnd', public.bp_season_end(),
    'weekNo', case when public.bp_season_no() = 0 then 0
      else ((now() at time zone 'Europe/Kiev')::date - date '2026-12-28') % 28 / 7 + 1 end,
    'xp', s.xp,
    'level', public.bp_level(s.xp),
    'perLevel', public.bp_xp_per_level(),
    'claimed', coalesce((select jsonb_agg(o.tier order by o.tier) from public.bp_owned o
      where o.user_id = s.user_id and o.season = public.bp_reward_season(s.season)), '[]'::jsonb),
    'equipped', s.equipped,
    'week', s.week,
    'progress', s.progress,
    'quests', public.bp_quests(s.week)
  );
$$;

create or replace function public.bp_me()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  s public.bp_state;
begin
  if me is null then
    return null;
  end if;
  s := public.bp_roll(me);
  return public.bp_view(s);
end;
$$;

create or replace function public.bp_relook(uid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.bp_state;
  look jsonb := jsonb_build_object('cards', '{}'::jsonb);
  slot text;
  tier_n integer;
  from_season text;
  r public.bp_rewards;
  card text;
  had text;
begin
  select * into s from public.bp_state where user_id = uid;
  for slot, tier_n, from_season in select key, (value ->> 'tier')::integer,
      coalesce(value ->> 'season', public.bp_reward_season(s.season)) from jsonb_each(s.equipped) loop
    select * into r from public.bp_rewards where season = from_season and tier = tier_n;
    if r.tier is null or not exists (select 1 from public.bp_owned o
      where o.user_id = uid and o.season = from_season and o.tier = tier_n) then
      continue;
    end if;
    if slot = 'frame' then
      look := look || jsonb_build_object('frame', case when r.kind = 'bundle' then r.key else r.key end);
    elsif slot = 'title' then
      look := look || jsonb_build_object('title', case when r.kind = 'bundle' then r.extra else r.key end);
    elsif r.kind in ('alt', 'holo') then
      card := regexp_replace(slot, '^holo:', '');
      had := look -> 'cards' ->> card;
      look := jsonb_set(look, array['cards', card],
        to_jsonb(case when had is null or had = r.kind then r.kind else 'alt+holo' end));
    end if;
  end loop;
  insert into public.bp_look (user_id, look, updated_at) values (uid, look, now())
    on conflict (user_id) do update set look = excluded.look, updated_at = now();
end;
$$;

create or replace function public.bp_claim(p_tier integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  s public.bp_state;
begin
  if me is null then
    raise exception 'no-user';
  end if;
  s := public.bp_roll(me);
  if p_tier between 1 and public.bp_level(s.xp) then
    insert into public.bp_owned (user_id, season, tier)
      select me, season, tier from public.bp_rewards
      where season = public.bp_reward_season(s.season) and tier = p_tier
      on conflict do nothing;
  end if;
  return public.bp_view(s);
end;
$$;

create or replace function public.bp_equip(p_tier integer, p_card text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  s public.bp_state;
  r public.bp_rewards;
  slot text;
  pick text := coalesce(p_card, '');
begin
  if me is null then
    raise exception 'no-user';
  end if;
  s := public.bp_roll(me);
  select * into r from public.bp_rewards where season = public.bp_reward_season(s.season) and tier = p_tier;
  if r.tier is null or not exists (select 1 from public.bp_owned o
    where o.user_id = me and o.season = r.season and o.tier = p_tier) then
    return public.bp_view(s);
  end if;
  if r.kind in ('frame', 'bundle') then
    slot := 'frame';
  elsif r.kind = 'title' then
    slot := 'title';
  elsif r.key = '*' then
    if pick !~ '^[A-Za-z0-9 ._''-]{1,40}/[a-z0-9_]{1,80}$' then
      return public.bp_view(s);
    end if;
    slot := 'holo:' || pick;
  elsif r.kind = 'holo' then
    slot := 'holo:' || r.key;
  else
    slot := r.key;
  end if;
  if (s.equipped -> slot ->> 'tier')::integer = p_tier
    and coalesce(s.equipped -> slot ->> 'season', r.season) = r.season then
    s.equipped := s.equipped - slot;
  else
    if r.key = '*' then
      s.equipped := (select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
        from jsonb_each(s.equipped)
        where (value ->> 'tier')::integer <> p_tier or coalesce(value ->> 'season', r.season) <> r.season);
    end if;
    s.equipped := s.equipped || jsonb_build_object(slot, jsonb_build_object('tier', p_tier, 'season', r.season));
    if r.kind = 'bundle' then
      s.equipped := s.equipped || jsonb_build_object('title', jsonb_build_object('tier', p_tier, 'season', r.season));
    end if;
  end if;
  update public.bp_state set equipped = s.equipped, updated_at = now() where user_id = me;
  perform public.bp_relook(me);
  return public.bp_view(s);
end;
$$;

create or replace function public.bp_progress(uid uuid, p_hero text, p_map text, p_win boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.bp_state;
  p jsonb;
  q jsonb;
  done jsonb;
  heroes jsonb;
  value integer;
  gained integer := 0;
begin
  s := public.bp_roll(uid);
  p := s.progress;
  heroes := coalesce(p -> 'heroList', '[]'::jsonb);
  if not heroes ? p_hero then
    heroes := heroes || to_jsonb(p_hero);
  end if;
  p := p || jsonb_build_object(
    'games', coalesce((p ->> 'games')::integer, 0) + 1,
    'wins', coalesce((p ->> 'wins')::integer, 0) + (case when p_win then 1 else 0 end),
    'heroList', heroes,
    'heroes', jsonb_array_length(heroes)
  );
  done := coalesce(p -> 'done', '[]'::jsonb);
  for q in select * from jsonb_array_elements(public.bp_quests(s.week)) loop
    if q ->> 'id' = 'map' then
      if p_win and p_map = q ->> 'map' then
        p := p || jsonb_build_object('map', coalesce((p ->> 'map')::integer, 0) + 1);
      end if;
    end if;
    value := coalesce((p ->> (q ->> 'id'))::integer, 0);
    if value >= (q ->> 'goal')::integer and not done ? (q ->> 'id') then
      done := done || to_jsonb(q ->> 'id');
      gained := gained + (q ->> 'xp')::integer;
    end if;
  end loop;
  p := p || jsonb_build_object('done', done);
  update public.bp_state set progress = p, xp = xp + gained, updated_at = now() where user_id = uid;
end;
$$;

create or replace function public.bp_start(p_match text, p_foe uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or p_foe is null or me = p_foe or p_match is null then
    raise exception 'bad-report';
  end if;
  insert into public.bp_matches (id, p1, p2)
    values (p_match, least(me, p_foe), greatest(me, p_foe))
    on conflict (id) do nothing;
  update public.bp_matches set started = started || jsonb_build_object(me::text, now())
    where id = p_match and me in (p1, p2) and p_foe in (p1, p2);
end;
$$;

create or replace function public.bp_report(p_match text, p_foe uuid, p_info jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  m public.bp_matches;
  mine jsonb;
  theirs jsonb;
  today_count integer;
  gone boolean := coalesce((p_info ->> 'left')::boolean, false);
begin
  if me is null or p_foe is null or me = p_foe or p_match is null then
    raise exception 'bad-report';
  end if;
  mine := jsonb_build_object(
    'hero', left(coalesce(p_info ->> 'hero', ''), 40),
    'foeHero', left(coalesce(p_info ->> 'foeHero', ''), 40),
    'map', left(coalesce(p_info ->> 'map', ''), 40),
    'win', coalesce((p_info ->> 'win')::boolean, false),
    'turns', least(999, greatest(0, coalesce((p_info ->> 'turns')::integer, 0)))
  );
  insert into public.bp_matches (id, p1, p2)
    values (p_match, least(me, p_foe), greatest(me, p_foe))
    on conflict (id) do nothing;
  select * into m from public.bp_matches where id = p_match for update;
  if not (me in (m.p1, m.p2) and p_foe in (m.p1, m.p2)) then
    raise exception 'bad-match';
  end if;
  theirs := m.reports -> p_foe::text;
  if m.status = 'left' then
    if not gone and not m.reports ? me::text and mine ->> 'hero' = theirs ->> 'foeHero'
      and mine ->> 'map' = theirs ->> 'map' then
      perform public.bp_progress(me, mine ->> 'hero', mine ->> 'map', (mine ->> 'win')::boolean);
      m.status := 'applied';
      update public.bp_matches set reports = m.reports || jsonb_build_object(me::text, mine), status = m.status where id = m.id;
    end if;
    return m.status;
  end if;
  if m.status <> 'pending' then
    return m.status;
  end if;
  if gone then
    if theirs is not null or not (m.started ? me::text and m.started ? p_foe::text)
      or mine ->> 'hero' = '' or (mine ->> 'turns')::integer < 3 then
      return m.status;
    end if;
    select count(*) into today_count from public.bp_matches
      where p1 = m.p1 and p2 = m.p2 and status in ('applied', 'left')
        and (applied_at at time zone 'Europe/Kiev')::date = (now() at time zone 'Europe/Kiev')::date;
    if today_count >= 3 then
      m.status := 'limit';
    else
      perform public.bp_progress(me, mine ->> 'hero', mine ->> 'map', true);
      m.status := 'left';
      m.applied_at := now();
    end if;
    update public.bp_matches set reports = m.reports || jsonb_build_object(me::text, mine),
      status = m.status, applied_at = m.applied_at where id = m.id;
    return m.status;
  end if;
  m.reports := m.reports || jsonb_build_object(me::text, mine);
  if theirs is null then
    update public.bp_matches set reports = m.reports where id = m.id;
    return 'pending';
  end if;
  if mine ->> 'hero' = '' or mine ->> 'hero' <> theirs ->> 'foeHero' or mine ->> 'foeHero' <> theirs ->> 'hero'
    or mine ->> 'map' <> theirs ->> 'map' or (mine ->> 'win')::boolean = (theirs ->> 'win')::boolean then
    m.status := 'conflict';
  elsif least((mine ->> 'turns')::integer, (theirs ->> 'turns')::integer) < 3 then
    m.status := 'short';
  else
    select count(*) into today_count from public.bp_matches
      where p1 = m.p1 and p2 = m.p2 and status in ('applied', 'left')
        and (applied_at at time zone 'Europe/Kiev')::date = (now() at time zone 'Europe/Kiev')::date;
    if today_count >= 3 then
      m.status := 'limit';
    else
      perform public.bp_progress(me, mine ->> 'hero', mine ->> 'map', (mine ->> 'win')::boolean);
      perform public.bp_progress(p_foe, theirs ->> 'hero', theirs ->> 'map', (theirs ->> 'win')::boolean);
      m.status := 'applied';
      m.applied_at := now();
    end if;
  end if;
  update public.bp_matches set reports = m.reports, status = m.status, applied_at = m.applied_at where id = m.id;
  return m.status;
end;
$$;

revoke all on function public.bp_roll(uuid) from public, anon, authenticated;
revoke all on function public.bp_relook(uuid) from public, anon, authenticated;
revoke all on function public.bp_progress(uuid, text, text, boolean) from public, anon, authenticated;
grant execute on function public.bp_me() to authenticated;
grant execute on function public.bp_claim(integer) to authenticated;
grant execute on function public.bp_equip(integer, text) to authenticated;
grant execute on function public.bp_report(text, uuid, jsonb) to authenticated;
grant execute on function public.bp_start(text, uuid) to authenticated;

update public.bp_state s set equipped = (
  select coalesce(jsonb_object_agg(e.key,
    case
      when e.value ? 'season' then e.value
      when e.key = 'Ciri/blink' and e.value ->> 'tier' = '12' then jsonb_build_object('tier', 13)
      when e.key = 'holo:Ciri/blink' and e.value ->> 'tier' = '13' then jsonb_build_object('tier', 12)
      else e.value
    end), '{}'::jsonb)
  from jsonb_each(s.equipped) e
);
update public.bp_state s set equipped = (
  select coalesce(jsonb_object_agg(
    case when not e.value ? 'season' and e.key not like 'holo:%' and exists (
      select 1 from public.bp_rewards r
      where r.season = public.bp_reward_season(s.season)
        and r.tier = (e.value ->> 'tier')::integer and r.kind = 'holo'
    ) then 'holo:' || e.key else e.key end,
    case when e.value ? 'season' then e.value
      else e.value || jsonb_build_object('season', public.bp_reward_season(s.season)) end), '{}'::jsonb)
  from jsonb_each(s.equipped) e
);
insert into public.bp_owned (user_id, season, tier)
  select s.user_id, public.bp_reward_season(s.season), t from public.bp_state s, unnest(s.claimed) t
  on conflict do nothing;
select public.bp_relook(user_id) from public.bp_state;
