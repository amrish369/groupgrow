"use client";

import { useState, type FormEvent } from "react";
import type { PublicCategory } from "@/lib/community-data";
import { detectInvitePlatform } from "@/lib/community-metadata";
import { populateMetadataFields } from "@/lib/metadata-form";
import { trackGrowthEvent } from "@/components/growth-tracker";
import { CommunityAvatar } from "@/components/community-avatar";

export function SubmissionForm({ categories }: { categories: PublicCategory[] }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [inviteUrl, setInviteUrl] = useState("");
  const [platform, setPlatform] = useState<"telegram" | "whatsapp" | null>(null);
  const [fetching, setFetching] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [metadataStatus, setMetadataStatus] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [submissionStarted, setSubmissionStarted] = useState(false);

  function updateInviteUrl(value: string) {
    setInviteUrl(value);
    setPlatform(detectInvitePlatform(value));
    setDuplicate(false);
    setName("");
    setDescription("");
    setLanguage("");
    setLogoUrl("");
    setMetadataStatus("");
  }

  async function fetchMetadata() {
    setMessage(null);
    const detectedPlatform = detectInvitePlatform(inviteUrl);
    if (!detectedPlatform) {
      setMetadataStatus("Enter a valid HTTPS Telegram or WhatsApp invite link first.");
      return;
    }
    setPlatform(detectedPlatform);
    setFetching(true);
    setMetadataStatus("Checking for publicly available details…");
    try {
      const response = await fetch("/api/metadata", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ inviteUrl }),
      });
      const result = (await response.json()) as {
        platform?: "telegram" | "whatsapp";
        name?: string;
        description?: string;
        language?: string;
        imageUrl?: string;
        duplicate?: boolean;
        source?: string;
        error?: string;
      };
      if (!response.ok) throw new Error(result.error ?? "Could not check this invite link.");
      if (result.platform) setPlatform(result.platform);
      const fields = populateMetadataFields(
        { name, description, language, logoUrl },
        result,
      );
      setName(fields.name);
      setDescription(fields.description);
      setLanguage(fields.language);
      setLogoUrl(fields.logoUrl);
      setDuplicate(Boolean(result.duplicate));
      setMetadataStatus(
        result.duplicate
          ? "This invite link is already listed or awaiting review."
          : result.source === "public_preview"
            ? result.language
              ? "Public preview details found. Review and edit them before submitting."
              : "Public details found. The preview does not include a community language, so enter it manually."
            : "No public preview was available. You can enter the details yourself.",
      );
    } catch (error) {
      setMetadataStatus(error instanceof Error ? error.message : "Could not fetch details. You can enter them manually.");
    } finally {
      setFetching(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    if (duplicate) {
      setMessage({ text: "This invite link is already listed or awaiting review.", error: true });
      return;
    }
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
      trackGrowthEvent("submission_complete");
      setMessage({ text: result.message ?? "Your submission was received for review.", error: false });
      form.reset();
      setInviteUrl("");
      setPlatform(null);
      setName("");
      setDescription("");
      setLanguage("");
      setLogoUrl("");
      setDuplicate(false);
      setMetadataStatus("");
      setSubmissionStarted(false);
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
    <form
      className="mt-6 space-y-5"
      onFocusCapture={() => {
        if (!submissionStarted) {
          setSubmissionStarted(true);
          trackGrowthEvent("submission_start");
        }
      }}
      onSubmit={submit}
    >
      <label className="block text-sm font-semibold text-zinc-100">
        Invite link
        <span className="mt-1 block text-xs font-normal text-zinc-500">Paste a public or invite link to detect the platform and check for an available preview.</span>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input className="input min-w-0 flex-1" name="inviteUrl" type="url" required maxLength={2048} placeholder="https://t.me/yourcommunity" inputMode="url" value={inviteUrl} onChange={(event) => updateInviteUrl(event.target.value)} />
          <button type="button" className="btn-secondary shrink-0" disabled={fetching || !inviteUrl.trim()} onClick={fetchMetadata}>
            {fetching ? "Checking…" : "Fetch details"}
          </button>
        </div>
      </label>
      {logoUrl && (
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <CommunityAvatar name={name || "Community"} initials={(name || "GG").slice(0, 2).toUpperCase()} imageUrl={logoUrl} />
          <p className="text-sm text-zinc-400">Public profile image found. It will be shown with the approved listing.</p>
        </div>
      )}
      <input type="hidden" name="logoUrl" value={logoUrl} />
      {(platform || metadataStatus) && (
        <div role={metadataStatus && (duplicate || metadataStatus.startsWith("Enter") || metadataStatus.startsWith("Too many") || metadataStatus.startsWith("Could not")) ? "alert" : "status"} className={`rounded-xl border px-3 py-2 text-sm ${duplicate ? "border-amber-400/20 bg-amber-400/5 text-amber-100" : "border-white/10 bg-white/[0.03] text-zinc-300"}`}>
          {platform && <span className="font-semibold">{platform === "telegram" ? "Telegram" : "WhatsApp"} detected. </span>}
          {metadataStatus}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-zinc-100">
          Platform
          <select className="input mt-2" name="platform" required value={platform ?? ""} onChange={(event) => setPlatform(event.target.value as "telegram" | "whatsapp")}>
            <option value="" disabled>Select detected platform</option>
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

      <label className="block text-sm font-semibold text-zinc-100">
        Community name
        <input className="input mt-2" name="name" required minLength={2} maxLength={100} autoComplete="organization" value={name} onChange={(event) => setName(event.target.value)} />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-zinc-100">
          Language
          {platform === "telegram" && <span className="mt-1 block text-xs font-normal text-zinc-500">Telegram does not publish community language in its public preview; enter it manually.</span>}
          <input className="input mt-2" name="language" required minLength={1} maxLength={40} placeholder="e.g. Hindi, English" value={language} onChange={(event) => setLanguage(event.target.value)} />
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
        Description
        <textarea className="input mt-2 min-h-32 resize-y" name="description" required minLength={10} maxLength={3000} placeholder="Describe what the community is about and what members can expect." value={description} onChange={(event) => setDescription(event.target.value)} />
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

      <button disabled={pending || fetching || duplicate} className="btn-primary w-full disabled:cursor-wait disabled:opacity-60">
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
