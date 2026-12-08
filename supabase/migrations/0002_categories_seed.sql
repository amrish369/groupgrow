-- Seed discovery categories used by the Explore filters (src/lib/categories.ts).
insert into public.categories (name, slug, sort_order) values
  ('Education','education',1),
  ('Technology','technology',2),
  ('Entertainment','entertainment',3),
  ('Movies','movies',4),
  ('Gaming','gaming',5),
  ('Jobs & Careers','jobs-careers',6),
  ('Business','business',7),
  ('Music','music',8),
  ('Community & Discussion','community-discussion',9),
  ('Science','science',10),
  ('Lifestyle','lifestyle',11),
  ('Sports','sports',12)
on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order;

-- Speeds up description search alongside the existing name trigram index.
create index if not exists communities_description_trgm_idx
  on public.communities using gin (description gin_trgm_ops);
