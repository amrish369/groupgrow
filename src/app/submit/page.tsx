import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Shield, Clock, BadgeCheck } from "lucide-react";
import { SubmissionForm } from "./submission-form";
import { createClient } from "@/lib/supabase/server";
import type { PublicCategory } from "@/lib/community-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit a Community",
  description: "Submit your Telegram or WhatsApp community to GroupGrow for free review.",
  alternates: { canonical: "/submit" },
};

export default async function Submit() {
  let categories: PublicCategory[] = [];
  let categoryError = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("name, slug")
      .eq("is_active", true)
      .order("sort_order");
    if (error) {
      console.error("Failed to load submission categories:", error.message);
      categoryError = true;
    } else {
      categories = (data ?? []) as PublicCategory[];
    }
  } catch (error) {
    console.error("Failed to connect for submission categories:", error);
    categoryError = true;
  }

  return (
    <>
      <Header />
      <main className="container max-w-3xl py-14">
        <p className="text-sm text-violet-300">Free community listing</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">Submit Your Community for Free</h1>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-400">
          Help people across India discover your Telegram or WhatsApp community through search, categories, and a shareable listing page. No listing fee. New listings stay hidden until approved.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <Shield size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Reviewed for trust</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">People can discover approved listings by category and platform.</p>
          </div>
          <div className="card p-5">
            <Clock size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Quick submission</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">Paste an invite link, review available details, and submit.</p>
          </div>
          <div className="card p-5">
            <BadgeCheck size={20} className="text-violet-200" />
            <h2 className="mt-3 font-semibold">Free to list</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-400">Share your approved GroupGrow page to invite more discovery.</p>
          </div>
        </div>

        <div className="card mt-8 p-6 md:p-8">
          {categoryError && (
            <p role="status" className="mb-4 rounded-2xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-100">
              Categories could not be loaded. You can submit without a category.
            </p>
          )}
          <SubmissionForm categories={categories} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <Link href="/explore" className="text-zinc-400 transition hover:text-white">← Back to explore</Link>
          <span className="text-zinc-700">•</span>
          <a href="mailto:hello@groupgrow.in" className="text-zinc-400 transition hover:text-white">Need help? hello@groupgrow.in</a>
        </div>
      </main>
    </>
  );
}
