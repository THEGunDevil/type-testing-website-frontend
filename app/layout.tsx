import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import SmallScreenNotice from "@/components/SmallScreenNotice";
import { Analytics } from "@vercel/analytics/next";

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  metadataBase: new URL("https://typerush.dpdns.org"),

  title: {
    default: "TypeRush - Free Online Typing Test",
    template: "%s | TypeRush",
  },

  description:
    "Improve your typing speed with free online typing tests. Measure your WPM, accuracy and practice your typing skills.",

  keywords: [
    "typing test",
    "typing speed test",
    "free typing test",
    "typing practice",
    "WPM test",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "TypeRush - Free Online Typing Test",
    description:
      "Test your typing speed and improve your WPM with TypeRush.",
    url: "https://typerush.dpdns.org",
    siteName: "TypeRush",
    type: "website",
  },
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={"h-full antialiased"}>
      <body className={`min-h-full flex flex-col ${jetBrainsMono.variable}`}>
        <Providers>
          <Header />
          {children}
          <Footer />
          <SmallScreenNotice />
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
