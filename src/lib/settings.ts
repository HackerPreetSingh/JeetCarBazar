import type { Car } from "./cars/types";

/**
 * Website display settings, saved by the admin app at Firestore `settings/website`:
 *   { show: { price, km, fuel, …, soldCars }: booleans, updatedAt }
 *
 * Rule: a field is hidden ONLY when its value is exactly `false`. A missing
 * document, a missing `show` map or a missing key all mean "show".
 *
 * Hidden values are removed from the car data right after it is read (redactCar),
 * so they cannot reach any HTML, structured data or client bundle by accident.
 * Car name, year and photos are always shown. `videos=false` removes car videos
 * (player, card badge and VideoObject) by emptying `videos`.
 *
 * This file has no Next.js or path-alias imports so `npm test` can load it directly.
 */
export const DISPLAY_KEYS = [
  "price",
  "km",
  "fuel",
  "transmission",
  "owners",
  "insurance",
  "fuelEconomy",
  "color",
  "bodyType",
  "highlights",
  "videos",
  "soldCars",
] as const;

export type DisplayKey = (typeof DISPLAY_KEYS)[number];
export type DisplaySettings = Record<DisplayKey, boolean>;

export const SHOW_EVERYTHING: DisplaySettings = Object.fromEntries(DISPLAY_KEYS.map((k) => [k, true])) as DisplaySettings;

/** `doc` is the decoded `settings/website` document, or null when it doesn't exist. */
export function parseDisplaySettings(doc: unknown): DisplaySettings {
  const show = doc && typeof doc === "object" ? (doc as { show?: unknown }).show : undefined;
  const values = show && typeof show === "object" ? (show as Record<string, unknown>) : {};
  return Object.fromEntries(DISPLAY_KEYS.map((k) => [k, values[k] !== false])) as DisplaySettings;
}

/** Blanks every field the owner chose to hide. */
export function redactCar(car: Car, show: DisplaySettings): Car {
  return {
    ...car,
    price: show.price ? car.price : null,
    kmDriven: show.km ? car.kmDriven : null,
    fuel: show.fuel ? car.fuel : null,
    transmission: show.transmission ? car.transmission : null,
    owners: show.owners ? car.owners : null,
    insuranceUpto: show.insurance ? car.insuranceUpto : null,
    mileage: show.fuelEconomy ? car.mileage : null,
    color: show.color ? car.color : null,
    bodyType: show.bodyType ? car.bodyType : null,
    description: show.highlights ? car.description : [],
    descriptionHi: show.highlights ? car.descriptionHi : [],
    videos: show.videos ? car.videos : [],
  };
}

/** Drops sold cars when soldCars=false, then redacts hidden fields. */
export function applyDisplaySettings(cars: Car[], show: DisplaySettings): Car[] {
  return cars.filter((c) => show.soldCars || c.status !== "sold").map((c) => redactCar(c, show));
}

/**
 * Named fixtures for tests and local previews: DISPLAY_SETTINGS=missing | all-false |
 * price-false, or any JSON document, e.g. DISPLAY_SETTINGS='{"show":{"km":false}}'.
 */
export const DISPLAY_FIXTURES: Record<string, unknown> = {
  missing: null,
  "all-false": { show: Object.fromEntries(DISPLAY_KEYS.map((k) => [k, false])) },
  "price-false": { show: { price: false } },
};

export function displaySettingsFromFixture(value: string): DisplaySettings {
  const doc = value in DISPLAY_FIXTURES ? DISPLAY_FIXTURES[value] : JSON.parse(value);
  return parseDisplaySettings(doc);
}
