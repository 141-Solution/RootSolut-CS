import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/*
 * Fonts are self-hosted from the @fontsource packages instead of next/font/google:
 * the build no longer depends on Google's servers (which broke Vercel builds) and
 * visitors' browsers never contact Google (DSGVO).
 */
const displayFont = localFont({
  variable: "--font-display",
  display: "swap",
  src: [
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2", weight: "600" },
    { path: "../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2", weight: "700" },
  ],
});

const bodyFont = localFont({
  variable: "--font-body",
  display: "swap",
  src: [
    { path: "../../node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2", weight: "600" },
    { path: "../../node_modules/@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: {
    default: "Die Schwiesselmänner",
    template: "%s · Die Schwiesselmänner",
  },
  description: "Familienchronik und Ahnenforschung der Familie Schwiesselmann",
};

/** Root layout: fonts and global styles only. The public site and the admin area have their own layouts. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${displayFont.variable} ${bodyFont.variable} min-h-screen`}>{children}</body>
    </html>
  );
}
