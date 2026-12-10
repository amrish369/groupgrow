-- Counts are nullable because neither platform exposes a reliable public
-- count for every group. Never infer or invent values.
alter table public.communities
  add column if not exists member_count bigint
    check (member_count is null or member_count >= 0);
