import { getAllCars } from "@/lib/cars/data";
import { locales } from "@/lib/i18n/config";

/**
 * Builds Cloudflare's `_redirects` file (the folder is named %5Fredirects because
 * Next.js treats folders starting with "_" as private). Exported as out/_redirects.
 *
 * - Links without a language go to the Hindi site.
 * - /hi/cars/<firestoreId> 301s to the full SEO URL, so links shared from the admin
 *   app (and WhatsApp/Google previews of them) land on the real car page.
 *
 * Cloudflare allows 2,000 static rules: two per car, so this is fine up to ~990 cars.
 */
export const dynamic = "force-static";

export async function GET() {
  const cars = await getAllCars();
  const rules = [
    "# Generated at build time by src/app/%5Fredirects/route.ts – do not edit out/_redirects.",
    "/cars          /hi/cars          302",
    "/cars/*        /hi/cars/:splat   302",
    "/used-cars/*   /hi/used-cars/:splat 302",
    "/sell          /hi/sell          302",
    "/contact       /hi/contact       302",
    ...cars.flatMap((car) =>
      car.slug === car.id ? [] : locales.map((lang) => `/${lang}/cars/${car.id} /${lang}/cars/${car.slug} 301`),
    ),
  ];
  return new Response(`${rules.join("\n")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
