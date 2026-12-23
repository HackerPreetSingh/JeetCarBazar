import { decodeFields, firestoreGet, isDocumentNotFound, once, type FsDocument } from "@/lib/firestore";
import {
  applyDisplaySettings,
  displaySettingsFromFixture,
  parseDisplaySettings,
  SHOW_EVERYTHING,
  type DisplaySettings,
} from "@/lib/settings";
import { normalizeCar } from "./normalize";
import { sampleCars } from "./sample";
import type { Car } from "./types";

/**
 * Cars are read from Firestore's REST API when the site is built, so:
 *  - Google sees every car in the HTML (good for SEO),
 *  - the visitor's phone doesn't download the Firebase SDK (faster),
 *  - private fields (finalPrice, regNo) are never even requested.
 * The owner's display settings (settings/website) are applied straight away.
 *
 * The admin app triggers a rebuild after every change; a daily scheduled
 * rebuild is the safety net (see .github/workflows/rebuild.yml).
 */
const COLLECTION = process.env.FIREBASE_CARS_COLLECTION || "cars";
// Private data (final price, reg. no., seller) lives in cars_private, which is locked
// by Firestore rules. The website must never try to read it.
if (/private/i.test(COLLECTION)) throw new Error(`Refusing to read private collection "${COLLECTION}"`);

/** Only these fields are fetched. Anything else on the document stays on the server. */
const PUBLIC_FIELDS = [
  "name", "title", "make", "model", "variant", "year", "owner", "owners",
  "mileage", "kmDriven", "km", "average", "fuelEconomy",
  "demandPrice", "price", "fuelVersion", "fuel", "fuelType", "transmission",
  "insuranceUpto", "color", "colour", "bodyType",
  "description", "descriptionHi", "images", "videos",
  "status", "sold", "booked", "featured", "createdAt", "updatedAt",
];

async function fetchCarsFromFirestore(): Promise<Car[]> {
  const docs: FsDocument[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({ pageSize: "300" });
    PUBLIC_FIELDS.forEach((f) => params.append("mask.fieldPaths", f));
    if (pageToken) params.set("pageToken", pageToken);
    const { status, json } = await firestoreGet(COLLECTION, params);
    // Throwing fails the build, so the previous good version of the site stays online.
    if (status !== 200) throw new Error(`Firestore ${COLLECTION}: HTTP ${status} ${JSON.stringify(json)}`);
    const page = json as { documents?: FsDocument[]; nextPageToken?: string };
    docs.push(...(page.documents ?? []));
    pageToken = page.nextPageToken;
  } while (pageToken);

  return docs.map((d) =>
    normalizeCar(d.name.split("/").pop()!, decodeFields(d.fields ?? {}), {
      createTime: d.createTime,
      updateTime: d.updateTime,
    }),
  );
}

/**
 * The owner's display settings. Missing document = show everything.
 * Any other failure fails the build, so hidden data is never published by mistake.
 * DISPLAY_SETTINGS (fixture name or JSON) overrides it for tests and local previews.
 */
export const getDisplaySettings = once(async (): Promise<DisplaySettings> => {
  if (process.env.DISPLAY_SETTINGS) return displaySettingsFromFixture(process.env.DISPLAY_SETTINGS);
  if (process.env.USE_SAMPLE_CARS) return SHOW_EVERYTHING; // local previews don't touch the real database
  const { status, json } = await firestoreGet("settings/website");
  if (isDocumentNotFound(status, json)) return SHOW_EVERYTHING;
  if (status !== 200) throw new Error(`Firestore settings/website: HTTP ${status} ${JSON.stringify(json)}`);
  return parseDisplaySettings(decodeFields((json as FsDocument).fields ?? {}));
});

/** Every car as stored, before display settings. Only for redirects of hidden sold cars. */
const getRawCars = once(async (): Promise<Car[]> => {
  // USE_SAMPLE_CARS: "true" (example stock), "empty" (no cars), "sold-only" – for local testing only.
  const mode = process.env.USE_SAMPLE_CARS;
  if (mode === "true") return sampleCars();
  if (mode === "empty") return [];
  if (mode === "sold-only") return sampleCars().map((c) => ({ ...c, status: "sold" as const }));
  return fetchCarsFromFirestore();
});

const newestFirst = (a: Car, b: Car) =>
  Number(b.featured) - Number(a.featured) || (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

/** Every listing the site may show (sold ones only if soldCars is on), hidden fields removed, newest first. */
export const getAllCars = once(async (): Promise<Car[]> => {
  const [cars, show] = await Promise.all([getRawCars(), getDisplaySettings()]);
  return applyDisplaySettings(cars, show).sort(newestFirst);
});

/** Sold cars that are hidden by soldCars=false: their old URLs redirect to the listing. */
export async function getHiddenSoldCars(): Promise<Car[]> {
  const [cars, show] = await Promise.all([getRawCars(), getDisplaySettings()]);
  return show.soldCars ? [] : cars.filter((c) => c.status === "sold");
}

/** Cars a customer can still buy (available + booked). */
export async function getStockCars() {
  return (await getAllCars()).filter((c) => c.status !== "sold");
}

export async function getSoldCars() {
  return (await getAllCars()).filter((c) => c.status === "sold");
}

export async function getCarBySlug(slug: string) {
  const cars = await getAllCars();
  return (
    cars.find((c) => c.slug === slug) ??
    // Title or year was edited later: still find it by the id at the end of the URL.
    cars.find((c) => slug === c.id || slug.endsWith(`-${c.id}`)) ??
    null
  );
}

/** Brands that have at least one car in stock, with counts, most cars first. */
export async function getStockBrands() {
  const counts = new Map<string, number>();
  for (const car of await getStockCars()) {
    if (car.brandKey) counts.set(car.brandKey, (counts.get(car.brandKey) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([key, count]) => ({ key, count }));
}

export async function getSimilarCars(car: Car, limit = 4) {
  const stock = (await getStockCars()).filter((c) => c.id !== car.id);
  const score = (c: Car) => {
    let s = 0;
    if (car.brandKey && c.brandKey === car.brandKey) s += 3;
    if (car.price && c.price && Math.abs(c.price - car.price) / car.price < 0.3) s += 2;
    if (car.fuel && c.fuel === car.fuel) s += 1;
    return s;
  };
  return stock
    .map((c) => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.c);
}
