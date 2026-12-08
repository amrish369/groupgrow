import { Search } from "lucide-react";
import type { ExploreFilters } from "@/lib/search-params";

/** Plain GET form so search works without client JavaScript. */
export function SearchForm({ filters, showPlatform = false }: { filters?: Partial<ExploreFilters>; showPlatform?: boolean }) {
  return <form action="/explore" method="get" role="search" className="glass flex flex-col gap-2 rounded-2xl p-3 text-left sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-center">
      <Search className="ml-2 shrink-0 text-zinc-400" size={21}/>
      <input name="q" defaultValue={filters?.q ?? ""} maxLength={80} className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm outline-none" placeholder="Search communities, topics or interests..." aria-label="Search communities"/>
    </div>
    {filters?.category && <input type="hidden" name="category" value={filters.category}/>}
    {showPlatform && <select name="platform" defaultValue={filters?.platform ?? ""} aria-label="Platform" className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-3 text-sm">
      <option value="">All platforms</option><option value="telegram">Telegram</option><option value="whatsapp">WhatsApp</option>
    </select>}
    {!showPlatform && filters?.platform && <input type="hidden" name="platform" value={filters.platform}/>}
    <button type="submit" className="btn-primary !px-5 !py-3 text-sm">Search</button>
  </form>;
}
