import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "GroupGrow — Discover. Promote. Grow.",
    template: "%s | GroupGrow",
  },
  description:
    "Discover Telegram and WhatsApp communities across India. Explore communities and submit your own for free.",
  applicationName: "GroupGrow",
  keywords: [
    "Telegram groups India",
    "WhatsApp groups India",
    "community discovery",
    "promote Telegram group",
    "promote WhatsApp group",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "GroupGrow",
    title: "GroupGrow — Discover. Promote. Grow.",
    description:
      "Discover Telegram and WhatsApp communities across India. Explore communities and submit your own for free.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "GroupGrow — Discover. Promote. Grow.",
    description:
      "Discover Telegram and WhatsApp communities across India. Explore communities and submit your own for free.",
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "technology",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#050505] text-[#f7f7f8] antialiased">{children}</body>
    </html>
  );
}
