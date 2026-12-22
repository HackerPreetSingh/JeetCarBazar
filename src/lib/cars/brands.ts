export interface Brand {
  /** URL key, e.g. /used-cars/maruti-suzuki */
  key: string;
  en: string;
  hi: string;
  /** Short name used when building a car title, e.g. "Maruti" + "Swift". */
  short: string;
  /** 1–3 letters shown in the round brand badge (no logos: they're trademarks). */
  mono?: string;
  /** Words that identify the brand: brand names first, then model names. */
  aliases: string[];
}

export const BRANDS: Brand[] = [
  {
    key: "maruti-suzuki",
    en: "Maruti Suzuki",
    hi: "मारुति सुज़ुकी",
    short: "Maruti",
    mono: "MS",
    aliases: [
      "maruti", "suzuki", "swift", "dzire", "alto", "wagon r", "wagonr", "baleno", "brezza", "vitara brezza",
      "ertiga", "celerio", "ciaz", "s presso", "spresso", "ignis", "eeco", "xl6", "fronx", "grand vitara",
      "ritz", "zen", "estilo", "a star", "omni", "gypsy", "s cross", "jimny", "invicto", "esteem", "versa",
    ],
  },
  {
    key: "hyundai",
    en: "Hyundai",
    hi: "हुंडई",
    short: "Hyundai",
    aliases: [
      "hyundai", "i10", "grand i10", "i20", "creta", "venue", "verna", "santro", "eon", "aura", "xcent",
      "alcazar", "tucson", "exter", "elantra", "getz", "accent",
    ],
  },
  {
    key: "tata",
    en: "Tata",
    hi: "टाटा",
    short: "Tata",
    aliases: [
      "tata", "nexon", "tiago", "tigor", "altroz", "punch", "harrier", "safari", "indica", "indigo", "nano",
      "zest", "bolt", "sumo", "hexa", "curvv", "aria",
    ],
  },
  {
    key: "mahindra",
    en: "Mahindra",
    hi: "महिंद्रा",
    short: "Mahindra",
    mono: "M&M",
    aliases: [
      "mahindra", "scorpio", "bolero", "xuv", "xuv300", "xuv500", "xuv700", "xuv 3xo", "thar", "kuv100",
      "tuv300", "marazzo", "quanto", "xylo", "verito", "logan",
    ],
  },
  {
    key: "honda",
    en: "Honda",
    hi: "होंडा",
    short: "Honda",
    aliases: ["honda", "amaze", "jazz", "wr v", "wrv", "brio", "civic", "accord", "elevate", "mobilio", "br v"],
  },
  {
    key: "toyota",
    en: "Toyota",
    hi: "टोयोटा",
    short: "Toyota",
    aliases: [
      "toyota", "innova", "crysta", "fortuner", "etios", "corolla", "altis", "glanza", "urban cruiser",
      "hyryder", "camry", "qualis", "rumion", "hycross",
    ],
  },
  { key: "kia", en: "Kia", hi: "किआ", short: "Kia", aliases: ["kia", "seltos", "sonet", "carens", "carnival", "syros"] },
  {
    key: "renault",
    en: "Renault",
    hi: "रेनॉल्ट",
    short: "Renault",
    aliases: ["renault", "kwid", "duster", "triber", "kiger", "lodgy", "pulse", "scala"],
  },
  { key: "nissan", en: "Nissan", hi: "निसान", short: "Nissan", aliases: ["nissan", "magnite", "micra", "sunny", "terrano", "kicks"] },
  {
    key: "ford",
    en: "Ford",
    hi: "फ़ोर्ड",
    short: "Ford",
    aliases: ["ford", "ecosport", "figo", "aspire", "endeavour", "fiesta", "freestyle", "ikon"],
  },
  {
    key: "volkswagen",
    en: "Volkswagen",
    hi: "फ़ॉक्सवैगन",
    short: "Volkswagen",
    mono: "VW",
    aliases: ["volkswagen", "vw", "polo", "vento", "ameo", "taigun", "virtus", "jetta", "passat"],
  },
  {
    key: "skoda",
    en: "Skoda",
    hi: "स्कोडा",
    short: "Skoda",
    aliases: ["skoda", "rapid", "octavia", "superb", "kushaq", "slavia", "laura", "fabia", "kodiaq", "kylaq"],
  },
  { key: "mg", en: "MG", hi: "एमजी", short: "MG", aliases: ["mg", "morris garages", "hector", "astor", "gloster", "comet", "windsor"] },
  {
    key: "chevrolet",
    en: "Chevrolet",
    hi: "शेवरले",
    short: "Chevrolet",
    mono: "CH",
    aliases: ["chevrolet", "chevy", "beat", "spark", "cruze", "sail", "enjoy", "tavera", "aveo", "optra"],
  },
  { key: "fiat", en: "Fiat", hi: "फ़िएट", short: "Fiat", aliases: ["fiat", "punto", "linea"] },
  { key: "datsun", en: "Datsun", hi: "डैटसन", short: "Datsun", aliases: ["datsun", "redi go", "redigo"] },
  { key: "jeep", en: "Jeep", hi: "जीप", short: "Jeep", aliases: ["jeep", "compass", "meridian", "wrangler"] },
  { key: "bmw", en: "BMW", hi: "बीएमडब्ल्यू", short: "BMW", aliases: ["bmw"] },
  {
    key: "mercedes-benz",
    en: "Mercedes-Benz",
    hi: "मर्सिडीज़-बेंज़",
    short: "Mercedes-Benz",
    mono: "MB",
    aliases: ["mercedes", "benz", "mercedes benz"],
  },
  { key: "audi", en: "Audi", hi: "ऑडी", short: "Audi", aliases: ["audi"] },
];

const byKey = new Map(BRANDS.map((b) => [b.key, b]));

export function getBrand(key: string | null | undefined) {
  return key ? byKey.get(key) ?? null : null;
}

function normalise(text: string) {
  return ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
}

/**
 * Finds the brand from an explicit `make` field if present, otherwise from the
 * car name/model ("Swift VXI" -> Maruti Suzuki). Brand names win over model names.
 */
export function detectBrand(...texts: (string | null | undefined)[]): Brand | null {
  const haystack = normalise(texts.filter(Boolean).join(" "));
  if (!haystack.trim()) return null;
  for (const pass of ["brand", "model"] as const) {
    for (const brand of BRANDS) {
      const words = pass === "brand" ? [brand.key.replace(/-/g, " "), brand.en, brand.short] : brand.aliases;
      if (words.some((w) => haystack.includes(normalise(w)))) return brand;
    }
  }
  return null;
}

export const BODY_TYPES = ["hatchback", "sedan", "suv", "muv"] as const;
export type BodyType = (typeof BODY_TYPES)[number];

/** Model name → body type, so cars can be browsed by type even when the admin app doesn't set it. */
const BODY_MODELS: Record<BodyType, string[]> = {
  hatchback: [
    "swift", "alto", "wagon r", "wagonr", "baleno", "celerio", "s presso", "spresso", "ignis", "ritz", "zen",
    "estilo", "a star", "i10", "grand i10", "i20", "santro", "eon", "getz", "tiago", "altroz", "indica", "nano",
    "bolt", "kwid", "micra", "figo", "freestyle", "polo", "beat", "spark", "punto", "redi go", "redigo", "jazz",
    "brio", "glanza", "kuv100", "comet", "fabia", "800",
  ],
  sedan: [
    "dzire", "swift dzire", "ciaz", "esteem", "aura", "xcent", "verna", "accent", "elantra", "tigor", "indigo",
    "zest", "city", "amaze", "civic", "accord", "etios", "corolla", "altis", "camry", "sunny", "aspire", "fiesta",
    "ikon", "vento", "virtus", "jetta", "passat", "rapid", "octavia", "superb", "slavia", "laura", "cruze", "sail",
    "aveo", "optra", "linea", "verito", "logan", "ameo",
  ],
  suv: [
    "brezza", "vitara brezza", "grand vitara", "fronx", "s cross", "jimny", "gypsy", "creta", "venue", "alcazar",
    "tucson", "exter", "nexon", "punch", "harrier", "safari", "hexa", "curvv", "scorpio", "bolero", "xuv", "xuv300",
    "xuv500", "xuv700", "xuv 3xo", "thar", "tuv300", "wr v", "wrv", "elevate", "br v", "fortuner", "urban cruiser",
    "hyryder", "seltos", "sonet", "syros", "duster", "kiger", "magnite", "terrano", "kicks", "ecosport",
    "endeavour", "taigun", "kushaq", "kodiaq", "kylaq", "hector", "astor", "gloster", "windsor", "compass",
    "meridian", "wrangler",
  ],
  muv: [
    "ertiga", "xl6", "eeco", "omni", "innova", "crysta", "hycross", "rumion", "carens", "carnival", "triber",
    "lodgy", "marazzo", "xylo", "quanto", "mobilio", "enjoy", "tavera", "invicto", "aria", "sumo", "qualis",
  ],
};

/** Picks the body type of the longest matching model name ("swift dzire" beats "swift"). */
export function detectBodyType(...texts: (string | null | undefined)[]): BodyType | null {
  const haystack = normalise(texts.filter(Boolean).join(" "));
  let best: { type: BodyType; len: number } | null = null;
  for (const type of BODY_TYPES) {
    for (const model of BODY_MODELS[type]) {
      const needle = normalise(model);
      if (haystack.includes(needle) && (!best || needle.length > best.len)) best = { type, len: needle.length };
    }
  }
  return best?.type ?? null;
}

export function parseBodyType(value: string | null | undefined): BodyType | null {
  const v = value?.toLowerCase().trim();
  if (!v) return null;
  if (v.includes("hatch")) return "hatchback";
  if (v.includes("sedan")) return "sedan";
  if (v.includes("suv")) return "suv";
  if (v.includes("muv") || v.includes("mpv") || v.includes("van") || v.includes("7")) return "muv";
  return null;
}
