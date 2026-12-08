import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { SITE } from "@/data/site";
import "./globals.css";

// Self-hosted variable fonts (SIL Open Font License), so the build never depends on Google Fonts.
const fraunces = localFont({ src: "./fonts/fraunces.woff2", weight: "100 900", variable: "--font-fraunces", display: "swap" });
const instrument = localFont({ src: "./fonts/instrument-sans.woff2", weight: "400 700", variable: "--font-instrument", display: "swap" });
const jetbrains = localFont({ src: "./fonts/jetbrains-mono.woff2", weight: "100 800", variable: "--font-jetbrains", display: "swap" });
const caveat = localFont({ src: "./fonts/caveat-700.woff2", weight: "700", variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s · Yash Mahajan" },
  description: SITE.description,
  openGraph: { title: SITE.title, description: SITE.description, url: SITE.url, siteName: "Yash Mahajan", type: "website" },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${instrument.variable} ${jetbrains.variable} ${caveat.variable}`}>
      <body>
        <Nav />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
