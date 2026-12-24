import { getBrand } from "@/lib/cars/brands";
import { carHeading } from "@/lib/cars/format";
import { imageUrl } from "@/lib/cars/image";
import { videoPosterUrl, videoUrl } from "@/lib/cars/video";
import type { Car } from "@/lib/cars/types";
import { localePath, type Locale } from "@/lib/i18n/config";
import { business, SITE_URL } from "@/lib/site";

export const DEALER_ID = `${SITE_URL}/#dealer`;

/** schema.org AutoDealer – tells Google this is a local car dealer in Bareilly. */
export function dealerJsonLd(lang: Locale) {
  const a = business.address;
  const sameAs = [business.googleMapsUrl, ...Object.values(business.listings)].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": DEALER_ID,
    name: business.name,
    alternateName: business.nameHi,
    url: `${SITE_URL}${localePath(lang)}`,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/card.jpg`,
    description:
      lang === "hi"
        ? "30+ साल से बरेली में कमीशन के आधार पर पुरानी और नई कारों की खरीद-बिक्री, 50,000+ कारें बिकीं। RC ट्रांसफर, बीमा और फाइनेंस (महिंद्रा फाइनेंस से अधिकृत) में पूरी मदद।"
        : "Sale and purchase of used and new cars on commission basis in Bareilly for 30+ years, with 50,000+ cars sold. Complete help with RC transfer, insurance and finance (authorised by Mahindra Finance).",
    telephone: business.phones[0],
    email: business.email,
    founder: {
      "@type": "Person",
      name: business.owner,
      jobTitle: "Vice President, All India Car Dealers Association (AICDA), Bareilly",
      memberOf: { "@type": "Organization", name: "All India Car Dealers Association", alternateName: "AICDA" },
    },
    slogan: "30+ years of trust · 50,000+ cars sold",
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    ...(business.geo && {
      geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
    }),
    openingHoursSpecification: business.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
    makesOffer: ["RC transfer", "Car insurance", "Car finance", "Used car sale and purchase"].map((name) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name },
    })),
    areaServed: [
      { "@type": "City", name: "Bareilly" },
      { "@type": "State", name: "Uttar Pradesh" },
    ],
    contactPoint: business.phones.map((telephone) => ({
      "@type": "ContactPoint",
      telephone,
      contactType: "sales",
      areaServed: "IN",
      availableLanguage: ["Hindi", "English"],
    })),
    ...(sameAs.length && { sameAs }),
  };
}

/** schema.org Car with an Offer – lets Google understand each listing. */
export function carJsonLd(car: Car, lang: Locale) {
  const brand = getBrand(car.brandKey);
  const url = `${SITE_URL}${localePath(lang, `/cars/${car.slug}`)}`;
  const fuelType: Record<string, string> = {
    petrol: "Petrol",
    diesel: "Diesel",
    cng: "CNG",
    "petrol-cng": "Petrol, CNG",
    lpg: "LPG",
    electric: "Electric",
    hybrid: "Hybrid",
  };
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: carHeading(car),
    url,
    itemCondition: "https://schema.org/UsedCondition",
    ...(brand && { brand: { "@type": "Brand", name: brand.en } }),
    ...(car.variant && { vehicleConfiguration: car.variant }),
    ...(car.year && { vehicleModelDate: String(car.year), productionDate: String(car.year) }),
    ...(car.kmDriven !== null && {
      mileageFromOdometer: { "@type": "QuantitativeValue", value: car.kmDriven, unitCode: "KMT" },
    }),
    ...(car.fuel && { fuelType: fuelType[car.fuel] ?? car.fuel }),
    ...(car.transmission && {
      vehicleTransmission:
        car.transmission === "automatic" ? "AutomaticTransmission" : car.transmission === "manual" ? "ManualTransmission" : car.transmission,
    }),
    ...(car.owners && { numberOfPreviousOwners: car.owners }),
    ...(car.color && { color: car.color }),
    ...(car.bodyType && { bodyType: car.bodyType }),
    ...(car.images.length && { image: car.images.slice(0, 6).map((src) => imageUrl(src, 1200, 900)) }),
    description: car.description.join(". ") || undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      ...(car.price && { price: car.price }),
      availability:
        car.status === "sold"
          ? "https://schema.org/SoldOut"
          : car.status === "booked"
            ? "https://schema.org/LimitedAvailability"
            : "https://schema.org/InStock",
      itemCondition: "https://schema.org/UsedCondition",
      seller: { "@id": DEALER_ID },
      areaServed: { "@type": "City", name: "Bareilly" },
    },
  };
}

/** One schema.org VideoObject per car video (none when videos are hidden or absent). */
export function carVideosJsonLd(car: Car) {
  return car.videos.map((id) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: carHeading(car),
    description: `${carHeading(car)} – ${business.name}, ${business.address.city}`,
    contentUrl: videoUrl(id),
    thumbnailUrl: videoPosterUrl(id),
    ...((car.createdAt ?? car.updatedAt) && { uploadDate: car.createdAt ?? car.updatedAt }),
  }));
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${localePath(lang, item.path)}`,
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
