/**
 * Business details used across the site, in the page footer, contact page and
 * the structured data Google reads (AutoDealer / LocalBusiness).
 *
 * Keep these EXACTLY the same as on the Google Business Profile, JustDial,
 * the visiting card etc. Consistent name + address + phone (NAP) is one of the
 * strongest local-SEO signals.
 *
 * Optional fields left empty are simply not shown and not sent to Google.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://jeet.car-bazar.workers.dev").replace(/\/$/, "");

export const business = {
  name: "Jeet Car Bazar",
  nameHi: "जीत कार बाज़ार",
  owner: "Manjeet Singh",
  ownerHi: "मनजीत सिंह",
  /** E.164 numbers. The first one is the main number. */
  phones: ["+919358965000", "+917060001313"],
  /** WhatsApp number, digits only with country code. */
  whatsapp: "919358965000",
  email: "manjeetsingh445.ms@gmail.com",
  address: {
    street: "Near Chandralok Hospital, Satellite Bus Stand, Pilibhit Bypass Road",
    streetHi: "चंद्रलोक हॉस्पिटल के पास, सैटेलाइट बस स्टैंड, पीलीभीत बाईपास रोड",
    city: "Bareilly",
    cityHi: "बरेली",
    region: "Uttar Pradesh",
    regionHi: "उत्तर प्रदेश",
    postalCode: "243006",
    country: "IN",
  },
  /** TODO: exact shop location (right-click the pin in Google Maps to copy). */
  geo: null as null | { lat: number; lng: number },
  /** Opening hours (IST). Saturday is a half day. Display text lives in the dictionaries (contact.hoursLines). */
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Sunday"], opens: "10:00", closes: "20:00" },
    { days: ["Saturday"], opens: "10:00", closes: "16:00" },
  ],
  yearsInBusiness: 30,
  carsSold: 50000,
  /**
   * TODO: Google Search Console → HTML tag method → only the content="…" value.
   * (Or set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION as a Cloudflare build variable.)
   */
  googleSiteVerification: "XmiMQ5fgEqCa81bP8adfz2VTHF0kaORoYeH1TQwyhNU",
  /** TODO: the "Share" link of the Google Business Profile once it exists. */
  googleMapsUrl: "",
  /** Other places the business is listed. Same name/address/phone everywhere helps local SEO. */
  listings: {
    justdial:
      "https://www.justdial.com/Bareilly/Jeet-Car-Bazar-Near-Chandralok-Hospital-Pilibhit-Bypass/9999PX581-X581-180730134348-Y4H7_BZDET.O",
    facebook: "",
    instagram: "",
    youtube: "",
  },
  /**
   * Real photos of the shop, yard and happy customers. Put the files in public/gallery/
   * and list them here; a "Our yard" section appears on the home page automatically.
   * e.g. { src: "/gallery/signboard.jpg", alt: "Jeet Car Bazar signboard", altHi: "जीत कार बाज़ार का बोर्ड" }
   */
  gallery: [] as { src: string; alt: string; altHi: string }[],
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ka58qdex",
};

export function formatPhone(e164: string) {
  const digits = e164.replace(/\D/g, "").replace(/^91/, "");
  return digits.length === 10 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : e164;
}

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${business.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mapsSearchUrl() {
  if (business.googleMapsUrl) return business.googleMapsUrl;
  const a = business.address;
  const q = `${business.name}, ${a.street}, ${a.city} ${a.postalCode}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function mapsEmbedUrl() {
  const a = business.address;
  const q = business.geo
    ? `${business.geo.lat},${business.geo.lng}`
    : `${a.street}, ${a.city} ${a.postalCode}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Is the shop open right now (India time)? Used by the "Open now" badge. */
export function shopStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday");
  const time = `${get("hour")}:${get("minute")}`;
  const today = business.hours.find((h) => h.days.includes(day));
  if (today && time >= today.opens && time < today.closes) return { open: true as const, closes: today.closes };
  // Next opening: later today, or tomorrow
  if (today && time < today.opens) return { open: false as const, opens: today.opens, tomorrow: false };
  const tomorrow = DAY_NAMES[(DAY_NAMES.indexOf(day) + 1) % 7];
  const next = business.hours.find((h) => h.days.includes(tomorrow));
  return { open: false as const, opens: next?.opens ?? "10:00", tomorrow: true };
}
