import Link from "next/link";

const navItems = [
  { href: "/explore", label: "Explore" },
  { href: "/#categories", label: "Categories" },
  { href: "/submit", label: "List your community free" },
];

export function Header() {
  return (
    <header className="site-header sticky top-0 z-20 border-b border-white/10">
      <div className="container flex h-[76px] items-center justify-between gap-4">
        <Link href="/" className="text-2xl font-black tracking-tight text-white" aria-label="GroupGrow home">
          Group<span className="gradient-text">Grow</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-zinc-300 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="btn-primary text-sm !px-5 !py-2.5" href="/submit">
          + List free
        </Link>
      </div>
      <nav className="container flex gap-4 overflow-x-auto pb-3 text-sm text-zinc-300 md:hidden" aria-label="Primary mobile">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-full border border-white/10 px-3 py-1.5">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
