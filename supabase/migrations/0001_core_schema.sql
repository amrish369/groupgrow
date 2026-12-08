create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create type public.community_platform as enum ('telegram','whatsapp');
create type public.community_type as enum ('group','channel');
create type public.moderation_status as enum ('pending','approved','rejected','suspended');
create type public.verification_status as enum ('unverified','verified');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create schema if not exists private;
create table private.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','moderator')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  category_id uuid references public.categories(id),
  platform public.community_platform not null,
  community_type public.community_type not null,
  name text not null check (char_length(name) between 2 and 100),
  slug text not null unique,
  description text not null check (char_length(description) between 10 and 3000),
  invite_url text not null,
  normalized_invite_key text not null unique,
  language text not null,
  country_code text not null default 'IN' check (country_code = 'IN'),
  state text,
  logo_path text,
  moderation_status public.moderation_status not null default 'pending',
  verification_status public.verification_status not null default 'unverified',
  approved_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint approved_requires_timestamp check (moderation_status <> 'approved' or approved_at is not null)
);

create table public.community_tags (
  community_id uuid not null references public.communities(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (community_id, tag_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  community_id uuid references public.communities(id) on delete set null,
  submitted_email text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  moderator_id uuid references auth.users(id),
  moderator_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  reason text not null check (reason in ('broken_link','spam','misleading','illegal_content','other')),
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table public.community_views (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  event_date date not null default current_date,
  session_hash text not null,
  created_at timestamptz not null default now(),
  unique (community_id,event_date,session_hash)
);

create table public.join_clicks (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  event_date date not null default current_date,
  session_hash text not null,
  created_at timestamptz not null default now(),
  unique (community_id,event_date,session_hash)
);

create index communities_public_discovery_idx
  on public.communities(moderation_status,is_active,created_at desc);
create index communities_platform_idx on public.communities(platform);
create index communities_category_idx on public.communities(category_id);
create index communities_name_trgm_idx on public.communities using gin(name gin_trgm_ops);

alter table public.profiles enable row level security;
alter table private.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.communities enable row level security;
alter table public.community_tags enable row level security;
alter table public.submissions enable row level security;
alter table public.reports enable row level security;
alter table public.community_views enable row level security;
alter table public.join_clicks enable row level security;

revoke all on public.profiles, public.communities, public.submissions,
  public.reports, public.community_views, public.join_clicks
from anon, authenticated;

grant select on public.categories, public.tags, public.communities,
  public.community_tags to anon, authenticated;

create policy "public reads active categories"
on public.categories for select to anon, authenticated
using (is_active = true);

create policy "public reads tags"
on public.tags for select to anon, authenticated
using (true);

create policy "public reads approved communities"
on public.communities for select to anon, authenticated
using (moderation_status = 'approved' and is_active = true);

create policy "public reads tags for approved communities"
on public.community_tags for select to anon, authenticated
using (exists (
  select 1 from public.communities c
  where c.id = community_id
    and c.moderation_status = 'approved'
    and c.is_active = true
));
