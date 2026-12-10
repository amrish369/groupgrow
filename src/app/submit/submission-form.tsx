"use client";

import { useState, type FormEvent } from "react";
import type { PublicCategory } from "@/lib/community-data";

export function SubmissionForm({ categories }: { categories: PublicCategory[] }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setPending(true);
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = Object.fromEntries(values.entries());
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      let result: { message?: string; error?: string } = {};
      try {
        result = (await response.json()) as { message?: string; error?: string };
      } catch {
        // Use the generic error below when a proxy returns a non-JSON response.
      }
      if (!response.ok) throw new Error(result.error ?? "Your submission could not be saved.");
      setMessage({ text: result.message ?? "Your submission was received for review.", error: false });
      form.reset();
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : "Your submission could not be saved. Please try again.",
        error: true,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-6 space-y-5" onSubmit={submit}>
      <label className="block text-sm font-semibold text-zinc-100">
        Community name
        <input className="input mt-2" name="name" required minLength={2} maxLength={100} autoComplete="organization" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-zinc-100">
          Platform
          <select className="input mt-2" name="platform" required defaultValue="telegram">
            <option value="telegram">Telegram</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-zinc-100">
          Community type
          <select className="input mt-2" name="communityType" required defaultValue="group">
            <option value="group">Group</option>
            <option value="channel">Channel</option>
          </select>
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-zinc-100">
          Language
          <input className="input mt-2" name="language" required minLength={1} maxLength={40} placeholder="e.g. Hindi, English" />
        </label>
        <label className="block text-sm font-semibold text-zinc-100">
          Category
          <select className="input mt-2" name="categorySlug" defaultValue="">
            <option value="">Choose later</option>
            {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold text-zinc-100">
        Invite link
        <input className="input mt-2" name="inviteUrl" type="url" required maxLength={2048} placeholder="https://t.me/yourcommunity" inputMode="url" />
      </label>

      <label className="block text-sm font-semibold text-zinc-100">
        Description
        <textarea className="input mt-2 min-h-32 resize-y" name="description" required minLength={10} maxLength={3000} placeholder="Describe what the community is about and what members can expect." />
      </label>

      <label className="block text-sm font-semibold text-zinc-100">
        Email for submission follow-up (optional)
        <input className="input mt-2" name="email" type="email" maxLength={254} autoComplete="email" />
      </label>

      <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="text-sm text-zinc-500">
        Submissions are unverified and remain hidden until reviewed. You confirm that you are permitted to share this invite link.
      </p>

      <button disabled={pending} className="btn-primary w-full disabled:cursor-wait disabled:opacity-60">
        {pending ? "Submitting…" : "Submit for review"}
      </button>
      {message && (
        <p role={message.error ? "alert" : "status"} className={message.error ? "text-sm text-red-300" : "text-sm text-emerald-300"}>
          {message.text}
        </p>
      )}
    </form>
  );
}
