import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import SmallScreenNotice from "@/components/SmallScreenNotice";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  display: "swap",
});
const SITE_URL = "https://typerush.dpdns.org";
const TITLE = "TypeRush: Free Typing Speed Test in English & Bangla";
const DESCRIPTION =
  "Take a free typing speed test in English or Bangla. Measure your WPM and accuracy in 30 or 60 seconds, track your progress, and improve your typing skills.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: TITLE,
    // Child pages only set their own name, e.g. title: "Privacy Policy"
    template: "%s | TypeRush",
  },
  description: DESCRIPTION,
  applicationName: "TypeRush",
  authors: [{ name: "TypeRush", url: SITE_URL }],
  creator: "TypeRush",
  publisher: "TypeRush",
  category: "education",

  keywords: [
    "typing test",
    "typing speed test",
    "free typing test",
    "online typing test",
    "WPM test",
    "typing practice",
    "bangla typing test",
    "bangla typing practice",
  ],

  // No `alternates.canonical` here on purpose. A canonical set in the root
  // layout is inherited by every page that doesn't override it, which tells
  // Google all your pages are duplicates of the homepage. Set it per page.

  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "TypeRush",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    alternateLocale: ["bn_BD"],
    // Add app/opengraph-image.png (1200x630) and Next wires it up automatically.
  },

  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f2937",
};

// Structured data: describes the site as a free educational web app.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "TypeRush",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  inLanguage: ["en", "bn"],
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={"h-full antialiased"}>
      <body
        className={`min-h-full flex flex-col ${jetBrainsMono.variable} ${notoBengali.variable}`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Providers>
          <Header />
          {children}
          <Footer />
          <SmallScreenNotice />
          {/*<Analytics />
          <SpeedInsights />*/}
        </Providers>
      </body>
    </html>
  );
}
