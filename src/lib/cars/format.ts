import type { Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { getBrand } from "./brands";
import type { Car } from "./types";

const inr = new Intl.NumberFormat("en-IN");

/** 450000 -> "₹4,50,000" */
export function formatRupees(n: number) {
  return `₹${inr.format(Math.round(n))}`;
}

/** 450000 -> "₹4.5 Lakh" / "₹4.5 लाख" */
export function formatPriceShort(n: number | null, lang: Locale) {
  const d = getDictionary(lang);
  if (!n) return d.car.priceOnRequest;
  const trim = (x: number) => x.toFixed(2).replace(/\.?0+$/, "");
  if (n >= 10_000_000) return `₹${trim(n / 10_000_000)} ${d.common.crore}`;
  if (n >= 100_000) return `₹${trim(n / 100_000)} ${d.common.lakh}`;
  return formatRupees(n);
}

export function formatKm(n: number | null, lang: Locale) {
  if (n === null) return null;
  return `${inr.format(Math.round(n))} ${getDictionary(lang).common.km}`;
}

export function formatOwner(n: number | null, lang: Locale) {
  if (!n) return null;
  const d = getDictionary(lang).common;
  return d.ownerOrdinal[n - 1] ?? fill(d.ownerN, { n });
}

export function formatFuel(fuel: string | null, lang: Locale) {
  if (!fuel) return null;
  return getDictionary(lang).common.fuels[fuel] ?? fuel;
}

export function formatTransmission(t: string | null, lang: Locale) {
  if (!t) return null;
  return getDictionary(lang).common.transmissions[t] ?? t;
}

export function formatMonthYear(iso: string | null, lang: Locale) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function brandName(key: string | null, lang: Locale) {
  const b = getBrand(key);
  return b ? b[lang] : null;
}

/** "2018 Maruti Swift VXI" */
export function carHeading(car: Car) {
  return car.year ? `${car.year} ${car.title}` : car.title;
}

export function carDescription(car: Car, lang: Locale) {
  return lang === "hi" && car.descriptionHi.length ? car.descriptionHi : car.description;
}

/**
 * "photos, price, km driven and owner details" – naming only the details the owner
 * shows (photos always). Used in meta descriptions and listing copy.
 */
export function listingDetails(show: { price: boolean; km: boolean; owners: boolean }, lang: Locale) {
  const d = getDictionary(lang).common;
  const words = [d.detailWords.photos];
  if (show.price) words.push(d.detailWords.price);
  if (show.km) words.push(d.detailWords.km);
  if (show.owners) words.push(d.detailWords.owners);
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} ${d.and} ${words[words.length - 1]}`;
}

/** Page title; the price is included only when it is shown. */
export function carMetaTitle(car: Car, lang: Locale) {
  const d = getDictionary(lang).meta;
  return car.price !== null
    ? fill(d.carTitle, { title: carHeading(car), price: formatPriceShort(car.price, lang) })
    : fill(d.carTitleNoPrice, { title: carHeading(car) });
}

/** Meta/OG description from the shown fields only (hidden ones are already null). */
export function carMetaDescription(car: Car, lang: Locale) {
  const d = getDictionary(lang).meta;
  const stop = lang === "hi" ? "।" : ".";
  const specs = [formatKm(car.kmDriven, lang), formatFuel(car.fuel, lang), formatOwner(car.owners, lang)].filter(Boolean);
  const lead = fill(d.carDescriptionLead, { year: car.year ?? "", title: car.title }).replace(/\s+/g, " ").trim();
  const price = car.price !== null ? fill(d.carDescriptionPrice, { price: formatPriceShort(car.price, lang) }) : "";
  return [`${lead}${specs.length ? `, ${specs.join(", ")}` : ""}${stop}`, price, d.carDescriptionTail].filter(Boolean).join(" ");
}
