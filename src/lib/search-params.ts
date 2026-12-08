import { categoryBySlug } from "./categories";

export type Platform = "telegram" | "whatsapp";
export type ExploreFilters = { q: string; category?: string; platform?: Platform };

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Normalises untrusted URL params into safe filters. Unknown values are dropped. */
export function parseExploreParams(raw: RawParams): ExploreFilters {
  const q = (first(raw.q) ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const categorySlug = first(raw.category);
  const category = categoryBySlug(categorySlug)?.slug;
  const p = first(raw.platform)?.toLowerCase();
  const platform = p === "telegram" || p === "whatsapp" ? p : undefined;
  return { q, category, platform };
}

/**
 * Makes a user term safe to embed in a PostgREST `or=(...ilike...)` filter:
 * strips characters that have meaning in the filter grammar and escapes LIKE wildcards.
 */
export function toIlikePattern(term: string): string {
  const cleaned = term.replace(/[,()"'\\:*]/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  return `%${cleaned.replace(/[%_]/g, (m) => `\\${m}`)}%`;
}

export function buildExploreHref(filters: Partial<ExploreFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.platform) params.set("platform", filters.platform);
  const qs = params.toString();
  return qs ? `/explore?${qs}` : "/explore";
}
