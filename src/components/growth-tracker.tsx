"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isUuid, type GrowthEventType } from "@/lib/growth-analytics";

function visitorId(): string {
  try {
    const saved = localStorage.getItem("groupgrow-visitor");
    if (saved) {
      const parsed = JSON.parse(saved) as { id?: string; expires?: number };
      if (isUuid(parsed.id) && typeof parsed.expires === "number" && parsed.expires > Date.now()) {
        return parsed.id;
      }
    }
    const id = crypto.randomUUID();
    localStorage.setItem("groupgrow-visitor", JSON.stringify({
      id,
      expires: Date.now() + 30 * 24 * 60 * 60 * 1000,
    }));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function trackGrowthEvent(
  event: GrowthEventType,
  communityId?: string,
  referralCommunityId?: string,
) {
  if (typeof window === "undefined") return;
  const payload = {
    event,
    visitorId: visitorId(),
    path: window.location.pathname,
    referrer: document.referrer || "",
    ...(isUuid(communityId) ? { communityId } : {}),
    ...(isUuid(referralCommunityId) ? { referralCommunityId } : {}),
  };
  void fetch("/api/growth-events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Growth measurement must not block navigation, sharing, or joining.
  });
}

export function GrowthTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let hasSeenPage = false;
    try {
      hasSeenPage = sessionStorage.getItem("groupgrow-seen-page") === "1";
      sessionStorage.setItem("groupgrow-seen-page", "1");
    } catch {
      // If storage is unavailable, use the browser's referrer for attribution.
    }
    const referrer = hasSeenPage ? window.location.origin : document.referrer;
    const listingId = pathname.match(/^\/community\/([0-9a-f-]{36})$/i)?.[1];
    const ref = new URLSearchParams(window.location.search).get("ref");
    const visitor = visitorId();
    const validCommunityId = listingId && isUuid(listingId) ? listingId : undefined;
    const validReferralId = isUuid(ref) ? ref : undefined;
    void fetch("/api/growth-events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event: "page_view",
        visitorId: visitor,
        path: pathname,
        referrer,
        ...(validCommunityId ? { communityId: validCommunityId } : {}),
        ...(validReferralId ? { referralCommunityId: validReferralId } : {}),
      }),
      keepalive: true,
    }).catch(() => {});
    if (validCommunityId && validReferralId) {
      void fetch("/api/growth-events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event: "referral_visit",
          visitorId: visitor,
          path: pathname,
          referrer,
          communityId: validCommunityId,
          referralCommunityId: validReferralId,
        }),
        keepalive: true,
      }).catch(() => {});
    }
  }, [pathname]);

  return null;
}
