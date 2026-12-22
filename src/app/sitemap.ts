import type { MetadataRoute } from "next";
import { getStockBrands, getStockCars } from "@/lib/cars/data";
import { imageUrl } from "@/lib/cars/image";
import { localePath, locales } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Every page in both languages, with hreflang links. Sold cars and empty brand pages are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cars, brands] = await Promise.all([getStockCars(), getStockBrands()]);
  const newest = cars[0]?.updatedAt ? new Date(cars[0].updatedAt) : new Date();

  const entry = (
    path: string,
    opts: { lastModified?: Date; priority: number; changeFrequency: "daily" | "weekly" | "monthly"; images?: string[] },
  ) =>
    locales.map((lang) => ({
      url: `${SITE_URL}${localePath(lang, path)}`,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [`${l}-IN`, `${SITE_URL}${localePath(l, path)}`])),
      },
      ...opts,
    }));

  return [
    ...entry("/", { lastModified: newest, priority: 1, changeFrequency: "daily" }),
    ...entry("/cars", { lastModified: newest, priority: 0.9, changeFrequency: "daily" }),
    ...brands.flatMap((b) => entry(`/used-cars/${b.key}`, { lastModified: newest, priority: 0.8, changeFrequency: "weekly" })),
    ...cars.flatMap((car) =>
      entry(`/cars/${car.slug}`, {
        lastModified: car.updatedAt ? new Date(car.updatedAt) : undefined,
        priority: 0.7,
        changeFrequency: "weekly",
        images: car.images.slice(0, 5).map((src) => imageUrl(src, 1200, 900)),
      }),
    ),
    ...entry("/sell", { priority: 0.6, changeFrequency: "monthly" }),
    ...entry("/contact", { priority: 0.6, changeFrequency: "monthly" }),
  ];
}
