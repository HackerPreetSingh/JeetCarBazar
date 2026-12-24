// Run with: npm test   (Node's built-in test runner; Node ≥22 loads the .ts file directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EMPTY_PROFILE,
  MAX_FACTS,
  MAX_YARD_PHOTOS,
  OWNER_PHOTO2_FALLBACK,
  OWNER_PHOTO_FALLBACK,
  ownerSection,
  parseProfile,
  profileFromFixture,
  sitePhotoUrl,
  yardPhotoUrls,
} from "../src/lib/profile.ts";

const builtIn = { ownerRole: "Owner", ownerText: "Built-in 1", ownerText2: "Built-in 2", ownerFacts: ["A", "B"] };

test("missing document = built-in text and local photos, no yard", () => {
  assert.deepEqual(parseProfile(null), EMPTY_PROFILE);
  const o = ownerSection(parseProfile(null), "en", builtIn, "cloud");
  assert.deepEqual(o, {
    role: "Owner",
    text: "Built-in 1",
    text2: "Built-in 2",
    facts: ["A", "B"],
    photo: OWNER_PHOTO_FALLBACK,
    photo2: OWNER_PHOTO2_FALLBACK,
  });
  assert.deepEqual(yardPhotoUrls(parseProfile(null), "cloud"), []);
});

test("saved values win; empty or wrong-typed fields fall back", () => {
  const p = parseProfile({
    owner: {
      en: { role: "  Founder ", text: "", text2: 5, facts: ["X", "", 3, " Y "] },
      hi: "nope",
      photo: "site/owner/abc",
      photo2: "",
    },
  });
  const en = ownerSection(p, "en", builtIn, "cloud");
  assert.equal(en.role, "Founder");
  assert.equal(en.text, "Built-in 1");
  assert.equal(en.text2, "Built-in 2");
  assert.deepEqual(en.facts, ["X", "Y"]);
  assert.equal(en.photo, "https://res.cloudinary.com/cloud/image/upload/f_auto,q_auto,c_limit,w_1200,h_1200/site/owner/abc");
  assert.equal(en.photo2, OWNER_PHOTO2_FALLBACK);
  assert.equal(ownerSection(p, "hi", builtIn, "cloud").role, "Owner", "Hindi not saved → built-in");
});

test("only photos under site/owner/ and site/yard/ are used", () => {
  const p = parseProfile({
    owner: { photo: "cars/abc/1", photo2: "https://evil.example/x.jpg" },
    yard: ["site/yard/a", "site/yard/../b", "site/owner/c", "samples/x", "", null, "site/yard/d"],
  });
  assert.equal(p.owner.photo, undefined);
  assert.equal(p.owner.photo2, undefined);
  assert.deepEqual(p.yard, ["site/yard/a", "site/owner/c", "site/yard/d"]);
});

test("limits: at most 8 facts and 24 yard photos", () => {
  const p = parseProfile({
    owner: { en: { facts: Array.from({ length: 12 }, (_, i) => `f${i}`) } },
    yard: Array.from({ length: 30 }, (_, i) => `site/yard/p${i}`),
  });
  assert.equal(p.owner.en.facts.length, MAX_FACTS);
  assert.equal(p.yard.length, MAX_YARD_PHOTOS);
});

test("one delivery string for every website photo, yard in saved order", () => {
  const p = parseProfile({ yard: ["site/yard/2", "site/yard/1"] });
  assert.deepEqual(yardPhotoUrls(p, "ka58qdex"), [
    sitePhotoUrl("site/yard/2", "ka58qdex"),
    sitePhotoUrl("site/yard/1", "ka58qdex"),
  ]);
  assert.match(sitePhotoUrl("site/yard/2", "ka58qdex"), /\/image\/upload\/f_auto,q_auto,c_limit,w_1200,h_1200\/site\/yard\/2$/);
});

test("fixtures for previews and build checks", () => {
  assert.deepEqual(profileFromFixture("missing"), EMPTY_PROFILE);
  const s = profileFromFixture("sample");
  assert.equal(s.owner.photo, "site/owner/sample1");
  assert.equal(s.yard.length, 3);
  assert.deepEqual(profileFromFixture('{"yard":["site/yard/z"]}').yard, ["site/yard/z"]);
});
