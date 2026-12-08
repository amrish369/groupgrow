export type CategoryOption = { name: string; slug: string };

/** Mirrors the seed rows in supabase/migrations/0002_categories_seed.sql. */
export const CATEGORIES: CategoryOption[] = [
  { name: "Education", slug: "education" },
  { name: "Technology", slug: "technology" },
  { name: "Entertainment", slug: "entertainment" },
  { name: "Movies", slug: "movies" },
  { name: "Gaming", slug: "gaming" },
  { name: "Jobs & Careers", slug: "jobs-careers" },
  { name: "Business", slug: "business" },
  { name: "Music", slug: "music" },
  { name: "Community & Discussion", slug: "community-discussion" },
  { name: "Science", slug: "science" },
  { name: "Lifestyle", slug: "lifestyle" },
  { name: "Sports", slug: "sports" },
];

export function categoryBySlug(slug: string | undefined): CategoryOption | undefined {
  if (!slug) return undefined;
  return CATEGORIES.find((c) => c.slug === slug);
}
