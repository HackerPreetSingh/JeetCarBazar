// Run with: npm test   (Node's built-in test runner; Node ≥22 loads the .ts file directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyDisplaySettings,
  DISPLAY_KEYS,
  displaySettingsFromFixture,
  parseDisplaySettings,
  redactCar,
  SHOW_EVERYTHING,
} from "../src/lib/settings.ts";

const car = (over = {}) => ({
  id: "abc123",
  slug: "2021-maruti-swift-dzire-zdi-abc123",
  title: "Maruti Swift Dzire ZDI",
  brandKey: "maruti-suzuki",
  variant: "ZDI",
  year: 2021,
  kmDriven: 50000,
  owners: 1,
  fuel: "diesel",
  transmission: "manual",
  mileage: "24 kmpl",
  price: 525000,
  insuranceUpto: "2027-01-01T00:00:00Z",
  color: "White",
  bodyType: "sedan",
  description: ["Single owner"],
  descriptionHi: ["एक मालिक"],
  images: ["cars/abc123/1"],
  videos: ["cars/abc123/v1734912345678123"],
  status: "available",
  featured: false,
  createdAt: "2026-12-20T00:00:00Z",
  updatedAt: "2026-12-20T00:00:00Z",
  ...over,
});

test("document missing → everything shown (today's behaviour)", () => {
  assert.deepEqual(parseDisplaySettings(null), SHOW_EVERYTHING);
  assert.deepEqual(displaySettingsFromFixture("missing"), SHOW_EVERYTHING);
  const c = car();
  assert.deepEqual(redactCar(c, SHOW_EVERYTHING), c);
});

test("missing `show` map or missing keys → shown", () => {
  assert.deepEqual(parseDisplaySettings({}), SHOW_EVERYTHING);
  assert.deepEqual(parseDisplaySettings({ show: {} }), SHOW_EVERYTHING);
  assert.equal(parseDisplaySettings({ show: { km: false } }).price, true);
});

test("only an exact `false` hides a field", () => {
  const s = parseDisplaySettings({ show: { price: "false", km: 0, fuel: null, owners: false } });
  assert.equal(s.price, true);
  assert.equal(s.km, true);
  assert.equal(s.fuel, true);
  assert.equal(s.owners, false);
});

test("all false → every optional field blanked, sold cars dropped; name, year and photos kept", () => {
  const show = displaySettingsFromFixture("all-false");
  for (const k of DISPLAY_KEYS) assert.equal(show[k], false, k);
  const out = applyDisplaySettings([car(), car({ id: "sold1", status: "sold" })], show);
  assert.equal(out.length, 1, "sold car removed");
  const [c] = out;
  for (const field of ["price", "kmDriven", "fuel", "transmission", "owners", "insuranceUpto", "mileage", "color", "bodyType"]) {
    assert.equal(c[field], null, field);
  }
  assert.deepEqual(c.description, []);
  assert.deepEqual(c.descriptionHi, []);
  assert.deepEqual(c.videos, [], "videos hidden");
  assert.equal(c.title, "Maruti Swift Dzire ZDI");
  assert.equal(c.year, 2021);
  assert.deepEqual(c.images, ["cars/abc123/1"]);
  assert.equal(c.slug, "2021-maruti-swift-dzire-zdi-abc123");
});

test("price=false → only the price is removed", () => {
  const show = displaySettingsFromFixture("price-false");
  assert.deepEqual(show, { ...SHOW_EVERYTHING, price: false });
  const c = redactCar(car(), show);
  assert.equal(c.price, null);
  assert.deepEqual({ ...c, price: 525000 }, car());
});

test("videos=false removes only the videos", () => {
  const show = parseDisplaySettings({ show: { videos: false } });
  const c = redactCar(car(), show);
  assert.deepEqual(c.videos, []);
  assert.deepEqual({ ...c, videos: car().videos }, car());
});

test("videos key missing → videos shown; price=false keeps videos", () => {
  assert.deepEqual(redactCar(car(), parseDisplaySettings({ show: {} })).videos, car().videos);
  assert.deepEqual(redactCar(car(), displaySettingsFromFixture("price-false")).videos, car().videos);
});

test("soldCars=true keeps sold cars; soldCars=false drops them", () => {
  const cars = [car(), car({ id: "s", status: "sold" })];
  assert.equal(applyDisplaySettings(cars, SHOW_EVERYTHING).length, 2);
  assert.equal(applyDisplaySettings(cars, parseDisplaySettings({ show: { soldCars: false } })).length, 1);
});
