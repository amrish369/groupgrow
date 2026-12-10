import type { Metadata } from "next";
import "./globals.css";
import { GrowthTracker } from "@/components/growth-tracker";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Telegram Groups & WhatsApp Communities in India | GroupGrow",
    template: "%s | GroupGrow",
  },
  description:
    "Find Telegram groups and WhatsApp communities in India by category and language. Discover communities or submit your own free listing.",
  applicationName: "GroupGrow",

  // Google Search Console verification
  verification: {
    google: "jCffI9l6_rDIKWo1dSRWwC0Ycnw8-PVOGeW1e-rpMII",
  },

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
    title: "Telegram Groups & WhatsApp Communities in India | GroupGrow",
    description:
      "Browse Indian Telegram groups and WhatsApp communities by category and language, or submit your own community free.",
    locale: "en_IN",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "GroupGrow community directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Telegram Groups & WhatsApp Communities in India | GroupGrow",
    description:
      "Find Indian Telegram groups and WhatsApp communities by category and language. Submit your community for free.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen text-[#0A2540] antialiased">
        <GrowthTracker />
        {children}
      </body>
    </html>
  );
}