import { cache } from "react";
import { normalizeCar } from "./normalize";
import { sampleCars } from "./sample";
import type { Car } from "./types";

/**
 * Cars are read from Firestore's REST API when the site is built, so:
 *  - Google sees every car in the HTML (good for SEO),
 *  - the visitor's phone doesn't download the Firebase SDK (faster),
 *  - private fields (finalPrice, regNo) are never even requested.
 *
 * The admin app triggers a rebuild after every change; a daily scheduled
 * rebuild is the safety net (see .github/workflows/rebuild.yml).
 */
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "jeet-car-bazar-admin";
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
  "description", "descriptionHi", "images",
  "status", "sold", "booked", "featured", "createdAt", "updatedAt",
];

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
  referenceValue?: string;
};

type FsDocument = { name: string; fields?: Record<string, FsValue>; createTime?: string; updateTime?: string };

function decode(v: FsValue): unknown {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue !== undefined) return (v.arrayValue.values ?? []).map(decode);
  if (v.mapValue !== undefined) return decodeFields(v.mapValue.fields ?? {});
  if (v.referenceValue !== undefined) return v.referenceValue;
  return null;
}

function decodeFields(fields: Record<string, FsValue>) {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));
}

async function fetchFromFirestore(): Promise<Car[]> {
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${COLLECTION}`;
  const docs: FsDocument[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({ pageSize: "300" });
    PUBLIC_FIELDS.forEach((f) => params.append("mask.fieldPaths", f));
    if (pageToken) params.set("pageToken", pageToken);
    const res = await fetch(`${base}?${params}`, { cache: "force-cache" });
    // Throwing fails the build, so the previous good version of the site stays online.
    if (!res.ok) throw new Error(`Firestore ${res.status}: ${await res.text()}`);
    const json = (await res.json()) as { documents?: FsDocument[]; nextPageToken?: string };
    docs.push(...(json.documents ?? []));
    pageToken = json.nextPageToken;
  } while (pageToken);

  return docs.map((d) =>
    normalizeCar(d.name.split("/").pop()!, decodeFields(d.fields ?? {}), {
      createTime: d.createTime,
      updateTime: d.updateTime,
    }),
  );
}

const newestFirst = (a: Car, b: Car) =>
  Number(b.featured) - Number(a.featured) || (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

/** Every listing including sold ones, newest first. Deduplicated per request. */
export const getAllCars = cache(async (): Promise<Car[]> => {
  // USE_SAMPLE_CARS: "true" (example stock), "empty" (no cars), "sold-only" – for local testing only.
  const mode = process.env.USE_SAMPLE_CARS;
  const cars =
    mode === "true"
      ? sampleCars()
      : mode === "empty"
        ? []
        : mode === "sold-only"
          ? sampleCars().map((c) => ({ ...c, status: "sold" as const }))
          : await fetchFromFirestore();
  return cars.sort(newestFirst);
});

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
