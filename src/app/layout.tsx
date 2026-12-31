import type { Metadata, Viewport } from "next";
import { Anybody, Atkinson_Hyperlegible_Next } from "next/font/google";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@/lib/config";
import { theme, themeVars } from "@/lib/theme";
import "./globals.css";

const display = Anybody({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anybody" });
const body = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-atkinson",
  adjustFontFallback: false,
});

const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");

const title = `${APP_NAME}: ${APP_TAGLINE}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: APP_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title, description: APP_DESCRIPTION, siteName: APP_NAME, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title, description: APP_DESCRIPTION },
};

export const viewport: Viewport = { themeColor: theme.paper };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={themeVars}>
      <body>{children}</body>
    </html>
  );
}
