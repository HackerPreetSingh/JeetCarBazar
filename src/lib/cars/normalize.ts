import { detectBodyType, detectBrand, getBrand, parseBodyType } from "./brands";
import type { Car, CarStatus } from "./types";

type Raw = Record<string, unknown>;

const str = (v: unknown): string | null => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s ? s : null;
};

const num = (v: unknown): number | null => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = str(v);
  if (!s) return null;
  const digits = s.replace(/[^\d.]/g, "");
  const n = parseFloat(digits);
  return Number.isFinite(n) ? n : null;
};

const list = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(str).filter((x): x is string => !!x);
  const s = str(v);
  return s ? s.split(/\r?\n/).map((x) => x.replace(/^[-•*\s]+/, "").trim()).filter(Boolean) : [];
};

/** "4,50,000" | 450000 | "4.5 lakh" | "4.5L" -> 450000 */
export function parsePrice(v: unknown): number | null {
  if (typeof v === "number") return v > 0 ? v : null;
  const s = str(v)?.toLowerCase();
  if (!s) return null;
  const n = parseFloat(s.replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  if (/(lakh|lac|\dl\b|\sl\b)/.test(s)) return Math.round(n * 100_000);
  if (/(crore|cr\b)/.test(s)) return Math.round(n * 10_000_000);
  return Math.round(n);
}

const OWNER_WORDS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, single: 1, one: 1, two: 2, three: 3,
  पहला: 1, दूसरा: 2, तीसरा: 3, चौथा: 4,
};

export function parseOwners(v: unknown): number | null {
  if (typeof v === "number") return v > 0 ? Math.round(v) : null;
  const s = str(v)?.toLowerCase();
  if (!s) return null;
  const n = parseInt(s, 10);
  if (Number.isFinite(n) && n > 0) return n;
  for (const [word, value] of Object.entries(OWNER_WORDS)) if (s.includes(word)) return value;
  return null;
}

export function parseFuel(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const l = s.toLowerCase();
  const has = (w: string) => l.includes(w);
  if ((has("petrol") || has("pet")) && has("cng")) return "petrol-cng";
  if (has("cng")) return "cng";
  if (has("lpg")) return "lpg";
  if (has("diesel") || has("dsl")) return "diesel";
  if (has("hybrid")) return "hybrid";
  if (has("electric") || /\bev\b/.test(l)) return "electric";
  if (has("petrol")) return "petrol";
  return s;
}

export function parseTransmission(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const l = s.toLowerCase();
  if (/auto|\bamt\b|\bcvt\b|\bdct\b|\bat\b|\bags\b/.test(l)) return "automatic";
  if (/manual|\bmt\b/.test(l)) return "manual";
  return s;
}

function parseStatus(raw: Raw): CarStatus {
  const s = str(raw.status)?.toLowerCase();
  if (s === "sold" || raw.sold === true) return "sold";
  if (s === "booked" || s === "reserved" || raw.booked === true) return "booked";
  return "available";
}

function parseImages(v: unknown): string[] {
  if (!Array.isArray(v)) return list(v);
  return v
    .map((item) => {
      if (item && typeof item === "object") {
        const o = item as Raw;
        return str(o.url) ?? str(o.secureUrl) ?? str(o.secure_url) ?? str(o.publicId) ?? str(o.public_id);
      }
      return str(item);
    })
    .filter((x): x is string => !!x);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Turns a raw Firestore document into a Car. Accepts both the current admin-app
 * fields (name, model, mileage, demandPrice, fuelVersion…) and the recommended
 * new ones (make, variant, kmDriven, price, fuel…), so old and new listings both work.
 */
export function normalizeCar(id: string, raw: Raw, meta: { createTime?: string; updateTime?: string } = {}): Car {
  const name = str(raw.name) ?? str(raw.title) ?? "Car";
  const model = str(raw.variant) ?? str(raw.model);
  const year = num(raw.year);

  const brand = getBrand(str(raw.make)?.toLowerCase().replace(/\s+/g, "-")) ?? detectBrand(str(raw.make), name, model);

  // Only treat `model` as a variant when it adds something (not the year, not already in the name).
  const variant =
    model && !/^\d{4}$/.test(model) && !name.toLowerCase().includes(model.toLowerCase()) ? model : null;

  let title = name;
  if (brand && !detectBrandWord(name, brand.short, brand.en)) title = `${brand.short} ${name}`;
  if (variant) title = `${title} ${variant}`;

  const createdAt = str(raw.createdAt) ?? meta.createTime ?? null;
  const updatedAt = str(raw.updatedAt) ?? meta.updateTime ?? createdAt;

  return {
    id,
    slug: [year ? String(year) : null, slugify(title), id].filter(Boolean).join("-"),
    title,
    brandKey: brand?.key ?? null,
    variant,
    year: year && year > 1950 && year < 2100 ? Math.round(year) : null,
    kmDriven: num(raw.kmDriven) ?? num(raw.km) ?? num(raw.mileage),
    owners: parseOwners(raw.owners ?? raw.owner),
    fuel: parseFuel(raw.fuel ?? raw.fuelType ?? raw.fuelVersion),
    transmission: parseTransmission(raw.transmission),
    mileage: str(raw.fuelEconomy) ?? str(raw.average),
    price: parsePrice(raw.price ?? raw.demandPrice),
    insuranceUpto: str(raw.insuranceUpto),
    color: str(raw.color) ?? str(raw.colour),
    bodyType: parseBodyType(str(raw.bodyType)) ?? detectBodyType(name, model),
    description: list(raw.description),
    descriptionHi: list(raw.descriptionHi),
    images: parseImages(raw.images),
    videos: list(raw.videos),
    status: parseStatus(raw),
    featured: raw.featured === true,
    createdAt,
    updatedAt,
  };
}

function detectBrandWord(name: string, ...words: string[]) {
  const n = ` ${name.toLowerCase()} `;
  return words.some((w) => n.includes(` ${w.toLowerCase()} `) || n.startsWith(` ${w.toLowerCase()}`));
}
