import type { Metadata } from "next";
import Link from "next/link";
import { LuCarFront } from "react-icons/lu";
import { Logo } from "@/components/Logo";
import { fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Page not found · पेज नहीं मिला | Jeet Car Bazar",
  robots: { index: false },
};

/** The site-wide 404 page (exported as 404.html), in both languages. */
export default function GlobalNotFound() {
  return (
    <html lang="hi-IN" className={fontVariables}>
      <body>
        <header className="border-b border-zinc-200">
          <div className="container-page flex h-16 items-center">
            <Link href="/hi">
              <Logo />
            </Link>
          </div>
        </header>
        <main className="container-page flex flex-col items-center py-24 text-center">
          <LuCarFront className="h-14 w-14 text-brand-600" aria-hidden />
          <h1 className="mt-4 text-3xl font-bold">पेज नहीं मिला · Page not found</h1>
          <p className="mt-3 max-w-md text-zinc-600">
            यह पेज मौजूद नहीं है या कार बिक चुकी है। · This page doesn&apos;t exist or the car has been sold.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/hi/cars" className="btn btn-primary">
              उपलब्ध कारें देखें
            </Link>
            <Link href="/en/cars" className="btn btn-outline">
              See cars in stock
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
