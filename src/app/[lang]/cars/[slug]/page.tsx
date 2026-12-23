import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import {
  LuBanknote,
  LuCalendar,
  LuCheck,
  LuChevronRight,
  LuFuel,
  LuGauge,
  LuMapPin,
  LuPhone,
  LuSettings2,
  LuShieldCheck,
  LuUser,
} from "react-icons/lu";
import { CarCard, interestedMessage, StatusBadge } from "@/components/CarCard";
import { CarGallery } from "@/components/CarGallery";
import { CarVideo } from "@/components/CarVideo";
import { JsonLd } from "@/components/JsonLd";
import { ShareButton } from "@/components/ShareButton";
import { getBrand } from "@/lib/cars/brands";
import { getAllCars, getCarBySlug, getSimilarCars } from "@/lib/cars/data";
import {
  carDescription,
  carHeading,
  carMetaDescription,
  carMetaTitle,
  formatFuel,
  formatKm,
  formatMonthYear,
  formatOwner,
  formatPriceShort,
  formatRupees,
  formatTransmission,
} from "@/lib/cars/format";
import { imageUrl } from "@/lib/cars/image";
import { videoPosterUrl, videoUrl } from "@/lib/cars/video";
import { alternates, isLocale, localePath, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { breadcrumbJsonLd, carJsonLd, carVideosJsonLd } from "@/lib/seo";
import { business, formatPhone, SITE_URL, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

const EMPTY_PLACEHOLDER = "no-cars-yet";

/**
 * One page per car at its full SEO URL, plus a tiny redirect page at
 * /cars/{firestoreId} so the admin app can share a link without knowing the slug.
 */
export async function generateStaticParams() {
  const cars = await getAllCars();
  const slugs = cars.flatMap((car) => [car.slug, car.id]);
  // Static export refuses an empty list, so with no cars at all we build one hidden 404 page.
  if (!slugs.length) slugs.push(EMPTY_PLACEHOLDER);
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const car = await getCarBySlug(slug);
  if (!car) return { robots: { index: false, follow: false } };
  if (car.slug !== slug) {
    return { robots: { index: false, follow: true }, alternates: { canonical: `${SITE_URL}${localePath(lang, `/cars/${car.slug}`)}` } };
  }
  // Hidden fields are already null here, so they never appear in title, description or OG tags.
  const title = carMetaTitle(car, lang);
  const description = carMetaDescription(car, lang);
  return {
    title: { absolute: title },
    description,
    alternates: alternates(lang, `/cars/${car.slug}`),
    // Sold cars stay reachable for people who saved the link, but drop out of Google.
    robots: car.status === "sold" ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      images: car.images[0] ? [{ url: imageUrl(car.images[0], 1200, 630), width: 1200, height: 630, alt: carHeading(car) }] : undefined,
    },
  };
}

export default async function CarPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const car = await getCarBySlug(slug);
  if (!car) notFound();
  if (car.slug !== slug) return <RedirectTo href={localePath(lang, `/cars/${car.slug}`)} />;

  const d = getDictionary(lang);
  const brand = getBrand(car.brandKey);
  const similar = await getSimilarCars(car);
  const url = `${SITE_URL}${localePath(lang, `/cars/${car.slug}`)}`;
  const highlights = carDescription(car, lang);

  const specs = [
    { icon: LuCalendar, label: d.car.year, value: car.year },
    { icon: LuGauge, label: d.car.km, value: formatKm(car.kmDriven, lang) },
    { icon: LuFuel, label: d.car.fuel, value: formatFuel(car.fuel, lang) },
    { icon: LuSettings2, label: d.car.transmission, value: formatTransmission(car.transmission, lang) },
    { icon: LuUser, label: d.car.owner, value: formatOwner(car.owners, lang) },
    { icon: LuGauge, label: d.car.mileage, value: car.mileage },
    { icon: LuShieldCheck, label: d.car.insurance, value: formatMonthYear(car.insuranceUpto, lang) },
    { icon: LuCheck, label: d.car.color, value: car.color },
    { icon: LuCheck, label: d.car.bodyType, value: car.bodyType ? d.common.bodyTypes[car.bodyType] : null },
  ].filter((s) => s.value);

  const crumbs = [
    { name: d.nav.home, path: "/" },
    { name: d.car.breadcrumbCars, path: "/cars" },
    ...(brand ? [{ name: brand[lang], path: `/used-cars/${brand.key}` }] : []),
    { name: carHeading(car), path: `/cars/${car.slug}` },
  ];

  return (
    <div className="bg-zinc-50 pb-8">
      <div className="container-page py-6 sm:py-10">
        <nav aria-label="Breadcrumb" className="mb-5 overflow-x-auto text-sm text-zinc-500">
          <ol className="flex items-center gap-1 whitespace-nowrap">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1">
                {i > 0 && <LuChevronRight className="h-4 w-4" aria-hidden />}
                {i < crumbs.length - 1 ? (
                  <Link href={localePath(lang, c.path)} className="hover:text-ink">
                    {c.name}
                  </Link>
                ) : (
                  <span className="text-ink" aria-current="page">
                    {c.name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {car.status === "sold" && (
          <p className="mb-6 rounded-xl bg-ink px-4 py-3 text-white">{d.car.soldBanner}</p>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <CarGallery
              images={car.images}
              alt={carHeading(car)}
              labels={{ prev: d.car.prev, next: d.car.next, photo: d.car.photo, noPhoto: d.car.noPhoto }}
            />
            {/* Videos are [] when the owner hides them (settings/website show.videos=false). */}
            {car.videos.map((id) => (
              <div key={id} className="mt-6">
                <CarVideo src={videoUrl(id)} poster={videoPosterUrl(id)} title={carHeading(car)} label={d.car.video} />
              </div>
            ))}
          </div>

          {/* Phones: photo → title/price/buttons → specs. Desktop: photo and specs left, sticky panel right. */}
          <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="animate-rise rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{carHeading(car)}</h1>
                <StatusBadge status={car.status} lang={lang} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {[formatKm(car.kmDriven, lang), formatFuel(car.fuel, lang), formatTransmission(car.transmission, lang), formatOwner(car.owners, lang)]
                  .filter(Boolean)
                  .map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
              </ul>

              {car.price !== null ? (
                <div className="mt-6 rounded-xl bg-brand-50 p-4">
                  <p className="text-sm text-brand-800">{d.car.askingPrice}</p>
                  <p className="font-display text-3xl font-extrabold text-brand-700">{formatPriceShort(car.price, lang)}</p>
                  <p className="text-sm text-brand-800/80">{formatRupees(car.price)}</p>
                </div>
              ) : (
                // Price hidden by the owner (or not entered): the box becomes a tap-to-call button.
                <a
                  href={`tel:${business.phones[0]}`}
                  className="mt-6 flex items-center justify-between gap-3 rounded-xl bg-brand-50 p-4 transition hover:bg-brand-100"
                >
                  <span>
                    <span className="block text-sm text-brand-800">{d.car.price}</span>
                    <span className="block font-display text-2xl font-extrabold text-brand-700">{d.car.priceOnRequest}</span>
                  </span>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                    <LuPhone className="h-5 w-5" aria-hidden />
                  </span>
                </a>
              )}

              {car.status !== "sold" && (
                <div className="mt-5 grid gap-3">
                  <a href={whatsappLink(interestedMessage(car, lang))} target="_blank" rel="noopener" className="btn btn-whatsapp w-full text-lg">
                    <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.car.interested}
                  </a>
                  <a href={`tel:${business.phones[0]}`} className="btn btn-dark w-full text-lg">
                    <LuPhone className="h-5 w-5" aria-hidden /> {d.car.callNow} · {formatPhone(business.phones[0])}
                  </a>
                  <ShareButton title={carHeading(car)} url={url} label={d.car.share} copiedLabel={d.car.copied} />
                </div>
              )}

              <ul className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-sm text-zinc-600">
                <li className="flex gap-3">
                  <LuBanknote className="h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {d.car.finance}
                </li>
                <li className="flex gap-3">
                  <LuMapPin className="h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {d.car.visit}
                </li>
              </ul>
            </div>
          </aside>

          <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
            <section data-reveal className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold">{d.car.specs}</h2>
              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {specs.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex gap-3">
                    <Icon className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                    <div>
                      <dt className="text-sm text-zinc-500">{label}</dt>
                      <dd className="font-semibold text-ink">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            {highlights.length > 0 && (
              <section data-reveal className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold">{d.car.highlights}</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {highlights.map((point) => (
                    <li key={point} className="flex gap-3">
                      <LuCheck className="mt-1 h-5 w-5 shrink-0 text-whatsapp" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

        </div>

        {similar.length > 0 && (
          <section data-reveal className="mt-14">
            <h2 className="section-title">{d.car.similar}</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((c) => (
                <li key={c.id}>
                  <CarCard car={c} lang={lang} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <JsonLd data={[carJsonLd(car, lang), ...carVideosJsonLd(car), breadcrumbJsonLd(crumbs, lang)]} />
    </div>
  );
}

/** Backup for the 301 in out/_redirects (see src/app/%5Fredirects): forwards the browser if that rule is ever missing. */
function RedirectTo({ href }: { href: string }) {
  return (
    <div className="container-page py-24 text-center">
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(href)})` }} />
      <a href={href} className="btn btn-primary">
        Continue →
      </a>
    </div>
  );
}
