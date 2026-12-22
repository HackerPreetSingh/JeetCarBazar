import { SITE_URL } from "@/lib/site";

export const locales = ["hi", "en"] as const;
export type Locale = (typeof locales)[number];

/** Language used when the visitor's browser doesn't clearly ask for one. */
export const defaultLocale: Locale = "hi";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const htmlLang: Record<Locale, string> = { en: "en-IN", hi: "hi-IN" };
export const ogLocale: Record<Locale, string> = { en: "en_IN", hi: "hi_IN" };

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** "/cars" -> "/hi/cars", "/" -> "/hi" */
export function localePath(lang: Locale, path = "/") {
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** canonical + hreflang alternates for a path that exists in every language. */
export function alternates(lang: Locale, path = "/") {
  return {
    canonical: `${SITE_URL}${localePath(lang, path)}`,
    languages: {
      "en-IN": `${SITE_URL}${localePath("en", path)}`,
      "hi-IN": `${SITE_URL}${localePath("hi", path)}`,
      // The bare "/" picks a language in the browser; deeper pages default to Hindi.
      "x-default": path === "/" ? `${SITE_URL}/` : `${SITE_URL}${localePath(defaultLocale, path)}`,
    },
  };
}
