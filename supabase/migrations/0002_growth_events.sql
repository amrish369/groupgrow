create table public.growth_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in (
    'page_view',
    'join_click',
    'share_click',
    'referral_visit',
    'submission_start',
    'submission_complete'
  )),
  visitor_hash text not null check (char_length(visitor_hash) = 64),
  event_day date not null default ((now() at time zone 'UTC')::date),
  path text not null check (char_length(path) <= 300),
  acquisition_source text not null check (acquisition_source in (
    'organic',
    'referral',
    'internal',
    'direct',
    'other'
  )),
  referrer_host text,
  community_id uuid references public.communities(id) on delete set null,
  referral_community_id uuid references public.communities(id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index growth_events_daily_visitor_idx
  on public.growth_events(event_type, community_id, visitor_hash, event_day);
create index growth_events_type_date_idx
  on public.growth_events(event_type, created_at desc);
create index growth_events_community_date_idx
  on public.growth_events(community_id, created_at desc)
  where community_id is not null;
create index growth_events_referral_date_idx
  on public.growth_events(referral_community_id, created_at desc)
  where referral_community_id is not null;

alter table public.growth_events enable row level security;
revoke all on public.growth_events from anon, authenticated;
grant insert, select on public.growth_events to service_role;

create function public.get_trending_communities(p_since timestamptz, p_limit integer default 6)
returns table (community_id uuid, join_clicks bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select e.community_id, count(*) as join_clicks
  from public.growth_events e
  join public.communities c on c.id = e.community_id
  where e.event_type = 'join_click'
    and e.created_at >= p_since
    and c.moderation_status = 'approved'
    and c.is_active = true
  group by e.community_id
  order by count(*) desc, max(e.created_at) desc
  limit least(greatest(coalesce(p_limit, 6), 1), 12);
$$;
revoke all on function public.get_trending_communities(timestamptz, integer) from public, anon, authenticated;
grant execute on function public.get_trending_communities(timestamptz, integer) to service_role;
