"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LuLanguages, LuMenu, LuPhone, LuX } from "react-icons/lu";
import { LOCALE_COOKIE, localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { business, formatPhone } from "@/lib/site";
import { Logo } from "./Logo";

type Props = { lang: Locale; nav: Dictionary["nav"] };

export function Header({ lang, nav }: Props) {
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const other: Locale = lang === "hi" ? "en" : "hi";
  const switchHref = pathname.replace(/^\/(en|hi)(?=\/|$)/, `/${other}`);
  const rememberLanguage = () => {
    document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  const links = [
    { href: localePath(lang, "/cars"), label: nav.cars },
    { href: localePath(lang, "/sell"), label: nav.sell },
    { href: localePath(lang, "/contact"), label: nav.contact },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="container-page flex h-16 items-center justify-between gap-4 md:h-18">
        <Link href={localePath(lang)} aria-label={`${business.name} – ${nav.home}`} className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 font-medium transition-colors ${
                isActive(l.href) ? "bg-brand-50 text-brand-700" : "text-zinc-700 hover:bg-zinc-100 hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={switchHref}
            onClick={rememberLanguage}
            hrefLang={other}
            lang={other}
            aria-label={nav.switchToLabel}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-semibold text-ink transition hover:border-ink"
          >
            <LuLanguages className="h-4 w-4" aria-hidden />
            {nav.switchTo}
          </Link>
          <a href={`tel:${business.phones[0]}`} className="btn btn-primary hidden !py-2 lg:inline-flex">
            <LuPhone className="h-4 w-4" aria-hidden />
            {formatPhone(business.phones[0])}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.close : nav.menu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-zinc-100 md:hidden"
          >
            {open ? <LuX className="h-6 w-6" /> : <LuMenu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-zinc-200 bg-white md:hidden">
          <ul className="container-page flex flex-col py-2">
            {[{ href: localePath(lang), label: nav.home }, ...links].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`block rounded-xl px-3 py-3 text-lg font-medium ${
                    pathname === l.href ? "bg-brand-50 text-brand-700" : "text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {business.phones.map((p) => (
              <li key={p}>
                <a href={`tel:${p}`} className="flex items-center gap-2 rounded-xl px-3 py-3 text-lg text-zinc-700">
                  <LuPhone className="h-5 w-5 text-brand-600" aria-hidden /> {formatPhone(p)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
