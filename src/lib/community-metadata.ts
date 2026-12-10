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
    if (!username || username.startsWith("+") || username === "joinchat") return null;
    return `https://t.me/s/${encodeURIComponent(username)}`;
  }
  return safeUrl;
}

export async function fetchPublicCommunityMetadata(
  platform: CommunityPlatform,
  inviteUrl: string,
  fetcher: typeof fetch = fetch,
): Promise<CommunityMetadata> {
  const target = getPreviewRequestUrl(platform, inviteUrl);
  if (!target) return { platform, source: "unavailable" };

  try {
    const response = await fetcher(target, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(3500),
      headers: { accept: "text/html", "user-agent": "GroupGrowPreviewBot/1.0" },
    });
    if (!response.ok || response.status >= 300) {
      return { platform, source: "unavailable" };
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("text/html")) {
      return { platform, source: "unavailable" };
    }
    const reader = response.body?.getReader();
    if (!reader) return { platform, source: "unavailable" };
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 512 * 1024) {
        await reader.cancel();
        return { platform, source: "unavailable" };
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const html = new TextDecoder().decode(bytes);
    const metadata = extractPublicMetadata(html, platform);
    return {
      platform,
      ...metadata,
      source: metadata.name || metadata.description ? "public_preview" : "unavailable",
    };
  } catch {
    return { platform, source: "unavailable" };
  }
}
