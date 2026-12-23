import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyStock } from "@/components/EmptyStock";
import { InventoryBrowser } from "@/components/InventoryBrowser";
import { JsonLd } from "@/components/JsonLd";
import { getDisplaySettings, getStockCars } from "@/lib/cars/data";
import { carHeading, listingDetails } from "@/lib/cars/format";
import { alternates, isLocale, localePath } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { breadcrumbJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  const [count, show] = await Promise.all([getStockCars().then((c) => c.length), getDisplaySettings()]);
  return {
    title: { absolute: fill(d.meta.carsTitle, { count }) },
    description: fill(d.meta.carsDescription, { count, details: listingDetails(show, lang) }),
    alternates: alternates(lang, "/cars"),
  };
}

export default async function CarsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const [cars, show] = await Promise.all([getStockCars(), getDisplaySettings()]);

  return (
    <div className="bg-zinc-50">
      <div className="container-page py-10 sm:py-14">
        <header data-reveal className="mb-8">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{d.cars.title}</h1>
          <p className="mt-2 text-lg text-zinc-600">{fill(d.cars.subtitle, { count: cars.length })}</p>
        </header>
        {cars.length ? <InventoryBrowser cars={cars} lang={lang} show={{ price: show.price, km: show.km }} /> : <EmptyStock lang={lang} />}
      </div>
      <JsonLd
        data={[
          breadcrumbJsonLd(
            [
              { name: d.nav.home, path: "/" },
              { name: d.car.breadcrumbCars, path: "/cars" },
            ],
            lang,
          ),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: cars.map((car, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: carHeading(car),
              url: `${SITE_URL}${localePath(lang, `/cars/${car.slug}`)}`,
            })),
          },
        ]}
      />
    </div>
  );
}
