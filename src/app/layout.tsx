import type { Metadata, Viewport } from "next";
import { Coming_Soon, Saira } from "next/font/google";
import { SiteFooter } from "@/components/SiteChrome";
import { portrait, shareImage, siteDescription, siteUrl } from "@/lib/site";
import "./globals.css";

// Titles: Coming Soon, shown bold (single weight: the browser synthesizes the bold). Text: Saira, stand-in for Eurostile.
const comingSoon = Coming_Soon({ weight: "400", subsets: ["latin"], variable: "--font-coming-soon" });
const saira = Saira({ subsets: ["latin", "latin-ext"], variable: "--font-saira" });

const title = "Tiffany Tran — designer d’objets & médiation";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Tiffany Tran" },
  description: siteDescription,
  icons: { icon: portrait.src, apple: portrait.src },
  openGraph: {
    title,
    description: siteDescription,
    images: shareImage.src,
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#00309c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Browser extensions (LanguageTool, Grammarly…) add attributes to <html>/<body> before
    // hydration; this only silences attribute mismatches on these two elements, not their children.
    <html lang="fr" className={`${comingSoon.variable} ${saira.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
