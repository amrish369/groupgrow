import Link from "next/link";
export function Header() {
  return <header className="sticky top-0 z-20 border-b border-white/10 bg-black/75 backdrop-blur-xl">
    <div className="container flex h-[76px] items-center justify-between">
      <Link href="/" className="text-2xl font-black tracking-tight">Group<span className="gradient-text">Grow</span></Link>
      <nav className="hidden items-center gap-8 text-sm text-zinc-300 md:flex">
        <Link href="/explore">Explore</Link><Link href="/#categories">Categories</Link><Link href="/submit">Promote a group</Link>
      </nav>
      <Link className="btn-secondary text-sm" href="/submit">＋ Submit listing</Link>
    </div>
  </header>;
}
