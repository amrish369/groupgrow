"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container py-20">
      <div className="card mx-auto max-w-xl p-10 text-center">
        <p className="text-sm text-violet-300">Something went wrong</p>
        <h1 className="mt-2 text-3xl font-black">Unexpected error</h1>
        <p className="mt-3 text-zinc-400">
          We couldn&apos;t load this page right now. Please try again.
        </p>
        <button onClick={reset} className="btn-primary mt-6">
          Try again
        </button>
      </div>
    </main>
  );
}
