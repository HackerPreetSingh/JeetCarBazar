import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/CarCard";
import { EmptyStock } from "@/components/EmptyStock";
import { JsonLd } from "@/components/JsonLd";
import { BRANDS, getBrand } from "@/lib/cars/brands";
import { getDisplaySettings, getStockBrands, getStockCars } from "@/lib/cars/data";
import { listingDetails } from "@/lib/cars/format";
import { alternates, isLocale, localePath, locales } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { breadcrumbJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; brand: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => BRANDS.map((b) => ({ lang, brand: b.key })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, brand: key } = await params;
  const brand = getBrand(key);
  if (!isLocale(lang) || !brand) return {};
  const d = getDictionary(lang);
  const count = (await getStockCars()).filter((c) => c.brandKey === brand.key).length;
  const details = listingDetails(await getDisplaySettings(), lang);
  const name = brand[lang];
  return {
    title: { absolute: fill(d.meta.brandTitle, { brand: name }) },
    description: fill(count ? d.meta.brandDescription : d.meta.brandEmptyDescription, { brand: name, count, details }),
    alternates: alternates(lang, `/used-cars/${brand.key}`),
    // An empty brand page is "thin content" for Google; keep it out of the index until cars arrive.
    robots: count ? undefined : { index: false, follow: true },
  };
}

export default async function BrandPage({ params }: Props) {
  const { lang, brand: key } = await params;
  const brand = getBrand(key);
  if (!isLocale(lang) || !brand) notFound();
  const d = getDictionary(lang);
  const cars = (await getStockCars()).filter((c) => c.brandKey === brand.key);
  const others = (await getStockBrands()).filter((b) => b.key !== brand.key);
  const name = brand[lang];

  return (
    <div className="bg-zinc-50">
      <div className="container-page py-10 sm:py-14">
        <header data-reveal className="mb-8 max-w-3xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{fill(d.brandPage.title, { brand: name })}</h1>
          {cars.length > 0 && (
            <p className="mt-3 text-lg text-zinc-600">{fill(d.brandPage.intro, { brand: name, count: cars.length, details: listingDetails(await getDisplaySettings(), lang) })}</p>
          )}
        </header>

        {cars.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cars.map((car, i) => (
              <li key={car.id} data-reveal style={{ "--i": i % 4 } as React.CSSProperties}>
                <CarCard car={car} lang={lang} priority={i < 4} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyStock lang={lang} text={fill(d.brandPage.empty, { brand: name })} />
        )}

        {others.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 font-display text-lg font-semibold">{d.brandPage.otherBrands}</h2>
            <ul className="flex flex-wrap gap-2">
              {others.map((b) => (
                <li key={b.key}>
                  <Link
                    href={localePath(lang, `/used-cars/${b.key}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 font-medium hover:border-brand-600 hover:text-brand-700"
                  >
                    {getBrand(b.key)?.[lang]} <span className="text-sm text-zinc-500">{b.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: d.nav.home, path: "/" },
            { name: d.car.breadcrumbCars, path: "/cars" },
            { name, path: `/used-cars/${brand.key}` },
          ],
          lang,
        )}
      />
    </div>
  );
}
