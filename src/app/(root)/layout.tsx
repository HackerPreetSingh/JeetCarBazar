import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { business, SITE_URL } from "@/lib/site";
import "../globals.css";

const hi = getDictionary("hi");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: hi.meta.homeTitle,
  description: hi.meta.homeDescription,
  alternates: {
    canonical: `${SITE_URL}/`,
    languages: { "hi-IN": `${SITE_URL}/hi`, "en-IN": `${SITE_URL}/en`, "x-default": `${SITE_URL}/` },
  },
  openGraph: { images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  // Google Search Console verifies the property at "/", so the tag must be on this page too.
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || business.googleSiteVerification || undefined },
};

/**
 * Sends "/" to /hi or /en before anything is drawn:
 * saved choice → browser language → Hindi.
 */
const pickLanguage = `(function(){try{var m=document.cookie.match(/(?:^|; )${LOCALE_COOKIE}=(hi|en)/);var l=m&&m[1];if(!l){var a=navigator.languages||[navigator.language||""];for(var i=0;i<a.length&&!l;i++){var t=(a[i]||"").toLowerCase();if(t.indexOf("hi")===0)l="hi";else if(t.indexOf("en")===0)l="en";}}location.replace("/"+(l||"hi")+location.search+location.hash);}catch(e){location.replace("/hi");}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi-IN" className={fontVariables}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pickLanguage }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
