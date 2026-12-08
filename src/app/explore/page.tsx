import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { communities } from "@/lib/sample-data";
export default function Explore() { return <><Header/><main className="container py-14"><p className="text-sm text-violet-300">Discover</p><h1 className="mt-2 text-4xl font-black">Explore communities</h1><p className="mt-3 text-zinc-400">Sample preview listings only. Live database search will be connected in the backend phase.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{communities.map(item=><CommunityCard key={item.id} item={item}/>)}</div></main></>; }
