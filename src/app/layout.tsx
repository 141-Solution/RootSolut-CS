import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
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
