import {
  getSafeCommunityImageUrl,
  getSafeInviteUrl,
  type CommunityPlatform,
} from "./community-data";

export type CommunityMetadata = {
  platform: CommunityPlatform;
  name?: string;
  description?: string;
  imageUrl?: string;
  validation?: "valid" | "invalid" | "inaccessible" | "unknown";
  validationStatus?: 404 | 410;
  source: "public_preview" | "unavailable";
};

export function detectInvitePlatform(value: string): CommunityPlatform | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (getSafeInviteUrl("telegram", value)) return "telegram";
    if (getSafeInviteUrl("whatsapp", value)) return "whatsapp";
  } catch {
    return null;
  }
  return null;
}

export function isPotentialDuplicate(
  submittedKey: string,
  existingKeys: readonly string[],
): boolean {
  return existingKeys.includes(submittedKey);
}

function decodeHtml(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#([0-9]+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function metaContent(html: string, key: string): string | undefined {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const candidates = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']{1,3000})["'][^>]*>`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']{1,3000})["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
      "i",
    ),
  ];
  for (const regex of candidates) {
    const match = html.match(regex);
    if (match?.[1]) return decodeHtml(match[1]);
  }
}

function telegramPublicAvatar(html: string): string | undefined {
  const imageTag = html.match(
    /<img\b(?=[^>]*\bclass=["'][^"']*\btgme_page_photo_image\b)[^>]*>/i,
  )?.[0];
  const imageFromTag = imageTag?.match(/\bsrc=["']([^"']{1,2048})["']/i)?.[1];
  const imageFromStyle = html.match(
    /background-image:\s*url\((["']?)(https:\/\/cdn\d+\.cdn-telegram\.org\/[^)'"]{1,2048})\1\)/i,
  )?.[2];
  return imageFromTag ?? imageFromStyle;
}

export function extractPublicMetadata(
  html: string,
  platform: CommunityPlatform,
): Omit<CommunityMetadata, "platform" | "source"> {
  const title =
    metaContent(html, "og:title") ??
    metaContent(html, "twitter:title") ??
    (platform === "telegram"
      ? decodeHtml(html.match(/<title[^>]*>([^<]{1,300})<\/title>/i)?.[1] ?? "")
      : undefined);
  const description =
    metaContent(html, "og:description") ??
    metaContent(html, "description") ??
    metaContent(html, "twitter:description");
  const image =
    metaContent(html, "og:image") ??
    (platform === "telegram" ? telegramPublicAvatar(html) : undefined);
  let imageUrl: string | undefined;
  try {
    if (image) imageUrl = getSafeCommunityImageUrl(platform, image) ?? undefined;
  } catch {
    // Ignore invalid or relative image references.
  }

  return {
    ...(title && title.length >= 2 ? { name: title.slice(0, 100) } : {}),
    ...(description && description.length >= 10
      ? { description: description.slice(0, 3000) }
      : {}),
    ...(imageUrl ? { imageUrl } : {}),
  };
}

export function getPreviewRequestUrl(
  platform: CommunityPlatform,
  inviteUrl: string,
): string | null {
  const safeUrl = getSafeInviteUrl(platform, inviteUrl);
  if (!safeUrl) return null;
  const url = new URL(safeUrl);
  if (platform === "telegram") {
    const parts = url.pathname.split("/").filter(Boolean);
    const username = parts[0];
    if (
      !username ||
      username.toLowerCase() === "joinchat" ||
      !/^[A-Za-z0-9_]{1,64}$/.test(username)
    ) return null;
    // The profile page itself serves the public Open Graph details and avoids
    // the /s/ endpoint's slow redirect on channels without a preview feed.
    return `https://t.me/${username}`;
  }
  return safeUrl;
}

type TelegramPageResult = {
  validation: "valid" | "invalid" | "inaccessible" | "unknown";
  validationStatus?: 404 | 410;
  metadata?: Omit<CommunityMetadata, "platform" | "validation" | "validationStatus" | "source">;
};

const MAX_PREVIEW_BYTES = 512 * 1024;
// Telegram can take several seconds to respond from serverless regions.
// Keep the request bounded without aborting before a normal page can respond.
const PREVIEW_TIMEOUT_MS = 10_000;

function isSafeTelegramPreviewTarget(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "t.me" &&
      !url.port &&
      !url.username &&
      !url.password;
  } catch {
    return false;
  }
}

async function fetchTelegramPage(
  target: string,
  fetcher: typeof fetch,
): Promise<TelegramPageResult> {
  if (!isSafeTelegramPreviewTarget(target)) return { validation: "unknown" };

  try {
    const response = await fetcher(target, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(PREVIEW_TIMEOUT_MS),
      headers: { accept: "text/html", "user-agent": "GroupGrowPreviewBot/1.0" },
    });
    if (response.status === 404 || response.status === 410) {
      return { validation: "invalid", validationStatus: response.status };
    }
    if (response.status === 401 || response.status === 403) {
      return { validation: "inaccessible" };
    }
    if (!response.ok || response.status >= 300) return { validation: "unknown" };

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("text/html")) return { validation: "unknown" };
    const reader = response.body?.getReader();
    if (!reader) return { validation: "unknown" };

    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_PREVIEW_BYTES) {
        await reader.cancel();
        return { validation: "unknown" };
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return {
      validation: "valid",
      metadata: extractPublicMetadata(new TextDecoder().decode(bytes), "telegram"),
    };
  } catch {
    return { validation: "unknown" };
  }
}

export async function fetchPublicCommunityMetadata(
  platform: CommunityPlatform,
  inviteUrl: string,
  fetcher: typeof fetch = fetch,
): Promise<CommunityMetadata> {
  // WhatsApp does not expose a supported public group-metadata API. Do not
  // scrape invite pages or attempt to access private group information.
  if (platform === "whatsapp") {
    return { platform, validation: "unknown", source: "unavailable" };
  }
  const primaryTarget = getPreviewRequestUrl(platform, inviteUrl);
  if (!primaryTarget) return { platform, validation: "unknown", source: "unavailable" };

  // The public profile contains the metadata used by the submission form.
  // Try Telegram's /s/ feed only if the profile has no usable metadata.
  const primary = await fetchTelegramPage(primaryTarget, fetcher);
  const primaryMetadata = primary.metadata;
  const primaryHasMetadata = Boolean(
    primaryMetadata?.name || primaryMetadata?.description || primaryMetadata?.imageUrl,
  );

  let fallback: TelegramPageResult | undefined;
  if (!primaryHasMetadata) {
    const username = new URL(primaryTarget).pathname.split("/").filter(Boolean).at(-1);
    if (username) fallback = await fetchTelegramPage(`https://t.me/s/${username}`, fetcher);
  }

  const metadata = primaryHasMetadata
    ? primaryMetadata
    : fallback?.metadata;
  if (metadata && (metadata.name || metadata.description || metadata.imageUrl)) {
    return {
      platform,
      validation: "valid",
      ...metadata,
      source: "public_preview",
    };
  }

  const results = fallback ? [primary, fallback] : [primary];
  const validation = results.some((result) => result.validation === "valid")
    ? "valid"
    : results.some((result) => result.validation === "inaccessible")
      ? "inaccessible"
      : results.length === 2 && results.every((result) => result.validation === "invalid")
        ? "invalid"
        : "unknown";
  const validationStatus = results.find((result) => result.validationStatus)?.validationStatus;
  return {
    platform,
    validation,
    ...(validation === "invalid" && validationStatus ? { validationStatus } : {}),
    source: "unavailable",
  };
}
