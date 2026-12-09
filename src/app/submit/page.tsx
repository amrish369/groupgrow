import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Shield, Clock, BadgeCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Submit a Community",
  description: "Submit your Telegram or WhatsApp community to GroupGrow for free review.",
  alternates: { canonical: "/submit" },
};

export default function Submit() {
  return (
    <>
      <Header />
      <main className="container max-w-3xl py-14">
        <p className="text-sm text-violet-300">Free community listing</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">Promote your group</h1>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-400">
          Submissions are free. We&apos;re preparing a secure submission flow with verification, duplicate checks, and manual review before listings go live.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <Shield size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Reviewed for trust</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">Listings are checked before they appear publicly.</p>
          </div>
          <div className="card p-5">
            <Clock size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Quick submission</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">A simple form for Telegram and WhatsApp communities.</p>
          </div>
          <div className="card p-5">
            <BadgeCheck size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Free forever</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">No payment required to submit a community listing.</p>
          </div>
        </div>

        <div className="card mt-8 p-6 md:p-8">
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-100">
            Submission is temporarily unavailable while the secure backend workflow is being finalized. This prevents unsafe or unreviewed listings.
          </div>

          <form className="mt-6 space-y-5" aria-describedby="submit-status">
            <label className="block text-sm font-semibold text-zinc-100">
              Community name
              <input
                className="input mt-2"
                name="name"
                placeholder="e.g. Tech India Hub"
                disabled
                maxLength={100}
                autoComplete="organization"
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-zinc-100">
                Platform
                <select className="input mt-2" name="platform" disabled defaultValue="Telegram">
                  <option value="Telegram">Telegram</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-zinc-100">
                Language
                <input className="input mt-2" name="language" placeholder="e.g. Hindi, English" disabled maxLength={40} />
              </label>
            </div>

            <label className="block text-sm font-semibold text-zinc-100">
              Invite link
              <input
                className="input mt-2"
                name="inviteUrl"
                type="url"
                placeholder="https://t.me/yourcommunity"
                disabled
                inputMode="url"
                autoComplete="url"
              />
            </label>

            <label className="block text-sm font-semibold text-zinc-100">
              Description
              <textarea
                className="input mt-2 min-h-32 resize-y"
                name="description"
                placeholder="Describe what your community is about, who it's for, and what members can expect."
                disabled
                maxLength={3000}
              />
            </label>

            <p id="submit-status" className="text-sm text-zinc-500">
              By submitting later, you&apos;ll confirm you have permission to share this invite link and that the community follows applicable laws and platform rules.
            </p>

            <button disabled className="btn-primary w-full cursor-not-allowed opacity-50">
              Submission will be enabled after backend setup
            </button>
          </form>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <Link href="/explore" className="text-zinc-400 transition hover:text-white">
            ← Back to explore
          </Link>
          <span className="text-zinc-700">•</span>
          <a href="mailto:hello@groupgrow.in" className="text-zinc-400 transition hover:text-white">
            Need help? hello@groupgrow.in
          </a>
        </div>
      </main>
    </>
  );
}
