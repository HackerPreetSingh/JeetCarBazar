import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { MobileActionBar } from "@/components/MobileActionBar";
import { RevealObserver } from "@/components/RevealObserver";
import { getStockBrands } from "@/lib/cars/data";
import { fontVariables } from "@/lib/fonts";
import { alternates, htmlLang, isLocale, locales, ogLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { dealerJsonLd } from "@/lib/seo";
import { business, SITE_URL } from "@/lib/site";
import "../globals.css";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#d61f2c",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.homeTitle, template: `%s | ${lang === "hi" ? business.nameHi : business.name}` },
    description: d.meta.homeDescription,
    applicationName: business.name,
    alternates: alternates(lang),
    formatDetection: { telephone: true },
    openGraph: {
      type: "website",
      siteName: business.name,
      locale: ogLocale[lang],
      alternateLocale: lang === "hi" ? "en_IN" : "hi_IN",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Jeet Car Bazar – Used cars in Bareilly" }],
    },
    icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
    verification:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || business.googleSiteVerification
        ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || business.googleSiteVerification }
        : undefined,
  };
}

export default async function LangLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const stockBrands = (await getStockBrands()).map((b) => b.key);

  return (
    <html lang={htmlLang[lang]} className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Marks that JS runs, so scroll-reveal styles only apply when they can be undone. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <RevealObserver />
        <JsonLd data={dealerJsonLd(lang)} />
        <Header lang={lang} nav={d.nav} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} stockBrands={stockBrands} />
        <MobileActionBar lang={lang} />
      </body>
    </html>
  );
}
