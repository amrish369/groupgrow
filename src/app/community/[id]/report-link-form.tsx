"use client";

import { useState, type FormEvent } from "react";

export function ReportLinkForm({ communityId }: { communityId: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setPending(true);
    setMessage(null);
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ communityId, details: form.get("details") }),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not submit this report.");
      setMessage({ text: result.message ?? "Report received.", error: false });
      formElement.reset();
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Could not submit this report.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-5 border-t border-white/10 pt-4">
      <button type="button" className="text-sm text-zinc-400 underline decoration-zinc-700 underline-offset-4 hover:text-white" onClick={() => setOpen((value) => !value)}>
        Report a broken invite link
      </button>
      {open && (
        <form className="mt-3 space-y-3" onSubmit={submit}>
          <label className="block text-xs text-zinc-400">
            Optional details
            <textarea className="input mt-2 min-h-20 resize-y text-sm" name="details" maxLength={1000} placeholder="What happened when you tried the link?" />
          </label>
          <button className="btn-secondary" disabled={pending}>{pending ? "Sending…" : "Send report"}</button>
        </form>
      )}
      {message && <p role={message.error ? "alert" : "status"} className={`mt-3 text-sm ${message.error ? "text-red-300" : "text-emerald-300"}`}>{message.text}</p>}
    </div>
  );
}
