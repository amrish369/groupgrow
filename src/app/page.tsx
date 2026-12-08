import Link from "next/link";
import { Search, Users, Megaphone, ShieldCheck, ChartNoAxesCombined, ArrowRight } from "lucide-react";
import { Header } from "@/components/header";
import { CommunityCard } from "@/components/community-card";
import { communities } from "@/lib/sample-data";

const categories = ["Education","Technology","Entertainment","Movies","Gaming","Jobs & Careers","Business","Music","Community & Discussion","Science","Lifestyle","Sports"];

export default function Home() {
  return <>
    <Header />
    <main>
      <section className="hero-glow border-b border-white/5">
        <div className="container py-20 text-center md:py-28">
          <p className="mb-5 text-sm font-semibold tracking-[.22em] text-violet-300 uppercase">India's community discovery platform</p>
          <h1 className="mx-auto max-w-4xl text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">Discover. Promote.<br/><span className="gradient-text">Grow together.</span></h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400">Find communities that match your interests on Telegram and WhatsApp — or help people discover yours.</p>
          <div className="mx-auto mt-9 flex max-w-xl flex-col justify-center gap-3 sm:flex-row">
            <Link href="/explore" className="btn-primary">Explore communities <ArrowRight size={17}/></Link>
            <Link href="/submit" className="btn-secondary">Promote your group</Link>
          </div>
          <div className="glass mx-auto mt-12 flex max-w-2xl items-center gap-3 rounded-2xl p-3 text-left">
            <Search className="ml-2 text-zinc-400" size={21}/>
            <input className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none" placeholder="Search communities, topics or interests..." aria-label="Search communities"/>
            <Link href="/explore" className="btn-primary !px-5 !py-3 text-sm">Search</Link>
          </div>
          <p className="mt-4 text-xs text-zinc-600">Free listings · Telegram + WhatsApp · India first</p>
        </div>
      </section>

      <section className="container py-16">
        <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-sm text-violet-300">Find your people</p><h2 className="mt-2 text-3xl font-bold">Explore communities</h2></div><Link href="/explore" className="text-sm text-zinc-300">View all →</Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{communities.slice(0,3).map(item=><CommunityCard key={item.id} item={item}/>)}</div>
      </section>

      <section id="categories" className="container py-12">
        <div className="mb-7"><p className="text-sm text-violet-300">Browse by interest</p><h2 className="mt-2 text-3xl font-bold">Discover your category</h2></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{categories.map((name,i)=><Link href="/explore" key={name} className="card flex items-center justify-between p-4 text-sm font-semibold"><span>{name}</span><span className="text-zinc-500">↗</span></Link>)}</div>
      </section>

      <section className="container py-16">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-7"><Search size={25}/><h3 className="mt-5 text-2xl font-bold">Discover groups</h3><p className="mt-2 text-zinc-400">Search and discover communities across your interests.</p></div>
          <div className="card p-7"><Megaphone size={25}/><h3 className="mt-5 text-2xl font-bold">Promote groups</h3><p className="mt-2 text-zinc-400">Submit your Telegram or WhatsApp community for free review.</p></div>
          <div className="card p-7"><ChartNoAxesCombined size={25}/><h3 className="mt-5 text-2xl font-bold">Analytics</h3><p className="mt-2 text-zinc-400">Community owners will be able to track profile views and join clicks.</p></div>
          <div className="card p-7"><ShieldCheck size={25}/><h3 className="mt-5 text-2xl font-bold">Verification</h3><p className="mt-2 text-zinc-400">Owner verification and moderation help keep listings trustworthy.</p></div>
        </div>
      </section>
      <section className="container pb-20"><div className="card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-12"><div><p className="text-sm text-violet-300">Your community belongs here</p><h2 className="mt-2 text-3xl font-bold">Ready to grow your group?</h2><p className="mt-2 text-zinc-400">Submit your listing for free.</p></div><Link href="/submit" className="btn-primary">Submit your community <ArrowRight size={17}/></Link></div></section>
    </main>
    <footer className="border-t border-white/10 py-8"><div className="container flex flex-col justify-between gap-3 text-sm text-zinc-500 sm:flex-row"><span>© {new Date().getFullYear()} GroupGrow</span><span>Discover. Promote. Grow.</span></div></footer>
  </>;
}
