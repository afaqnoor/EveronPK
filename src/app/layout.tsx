import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/config/site";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Analytics } from "@/components/Analytics";
import { EARLY_TAPS_SCRIPT, HydrationReady } from "@/components/HydrationReady";
import { analyticsBootScript } from "@/lib/analytics";

const analyticsBoot = analyticsBootScript(site.analytics);
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollEffects } from "@/components/motion/ScrollEffects";
import "./globals.css";

// Plus Jakarta Sans (text, titles) and Lora (big serif headlines), self-hosted and cut down to the
// characters and weights the site uses by scripts/subset-fonts.mjs (runs before each build).
// The weight ranges here must match the ones in that script.
const jakarta = localFont({ src: "./fonts/jakarta.woff2", variable: "--font-jakarta", weight: "400 800", display: "swap" });
const lora = localFont({
  src: "./fonts/lora.woff2",
  variable: "--font-lora",
  weight: "600 700",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: Watches for Men & Women in Pakistan`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  category: "shopping",
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_PK",
    title: `${site.name}: ${site.tagline}`,
    description: site.description,
    images: [{ url: "/og/everon.png", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}`, type: "image/png" }],
  },
  twitter: { card: "summary_large_image", images: ["/og/everon.png"] },
  icons: { apple: "/apple-touch-icon.png" },
  verification: {
    google: site.verification.google || undefined,
    other: site.verification.bing ? { "msvalidate.01": site.verification.bing } : undefined,
  },
  appleWebApp: { title: site.name },
  // a test copy (npm run build:preview) is kept out of search engines
  ...(site.preview ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0a1527",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PK" data-scroll-behavior="smooth" className={`${jakarta.variable} ${lora.variable}`}>
      <head>
        {/* holds on to button taps made before the page's JavaScript is ready (see HydrationReady.tsx) */}
        <script dangerouslySetInnerHTML={{ __html: EARLY_TAPS_SCRIPT }} />
        {/* analytics queues, so early events wait for the scripts (empty until an ID is set) */}
        {analyticsBoot && <script dangerouslySetInnerHTML={{ __html: analyticsBoot }} />}
      </head>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
          >
            Skip to content
          </a>
          <AnnouncementBar />
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
          <WhatsAppFloat />
        </MotionProvider>
        <SmoothScroll />
        <ScrollEffects />
        <Analytics />
        <HydrationReady />
      </body>
    </html>
  );
}
