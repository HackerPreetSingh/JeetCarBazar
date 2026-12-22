export interface Brand {
  /** URL key, e.g. /used-cars/maruti-suzuki */
  key: string;
  en: string;
  hi: string;
  /** Short name used when building a car title, e.g. "Maruti" + "Swift". */
  short: string;
  /** Words that identify the brand: brand names first, then model names. */
  aliases: string[];
}

export const BRANDS: Brand[] = [
  {
    key: "maruti-suzuki",
    en: "Maruti Suzuki",
    hi: "मारुति सुज़ुकी",
    short: "Maruti",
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
