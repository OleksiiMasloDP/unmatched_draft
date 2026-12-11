create table if not exists public.ratings (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  nick       text        not null default '',
  season     text        not null,
  r          integer     not null default 1000,
  games      integer     not null default 0,
  wins       integer     not null default 0,
  cal        integer     not null default 0,
  peak       integer     not null default 0,
  hist       jsonb       not null default '{}'::jsonb,
  badges     jsonb       not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.ranked_matches (
  id         text        primary key check (char_length(id) between 8 and 64),
  p1         uuid        not null references auth.users (id) on delete cascade,
  p2         uuid        not null references auth.users (id) on delete cascade,
  reports    jsonb       not null default '{}'::jsonb,
  status     text        not null default 'pending',
  result     jsonb,
  created_at timestamptz not null default now(),
  applied_at timestamptz
);

create index if not exists ranked_matches_pair_idx on public.ranked_matches (p1, p2, applied_at);

create table if not exists public.season_results (
  season    text        primary key,
  field     integer     not null,
  standings jsonb       not null,
  closed_at timestamptz not null default now()
);

alter table public.ratings enable row level security;
alter table public.ranked_matches enable row level security;
alter table public.season_results enable row level security;

drop policy if exists "ratings_read_all" on public.ratings;
create policy "ratings_read_all" on public.ratings for select using (true);

drop policy if exists "ranked_matches_read_own" on public.ranked_matches;
create policy "ranked_matches_read_own" on public.ranked_matches
  for select using (auth.uid() = p1 or auth.uid() = p2);

drop policy if exists "season_results_read_all" on public.season_results;
create policy "season_results_read_all" on public.season_results for select using (true);

create or replace function public.season_key(t timestamptz default now())
returns text
language sql
stable
as $$
  select to_char(t at time zone 'Europe/Kiev', 'YYYY-MM');
$$;

create or replace function public.rating_roll(uid uuid)
returns public.ratings
language plpgsql
security definer
set search_path = public
as $$
declare
  cur text := public.season_key();
  rec public.ratings;
begin
  insert into public.ratings (user_id, season) values (uid, cur)
  on conflict (user_id) do nothing;
  select * into rec from public.ratings where user_id = uid for update;
  if rec.season <> cur then
    if rec.games > 0 and rec.cal >= 10 then
      rec.hist := rec.hist || jsonb_build_object(
        rec.season,
        jsonb_build_object('r', rec.r, 'games', rec.games, 'wins', rec.wins)
      );
    end if;
    if rec.cal >= 10 then
      rec.r := round(1000 + (rec.r - 1000) / 2.0);
    end if;
    rec.season := cur;
    rec.games := 0;
    rec.wins := 0;
    update public.ratings
      set hist = rec.hist, r = rec.r, season = rec.season, games = 0, wins = 0, updated_at = now()
      where user_id = uid;
  end if;
  return rec;
end;
$$;

create or replace function public.ranked_apply(m public.ranked_matches)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  a public.ratings;
  b public.ratings;
  a_win boolean := (m.reports ->> m.p1::text)::boolean;
  ka integer;
  kb integer;
  ea double precision;
  da integer;
  db integer;
  ra integer;
  rb integer;
  ca integer;
  cb integer;
begin
  a := public.rating_roll(m.p1);
  b := public.rating_roll(m.p2);
  ka := case when a.cal < 10 then 64 else 24 end;
  kb := case when b.cal < 10 then 64 else 24 end;
  ea := 1 / (1 + power(10, (b.r - a.r) / 400.0));
  ra := greatest(100, a.r + case when a_win then round(ka * (1 - ea))::integer
    else -round(ka * ea * (case when a.cal >= 10 and b.cal < 10 then 0.5 else 1 end))::integer end);
  rb := greatest(100, b.r + case when a_win then -round(kb * (1 - ea) * (case when b.cal >= 10 and a.cal < 10 then 0.5 else 1 end))::integer
    else round(kb * ea)::integer end);
  da := ra - a.r;
  db := rb - b.r;
  ca := least(10, a.cal + 1);
  cb := least(10, b.cal + 1);
  update public.ratings set
    r = ra, games = games + 1, wins = wins + (case when a_win then 1 else 0 end),
    cal = ca, peak = case when ca >= 10 then greatest(peak, ra) else peak end, updated_at = now()
    where user_id = m.p1;
  update public.ratings set
    r = rb, games = games + 1, wins = wins + (case when a_win then 0 else 1 end),
    cal = cb, peak = case when cb >= 10 then greatest(peak, rb) else peak end, updated_at = now()
    where user_id = m.p2;
  return jsonb_build_object(
    m.p1::text, jsonb_build_object('before', a.r, 'r', ra, 'delta', da, 'cal', ca),
    m.p2::text, jsonb_build_object('before', b.r, 'r', rb, 'delta', db, 'cal', cb)
  );
end;
$$;

create or replace function public.ranked_view(m public.ranked_matches, uid uuid)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object('status', m.status) || coalesce(m.result -> uid::text, '{}'::jsonb);
$$;

create or replace function public.report_ranked(p_match text, p_foe uuid, p_win boolean, p_nick text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  m public.ranked_matches;
  today_count integer;
  foe_report jsonb;
begin
  if me is null or p_foe is null or me = p_foe then
    raise exception 'bad-report';
  end if;
  insert into public.ranked_matches (id, p1, p2)
    values (p_match, least(me, p_foe), greatest(me, p_foe))
    on conflict (id) do nothing;
  select * into m from public.ranked_matches where id = p_match for update;
  if not (me in (m.p1, m.p2) and p_foe in (m.p1, m.p2)) then
    raise exception 'bad-match';
  end if;
  perform public.rating_roll(me);
  update public.ratings set nick = left(coalesce(p_nick, ''), 40) where user_id = me and coalesce(p_nick, '') <> '';
  if m.status <> 'pending' then
    return public.ranked_view(m, me);
  end if;
  m.reports := m.reports || jsonb_build_object(me::text, p_win);
  foe_report := m.reports -> p_foe::text;
  if foe_report is null then
    update public.ranked_matches set reports = m.reports where id = m.id;
    return public.ranked_view(m, me);
  end if;
  if (foe_report)::boolean = p_win then
    m.status := 'conflict';
  else
    select count(*) into today_count from public.ranked_matches
      where p1 = m.p1 and p2 = m.p2 and status = 'applied'
        and (applied_at at time zone 'Europe/Kiev')::date = (now() at time zone 'Europe/Kiev')::date;
    if today_count >= 3 then
      m.status := 'limit';
    else
      m.result := public.ranked_apply(m);
      m.status := 'applied';
      m.applied_at := now();
    end if;
  end if;
  update public.ranked_matches
    set reports = m.reports, status = m.status, result = m.result, applied_at = m.applied_at
    where id = m.id;
  return public.ranked_view(m, me);
end;
$$;

create or replace function public.ranked_result(p_match text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select public.ranked_view(m, auth.uid())
  from public.ranked_matches m
  where m.id = p_match and auth.uid() in (m.p1, m.p2);
$$;

create or replace function public.ranked_claim(p_match text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  foe uuid;
  m public.ranked_matches;
  today_count integer;
begin
  select * into m from public.ranked_matches where id = p_match for update;
  if m.id is null or not (me in (m.p1, m.p2)) then
    raise exception 'bad-match';
  end if;
  if m.status <> 'pending' then
    return public.ranked_view(m, me);
  end if;
  foe := case when me = m.p1 then m.p2 else m.p1 end;
  if (m.reports ->> me::text) is distinct from 'true'
    or (m.reports -> foe::text) is not null
    or m.created_at > now() - interval '3 minutes' then
    return public.ranked_view(m, me);
  end if;
  m.reports := m.reports || jsonb_build_object(foe::text, false, 'forfeit', foe::text);
  select count(*) into today_count from public.ranked_matches
    where p1 = m.p1 and p2 = m.p2 and status = 'applied'
      and (applied_at at time zone 'Europe/Kiev')::date = (now() at time zone 'Europe/Kiev')::date;
  if today_count >= 3 then
    m.status := 'limit';
  else
    m.result := public.ranked_apply(m);
    m.status := 'applied';
    m.applied_at := now();
  end if;
  update public.ranked_matches
    set reports = m.reports, status = m.status, result = m.result, applied_at = m.applied_at
    where id = m.id;
  return public.ranked_view(m, me);
end;
$$;

create or replace function public.ranked_void(p_match text, p_foe uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  m public.ranked_matches;
begin
  if me is null or p_foe is null or me = p_foe then
    raise exception 'bad-void';
  end if;
  insert into public.ranked_matches (id, p1, p2)
    values (p_match, least(me, p_foe), greatest(me, p_foe))
    on conflict (id) do nothing;
  select * into m from public.ranked_matches where id = p_match for update;
  if not (me in (m.p1, m.p2) and p_foe in (m.p1, m.p2)) then
    raise exception 'bad-match';
  end if;
  if m.status = 'pending' then
    update public.ranked_matches set status = 'void' where id = m.id;
    m.status := 'void';
  end if;
  return public.ranked_view(m, me);
end;
$$;

create or replace function public.ranked_today(p_foe uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from public.ranked_matches
  where p1 = least(auth.uid(), p_foe) and p2 = greatest(auth.uid(), p_foe)
    and status = 'applied'
    and (applied_at at time zone 'Europe/Kiev')::date = (now() at time zone 'Europe/Kiev')::date;
$$;

create or replace function public.close_season(p_season text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target text := coalesce(p_season, public.season_key(now() - interval '1 month'));
  total integer;
  table_rows jsonb;
  item jsonb;
  tier text;
  pos integer;
begin
  if target >= public.season_key() then
    return jsonb_build_object('closed', false);
  end if;
  if exists (select 1 from public.season_results where season = target) then
    return jsonb_build_object('closed', true);
  end if;
  perform pg_advisory_xact_lock(hashtext('close_season:' || target));
  if exists (select 1 from public.season_results where season = target) then
    return jsonb_build_object('closed', true);
  end if;
  with entries as (
    select user_id, nick,
      case when season = target and cal >= 10 then r else (hist -> target ->> 'r')::integer end as er,
      case when season = target and cal >= 10 then games else (hist -> target ->> 'games')::integer end as eg
    from public.ratings
  ), ranked as (
    select user_id, nick, er, eg,
      row_number() over (order by er desc, eg desc, nick asc) as place
    from entries where er is not null and eg >= 5
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', user_id, 'nick', nick, 'r', er, 'games', eg, 'place', place) order by place), '[]'::jsonb)
    into table_rows from ranked;
  total := jsonb_array_length(table_rows);
  for item in select * from jsonb_array_elements(table_rows) loop
    pos := (item ->> 'place')::integer;
    tier := case
      when total >= 4 and pos = 1 then 'p1'
      when total >= 4 and pos = 2 then 'p2'
      when total >= 4 and pos = 3 then 'p3'
      when total >= 20 and pos <= 10 then 'top10'
      when total >= 40 and pos <= 20 then 'top20'
      when total >= 100 and pos <= 50 then 'top50'
      when total >= 200 and pos <= 100 then 'top100'
      else null
    end;
    if tier is not null then
      update public.ratings
        set badges = badges || jsonb_build_array(jsonb_build_object('season', target, 'tier', tier, 'place', pos, 'field', total))
        where user_id = (item ->> 'id')::uuid;
    end if;
  end loop;
  insert into public.season_results (season, field, standings) values (target, total, table_rows);
  return jsonb_build_object('closed', true, 'field', total);
end;
$$;

revoke all on function public.rating_roll(uuid) from public, anon, authenticated;
revoke all on function public.ranked_apply(public.ranked_matches) from public, anon, authenticated;
grant execute on function public.report_ranked(text, uuid, boolean, text) to authenticated;
grant execute on function public.ranked_result(text) to authenticated;
grant execute on function public.ranked_today(uuid) to authenticated;
grant execute on function public.ranked_claim(text) to authenticated;
grant execute on function public.ranked_void(text, uuid) to authenticated;
grant execute on function public.close_season(text) to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('close-ranked-season', '5 0 1 * *', $cron$select public.close_season()$cron$);
  end if;
end $$;
