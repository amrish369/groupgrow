import Link from "next/link";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="container py-20">
        <div className="card mx-auto max-w-xl p-10 text-center">
          <p className="text-sm text-violet-300">404</p>
          <h1 className="mt-2 text-3xl font-black">Page not found</h1>
          <p className="mt-3 text-zinc-400">The page you’re looking for doesn’t exist or may have moved.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/" className="btn-primary">Go home</Link>
            <Link href="/explore" className="btn-secondary">Explore communities</Link>
          </div>
        </div>
      </main>
    </>
  );
}
