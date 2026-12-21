create extension if not exists pgcrypto with schema extensions;

alter table public.leaderboard add column if not exists card jsonb;
alter table public.leaderboard add column if not exists updated_at timestamptz not null default now();

create table if not exists public.moderators (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.moderators enable row level security;

create table if not exists public.bans (
  id         bigserial   primary key,
  user_id    uuid        not null references auth.users (id) on delete cascade,
  kind       text        not null check (kind in ('full', 'chat', 'images')),
  reason     text        not null default '' check (char_length(reason) <= 300),
  until      timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid,
  lifted_at  timestamptz,
  lifted_by  uuid
);
create index if not exists bans_user_idx on public.bans (user_id);
alter table public.bans enable row level security;

create table if not exists public.reports (
  id         bigserial   primary key,
  reporter   uuid        not null references auth.users (id) on delete cascade,
  target     uuid        not null references auth.users (id) on delete cascade,
  place      text        not null check (place in ('profile', 'game', 'chat')),
  reason     text        not null check (reason in ('images', 'nick', 'chat', 'cheating', 'griefing', 'other')),
  details    text        not null default '' check (char_length(details) <= 500),
  context    jsonb       not null default '{}'::jsonb check (pg_column_size(context) <= 20000),
  created_at timestamptz not null default now(),
  status     text        not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  handled_by uuid,
  handled_at timestamptz
);
create index if not exists reports_target_idx on public.reports (target, status);
create index if not exists reports_reporter_idx on public.reports (reporter, created_at);
alter table public.reports enable row level security;

create table if not exists public.image_checks (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  hash       text        not null,
  ok         boolean     not null,
  categories jsonb       not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, hash)
);
alter table public.image_checks enable row level security;

create table if not exists public.moderation_settings (
  id                  boolean primary key default true check (id),
  require_image_check boolean not null default false,
  hide_after          integer not null default 3 check (hide_after between 1 and 50),
  daily_reports       integer not null default 30 check (daily_reports between 1 and 1000)
);
insert into public.moderation_settings (id) values (true) on conflict (id) do nothing;
alter table public.moderation_settings enable row level security;

create or replace function public.is_moderator()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.moderators where user_id = auth.uid());
$$;

create or replace function public.active_bans(uid uuid)
returns setof public.bans
language sql stable security definer set search_path = public
as $$
  select * from public.bans
  where user_id = uid and lifted_at is null and (until is null or until > now());
$$;

create or replace function public.ban_kinds(uid uuid)
returns text[]
language sql stable security definer set search_path = public
as $$
  select coalesce(array_agg(distinct kind), '{}') from public.active_bans(uid);
$$;

create or replace function public.my_moderation()
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return null;
  end if;
  return jsonb_build_object(
    'uid', uid,
    'moderator', exists (select 1 from public.moderators where user_id = uid),
    'claimable', not exists (select 1 from public.moderators),
    'bans', coalesce((
      select jsonb_agg(jsonb_build_object('kind', kind, 'reason', reason, 'until', until) order by created_at)
      from public.active_bans(uid)
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.claim_moderator()
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'auth-required';
  end if;
  lock table public.moderators in exclusive mode;
  if exists (select 1 from public.moderators) then
    raise exception 'already-claimed';
  end if;
  insert into public.moderators (user_id) values (auth.uid());
  return true;
end;
$$;

create or replace function public.hide_images(uid uuid, hidden boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform set_config('app.moderation', '1', true);
  update public.leaderboard
  set card = case
    when hidden then coalesce(card, '{}'::jsonb) || '{"imagesHidden": true}'::jsonb
    else coalesce(card, '{}'::jsonb) - 'imagesHidden'
  end
  where user_id = uid;
  perform set_config('app.moderation', '', true);
end;
$$;

create or replace function public.clear_images(uid uuid)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  perform set_config('app.moderation', '1', true);
  update public.leaderboard
  set card = coalesce(card, '{}'::jsonb) - 'imagesHidden'
    || '{"avatarImg": "", "bannerImg": "", "cardImg": ""}'::jsonb
  where user_id = uid;
  perform set_config('app.moderation', '', true);
end;
$$;

create or replace function public.report_player(
  p_target uuid,
  p_place text,
  p_reason text,
  p_details text default '',
  p_context jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  settings public.moderation_settings;
  existing bigint;
  reporters integer;
begin
  if me is null then
    raise exception 'auth-required';
  end if;
  if p_target is null or p_target = me then
    raise exception 'bad-target';
  end if;
  select * into settings from public.moderation_settings where id;
  if (select count(*) from public.reports where reporter = me and created_at > now() - interval '1 day')
     >= settings.daily_reports then
    raise exception 'too-many-reports';
  end if;
  select id into existing from public.reports
  where reporter = me and target = p_target and reason = p_reason and status = 'open'
  limit 1;
  if existing is not null then
    update public.reports
    set details = left(coalesce(p_details, ''), 500),
        context = coalesce(p_context, '{}'::jsonb),
        place = p_place,
        created_at = now()
    where id = existing;
  else
    insert into public.reports (reporter, target, place, reason, details, context)
    values (me, p_target, p_place, p_reason, left(coalesce(p_details, ''), 500), coalesce(p_context, '{}'::jsonb));
  end if;
  if p_reason = 'images' then
    select count(distinct reporter) into reporters from public.reports
    where target = p_target and reason = 'images' and status = 'open';
    if reporters >= settings.hide_after then
      perform public.hide_images(p_target, true);
      return jsonb_build_object('ok', true, 'hidden', true);
    end if;
  end if;
  return jsonb_build_object('ok', true, 'hidden', false);
end;
$$;

create or replace function public.leaderboard_guard()
returns trigger
language plpgsql security definer set search_path = public, extensions
as $$
declare
  kinds text[];
  require_check boolean;
  old_card jsonb := '{}'::jsonb;
  next_card jsonb;
  field text;
  value text;
begin
  if current_setting('app.moderation', true) = '1' then
    return new;
  end if;
  kinds := public.ban_kinds(new.user_id);
  if tg_op = 'UPDATE' then
    old_card := coalesce(old.card, '{}'::jsonb);
    if 'full' = any(kinds) then
      new.nick := old.nick;
    end if;
  end if;
  if new.card is null then
    return new;
  end if;
  select coalesce(require_image_check, false) into require_check from public.moderation_settings where id;
  next_card := new.card - 'imagesHidden';
  if old_card ? 'imagesHidden' then
    next_card := next_card || jsonb_build_object('imagesHidden', old_card -> 'imagesHidden');
  end if;
  foreach field in array array['avatarImg', 'bannerImg', 'cardImg'] loop
    value := next_card ->> field;
    if coalesce(value, '') <> '' and value is distinct from (old_card ->> field) and (
      'images' = any(kinds)
      or 'full' = any(kinds)
      or (require_check and not exists (
        select 1 from public.image_checks
        where user_id = new.user_id and ok and hash = encode(digest(value, 'sha256'), 'hex')
      ))
    ) then
      next_card := jsonb_set(next_card, array[field], coalesce(old_card -> field, '""'::jsonb));
    end if;
  end loop;
  new.card := next_card;
  return new;
end;
$$;

drop trigger if exists leaderboard_guard on public.leaderboard;
create trigger leaderboard_guard
  before insert or update on public.leaderboard
  for each row execute function public.leaderboard_guard();

create or replace function public.assert_moderator()
returns uuid
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'not-moderator';
  end if;
  return auth.uid();
end;
$$;

create or replace function public.mod_player_json(uid uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'id', uid,
    'nick', coalesce(l.nick, ''),
    'avatar', coalesce(l.avatar, ''),
    'card', jsonb_build_object(
      'avatarImg', coalesce(l.card ->> 'avatarImg', ''),
      'bannerImg', coalesce(l.card ->> 'bannerImg', ''),
      'cardImg', coalesce(l.card ->> 'cardImg', ''),
      'imagesHidden', coalesce((l.card ->> 'imagesHidden')::boolean, false)
    ),
    'bans', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id, 'kind', b.kind, 'reason', b.reason, 'until', b.until,
        'created_at', b.created_at, 'lifted_at', b.lifted_at
      ) order by b.created_at desc)
      from public.bans b where b.user_id = uid
    ), '[]'::jsonb)
  )
  from (select 1) one
  left join public.leaderboard l on l.user_id = uid;
$$;

create or replace function public.mod_reports(p_status text default 'open')
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform public.assert_moderator();
  return coalesce((
    select jsonb_agg(item order by last_at desc)
    from (
      select
        max(r.created_at) as last_at,
        public.mod_player_json(r.target) || jsonb_build_object(
          'reports', jsonb_agg(jsonb_build_object(
            'id', r.id,
            'reporter', r.reporter,
            'reporterNick', coalesce(l.nick, ''),
            'place', r.place,
            'reason', r.reason,
            'details', r.details,
            'context', r.context,
            'status', r.status,
            'created_at', r.created_at
          ) order by r.created_at desc)
        ) as item
      from public.reports r
      left join public.leaderboard l on l.user_id = r.reporter
      where r.status = p_status or p_status = 'all'
      group by r.target
      limit 200
    ) grouped
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mod_bans()
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform public.assert_moderator();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', b.id, 'user_id', b.user_id, 'nick', coalesce(l.nick, ''), 'kind', b.kind,
      'reason', b.reason, 'until', b.until, 'created_at', b.created_at
    ) order by b.created_at desc)
    from public.bans b
    left join public.leaderboard l on l.user_id = b.user_id
    where b.lifted_at is null and (b.until is null or b.until > now())
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mod_hidden()
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform public.assert_moderator();
  return coalesce((
    select jsonb_agg(public.mod_player_json(user_id))
    from public.leaderboard
    where coalesce((card ->> 'imagesHidden')::boolean, false)
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mod_search(p_query text)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  perform public.assert_moderator();
  return coalesce((
    select jsonb_agg(public.mod_player_json(user_id))
    from (
      select user_id from public.leaderboard
      where nick ilike '%' || replace(replace(p_query, '%', ''), '_', '') || '%'
         or user_id::text = p_query
      order by updated_at desc
      limit 30
    ) found
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mod_ban(
  p_user uuid,
  p_kind text,
  p_days integer default null,
  p_reason text default ''
)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := public.assert_moderator();
begin
  if p_user = me then
    raise exception 'bad-target';
  end if;
  insert into public.bans (user_id, kind, reason, until, created_by)
  values (
    p_user, p_kind, left(coalesce(p_reason, ''), 300),
    case when p_days is null then null else now() + make_interval(days => p_days) end,
    me
  );
  if p_kind in ('images', 'full') then
    perform public.clear_images(p_user);
  end if;
  update public.reports set status = 'resolved', handled_by = me, handled_at = now()
  where target = p_user and status = 'open';
end;
$$;

create or replace function public.mod_unban(p_id bigint)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := public.assert_moderator();
begin
  update public.bans set lifted_at = now(), lifted_by = me where id = p_id and lifted_at is null;
end;
$$;

create or replace function public.mod_images(p_user uuid, p_action text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := public.assert_moderator();
begin
  if p_action = 'clear' then
    perform public.clear_images(p_user);
    update public.reports set status = 'resolved', handled_by = me, handled_at = now()
    where target = p_user and reason = 'images' and status = 'open';
  elsif p_action = 'approve' then
    perform public.hide_images(p_user, false);
    update public.reports set status = 'dismissed', handled_by = me, handled_at = now()
    where target = p_user and reason = 'images' and status = 'open';
  else
    raise exception 'bad-action';
  end if;
end;
$$;

create or replace function public.mod_close_reports(p_user uuid, p_status text)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := public.assert_moderator();
begin
  if p_status not in ('resolved', 'dismissed') then
    raise exception 'bad-status';
  end if;
  update public.reports set status = p_status, handled_by = me, handled_at = now()
  where target = p_user and status = 'open';
end;
$$;

create or replace function public.mod_settings(p_require_image_check boolean default null)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  result public.moderation_settings;
begin
  perform public.assert_moderator();
  if p_require_image_check is not null then
    update public.moderation_settings set require_image_check = p_require_image_check where id;
  end if;
  select * into result from public.moderation_settings where id;
  return to_jsonb(result);
end;
$$;

revoke all on function public.active_bans(uuid) from public, anon, authenticated;
revoke all on function public.ban_kinds(uuid) from public, anon, authenticated;
revoke all on function public.hide_images(uuid, boolean) from public, anon, authenticated;
revoke all on function public.clear_images(uuid) from public, anon, authenticated;
revoke all on function public.leaderboard_guard() from public, anon, authenticated;
revoke all on function public.assert_moderator() from public, anon, authenticated;
revoke all on function public.mod_player_json(uuid) from public, anon, authenticated;

grant execute on function public.is_moderator() to authenticated;
grant execute on function public.my_moderation() to authenticated;
grant execute on function public.claim_moderator() to authenticated;
grant execute on function public.report_player(uuid, text, text, text, jsonb) to authenticated;
grant execute on function public.mod_reports(text) to authenticated;
grant execute on function public.mod_bans() to authenticated;
grant execute on function public.mod_hidden() to authenticated;
grant execute on function public.mod_search(text) to authenticated;
grant execute on function public.mod_ban(uuid, text, integer, text) to authenticated;
grant execute on function public.mod_unban(bigint) to authenticated;
grant execute on function public.mod_images(uuid, text) to authenticated;
grant execute on function public.mod_close_reports(uuid, text) to authenticated;
grant execute on function public.mod_settings(boolean) to authenticated;
