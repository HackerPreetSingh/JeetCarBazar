/**
 * "Meet the owner" and "Our yard", saved by the admin app at Firestore `settings/profile`:
 *   { owner: { en: { role, text, text2, facts[] }, hi: { … }, photo?, photo2? },
 *     yard: [Cloudinary public IDs], updatedAt }
 *
 * Rule: a value is used only when it is a non-empty string / list. A missing document or
 * any missing/empty field falls back to the built-in text (dictionaries.ts, home.owner*)
 * and photos (public/about/). The owner's NAME is not editable: it is part of the business
 * details (footer, contact page, JSON-LD) and stays in site.ts / dictionaries.ts.
 *
 * Photos are Cloudinary public IDs under site/owner/ and site/yard/ (anything else is
 * ignored) and are always delivered with ONE transformation string (SITE_PHOTO_TRANSFORMATION):
 * one cached derivative per photo on the free plan; CSS does the cropping.
 *
 * This file has no Next.js or path-alias imports so `npm test` can load it directly.
 */
export type OwnerText = { role: string; text: string; text2: string; facts: string[] };
export type SiteProfile = {
  owner: { en: Partial<OwnerText>; hi: Partial<OwnerText>; photo?: string; photo2?: string };
  yard: string[];
};

export const EMPTY_PROFILE: SiteProfile = { owner: { en: {}, hi: {} }, yard: [] };
export const MAX_FACTS = 8;
export const MAX_YARD_PHOTOS = 24;
export const OWNER_PHOTO_FALLBACK = "/about/manjeet-singh.jpg";
export const OWNER_PHOTO2_FALLBACK = "/about/manjeet-singh-2.jpg";

/** Same string for every website photo (hero card, owner section, yard grid). */
export const SITE_PHOTO_TRANSFORMATION = "f_auto,q_auto,c_limit,w_1200,h_1200";
const SITE_PHOTO_ID = /^site\/(owner|yard)\/[A-Za-z0-9_-]+$/;

export function sitePhotoUrl(publicId: string, cloudName: string) {
  return `https://res.cloudinary.com/${cloudName}/image/upload/${SITE_PHOTO_TRANSFORMATION}/${publicId}`;
}

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const strings = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const photoId = (v: unknown) => {
  const s = str(v);
  return SITE_PHOTO_ID.test(s) ? s : undefined;
};

function parseText(v: unknown): Partial<OwnerText> {
  const m = obj(v);
  const out: Partial<OwnerText> = {};
  for (const k of ["role", "text", "text2"] as const) if (str(m[k])) out[k] = str(m[k]);
  const facts = strings(m.facts).slice(0, MAX_FACTS);
  if (facts.length) out.facts = facts;
  return out;
}

/** `doc` is the decoded `settings/profile` document, or null when it doesn't exist. */
export function parseProfile(doc: unknown): SiteProfile {
  const d = obj(doc);
  const owner = obj(d.owner);
  const photo = photoId(owner.photo);
  const photo2 = photoId(owner.photo2);
  return {
    owner: { en: parseText(owner.en), hi: parseText(owner.hi), ...(photo && { photo }), ...(photo2 && { photo2 }) },
    yard: strings(d.yard).filter((id) => SITE_PHOTO_ID.test(id)).slice(0, MAX_YARD_PHOTOS),
  };
}

/** The owner section for one language: saved values, else the built-in ones. */
export function ownerSection(profile: SiteProfile, lang: "en" | "hi", builtIn: { ownerRole: string; ownerText: string; ownerText2: string; ownerFacts: string[] }, cloudName: string) {
  const t = profile.owner[lang];
  return {
    role: t.role ?? builtIn.ownerRole,
    text: t.text ?? builtIn.ownerText,
    text2: t.text2 ?? builtIn.ownerText2,
    facts: t.facts ?? builtIn.ownerFacts,
    photo: profile.owner.photo ? sitePhotoUrl(profile.owner.photo, cloudName) : OWNER_PHOTO_FALLBACK,
    photo2: profile.owner.photo2 ? sitePhotoUrl(profile.owner.photo2, cloudName) : OWNER_PHOTO2_FALLBACK,
  };
}

/** Yard photo URLs from the app; empty = no "Our yard" section (unless site.ts lists some). */
export function yardPhotoUrls(profile: SiteProfile, cloudName: string) {
  return profile.yard.map((id) => sitePhotoUrl(id, cloudName));
}

/**
 * Named fixtures for tests and local previews: PROFILE=missing | sample, or any JSON
 * document, e.g. PROFILE='{"yard":["site/yard/a"]}'.
 */
export const PROFILE_FIXTURES: Record<string, unknown> = {
  missing: null,
  sample: {
    owner: {
      en: { role: "Founder, Jeet Car Bazar", text: "Sample paragraph one.", facts: ["Sample fact A", "Sample fact B"] },
      hi: { role: "संस्थापक, जीत कार बाज़ार" },
      photo: "site/owner/sample1",
      photo2: "site/owner/sample2",
    },
    yard: ["site/yard/sample1", "site/yard/sample2", "site/yard/sample3"],
  },
};

export function profileFromFixture(value: string): SiteProfile {
  const doc = value in PROFILE_FIXTURES ? PROFILE_FIXTURES[value] : JSON.parse(value);
  return parseProfile(doc);
}
