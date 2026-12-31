begin;
create schema if not exists gg_private;
revoke all on schema gg_private from public, anon, authenticated;

create table if not exists gg_private.readers (
  telegram_id bigint primary key check (telegram_id > 0),
  state jsonb not null default '{}' check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 8192),
  username text unique check (username ~ '^[a-z0-9_]{4,32}$'),
  friend_code text check (friend_code ~ '^[A-F0-9]{12}$'),
  signed_at bigint not null default 0,
  window_start timestamptz,
  attempts integer not null default 0
);
alter table gg_private.readers enable row level security;
revoke all on gg_private.readers from public, anon, authenticated;

-- Only gg-reader can supply the verified Telegram identity and the worker's code.
create or replace function public.gg_reader(
  p_id bigint, p_action text, p_signed bigint, p_username text default null,
  p_code text default null, p_patch jsonb default '{}', p_target text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r gg_private.readers;
  target_code text;
  k text;
  handle text := p_username;
begin
  if p_action = 'load' then
    -- Serialize claims to a recycled handle. An older session cannot reclaim it.
    if handle is not null then
      perform pg_advisory_xact_lock(hashtextextended(handle, 0));
    end if;
    insert into gg_private.readers(telegram_id) values (p_id) on conflict do nothing;
    select * into strict r from gg_private.readers where telegram_id = p_id for update;
    if p_signed >= r.signed_at then
      if exists(select 1 from gg_private.readers where username = handle
                and telegram_id <> p_id and signed_at >= p_signed) then
        handle := null;
      end if;
      update gg_private.readers set username = null, signed_at = p_signed
        where username = handle and telegram_id <> p_id;
      update gg_private.readers set username = handle, signed_at = p_signed,
        friend_code = coalesce(p_code, friend_code) where telegram_id = p_id;
    end if;
    return jsonb_build_object('state', r.state);
  end if;

  -- A user can submit the invite form before the initial worker view returns.
  if p_action = 'invite' then
    insert into gg_private.readers(telegram_id) values (p_id) on conflict do nothing;
  end if;
  select * into strict r from gg_private.readers where telegram_id = p_id for update;
  if p_action = 'save' then
    if jsonb_typeof(p_patch) is distinct from 'object' or
      p_patch - array['name','bio','pronouns','birthday','sign','avatar','favorites',
        'lastRead','harbor','silence-diary-v1','summer','read-harbor','read-silence',
        'read-summer','diary-choice-1','diary-choice-4'] <> '{}'::jsonb then
      raise exception 'invalid reader fields';
    end if;
    -- Replays and concurrent saves must not lock already earned illustrations.
    foreach k in array array['read-harbor','read-silence','read-summer'] loop
      if p_patch ? k and (r.state->>k)::int > (p_patch->>k)::int then
        p_patch := p_patch - k;
      end if;
    end loop;
    update gg_private.readers set state = state || p_patch where telegram_id = p_id
      returning state into r.state;
    return jsonb_build_object('state', r.state);
  elsif p_action = 'invite' then
    if r.window_start is null or r.window_start <= now() - interval '1 minute' then
      update gg_private.readers set window_start = now(), attempts = 1 where telegram_id = p_id;
    elsif r.attempts >= 10 then
      return '{"limited":true}'::jsonb;
    else
      update gg_private.readers set attempts = attempts + 1 where telegram_id = p_id;
    end if;
    select friend_code into target_code from gg_private.readers where username = p_target
      and telegram_id <> p_id and signed_at > extract(epoch from now() - interval '7 days');
    return jsonb_build_object('code', target_code);
  end if;
  raise exception 'invalid reader action';
end;
$$;
revoke all on function public.gg_reader(bigint,text,bigint,text,text,jsonb,text)
  from public, anon, authenticated;
grant execute on function public.gg_reader(bigint,text,bigint,text,text,jsonb,text) to service_role;
notify pgrst, 'reload schema';
commit;
