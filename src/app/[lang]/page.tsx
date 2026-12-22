import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuBanknote,
  LuCheck,
  LuClock,
  LuFileCheck,
  LuHandshake,
  LuMapPin,
  LuNavigation,
  LuPhone,
  LuShieldCheck,
} from "react-icons/lu";
import { CarCard } from "@/components/CarCard";
import { CarImage } from "@/components/CarImage";
import { EmptyStock } from "@/components/EmptyStock";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { OpenStatus } from "@/components/OpenStatus";
import { getBrand } from "@/lib/cars/brands";
import { getSoldCars, getStockBrands, getStockCars } from "@/lib/cars/data";
import { carHeading, formatKm, formatPriceShort } from "@/lib/cars/format";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { faqJsonLd } from "@/lib/seo";
import { business, formatPhone, mapsEmbedUrl, mapsSearchUrl, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return { title: { absolute: d.meta.homeTitle }, description: d.meta.homeDescription, alternates: alternates(lang) };
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const [stock, sold, brands] = await Promise.all([getStockCars(), getSoldCars(), getStockBrands()]);
  const latest = stock.slice(0, 8);
  const hero = stock.find((c) => c.images.length) ?? stock[0];
  const serviceIcons = [LuHandshake, LuFileCheck, LuShieldCheck, LuBanknote];
  const a = business.address;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-[44%] bg-brand-600 [clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)] lg:block"
        />
        <div className="container-page relative grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
              <LuMapPin className="h-4 w-4" aria-hidden /> {d.home.eyebrow}
            </p>
            <h1 className="mt-5 text-4xl leading-[1.1] font-extrabold text-ink sm:text-5xl xl:text-6xl">
              {d.home.title} <span className="text-brand-600">{d.home.titleAccent}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-zinc-600 sm:text-xl">{d.home.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={localePath(lang, "/cars")} className="btn btn-primary text-lg">
                {d.home.ctaCars}
                {stock.length > 0 && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-sm">{stock.length}</span>
                )}
                <LuArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn btn-whatsapp text-lg">
                <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.home.ctaWhatsapp}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-zinc-700">
              <span className="text-sm text-zinc-500">{d.home.callUs}:</span>
              {business.phones.map((p) => (
                <a key={p} href={`tel:${p}`} className="inline-flex items-center gap-2 font-semibold hover:text-brand-700">
                  <LuPhone className="h-4 w-4 text-brand-600" aria-hidden /> {formatPhone(p)}
                </a>
              ))}
            </div>
            <div className="mt-2">
              <OpenStatus lang={lang} labels={d.contact} />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-zinc-200 pt-6">
              {d.home.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-extrabold text-ink">{stat.value}</p>
                  <p className="text-sm text-zinc-600">{stat.label}</p>
                </div>
              ))}
              <ul className="flex flex-col gap-1.5">
                {d.home.badges.map((badge) => (
                  <li key={badge} className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <LuBadgeCheck className="h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {badge}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative -mx-4 bg-brand-600 px-4 py-8 sm:mx-0 sm:rounded-3xl sm:p-8 lg:bg-transparent lg:p-0">
            {hero ? <HeroCar lang={lang} car={hero} /> : <HeroIllustration />}
          </div>
        </div>
      </section>

      {/* Services – complete help */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="container-page py-12 sm:py-16">
          <div className="max-w-2xl">
            <h2 className="section-title">{d.home.servicesTitle}</h2>
            <p className="mt-1 text-zinc-600">{d.home.servicesSubtitle}</p>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {d.home.services.map((service, i) => {
              const Icon = serviceIcons[i];
              return (
                <li key={service.title} className="rounded-2xl border border-zinc-200 bg-cream/60 p-4 sm:p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white sm:h-12 sm:w-12">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink sm:mt-4 sm:text-lg">{service.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600 sm:text-base">{service.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Latest cars */}
      <section className="container-page py-14 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{d.home.latestTitle}</h2>
            <p className="mt-1 text-zinc-600">{d.home.latestSubtitle}</p>
          </div>
          {stock.length > 0 && (
            <Link href={localePath(lang, "/cars")} className="btn btn-outline">
              {d.home.viewAll} ({stock.length}) <LuArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          )}
        </div>
        {latest.length ? (
          // Phones: swipe sideways through the cards. Larger screens: a grid.
          <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
            {latest.map((car) => (
              <li key={car.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                <CarCard car={car} lang={lang} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyStock lang={lang} />
        )}

        {brands.length > 0 && (
          <div className="mt-12">
            <h3 className="mb-4 font-display text-lg font-semibold">{d.home.brandsTitle}</h3>
            <ul className="flex flex-wrap gap-2">
              {brands.map(({ key, count }) => (
                <li key={key}>
                  <Link
                    href={localePath(lang, `/used-cars/${key}`)}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 font-medium transition hover:border-brand-600 hover:text-brand-700"
                  >
                    {getBrand(key)?.[lang]}
                    <span className="rounded-full bg-zinc-100 px-2 text-sm text-zinc-600">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Sell your car */}
      <section className="bg-ink text-white">
        <div className="container-page grid items-center gap-8 py-14 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">{d.home.sellTitle}</h2>
            <p className="mt-4 max-w-2xl text-lg text-zinc-300">{d.home.sellText}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row lg:justify-end">
            <a href={whatsappLink(d.sell.message)} target="_blank" rel="noopener" className="btn btn-whatsapp text-lg">
              <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.home.sellCta}
            </a>
            <Link href={localePath(lang, "/sell")} className="btn border border-white/30 text-white hover:bg-white/10">
              {d.home.sellMore} <LuArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* How buying works */}
      <section className="container-page py-14 sm:py-20">
        <h2 className="section-title text-center">{d.home.stepsTitle}</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {d.home.steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-zinc-200 bg-white p-6">
              <span className="font-display text-5xl font-extrabold text-brand-100">0{i + 1}</span>
              <h3 className="mt-2 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-zinc-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Owner */}
      <section className="bg-cream">
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 md:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
          <div className="relative mx-auto w-full max-w-[300px] pb-10 sm:max-w-[340px]">
            <div aria-hidden className="absolute -inset-3 bottom-7 rotate-3 rounded-[2rem] bg-brand-600" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/about/manjeet-singh.jpg"
              alt={`${d.home.ownerName}, ${d.home.ownerRole}`}
              width={675}
              height={900}
              loading="lazy"
              className="relative aspect-[3/4] w-full rounded-[1.75rem] object-cover object-top shadow-xl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/about/manjeet-singh-2.jpg"
              alt={d.home.ownerName}
              width={675}
              height={900}
              loading="lazy"
              className="absolute -right-4 bottom-0 aspect-square w-32 rounded-full border-4 border-white object-cover object-top shadow-lg sm:-right-8 sm:w-36"
            />
          </div>
          <div>
            <p className="eyebrow">{d.home.ownerTitle}</p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{d.home.ownerName}</h2>
            <p className="text-zinc-500">{d.home.ownerRole}</p>
            <p className="mt-5 max-w-2xl text-lg text-zinc-700">{d.home.ownerText}</p>
            <p className="mt-3 max-w-2xl text-lg text-zinc-700">{d.home.ownerText2}</p>
            <ul className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
              {d.home.ownerFacts.map((fact) => (
                <li key={fact} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 font-semibold shadow-sm ring-1 ring-zinc-200">
                  <LuCheck className="h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {fact}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`tel:${business.phones[0]}`} className="btn btn-dark">
                <LuPhone className="h-5 w-5" aria-hidden /> {formatPhone(business.phones[0])}
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener" className="btn btn-whatsapp">
                <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.nav.whatsapp}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Recently sold – social proof, only shown when the admin app marks cars as sold */}
      {sold.length > 0 && (
        <section className="container-page py-14 sm:py-20">
          <h2 className="section-title">{d.home.recentlySold}</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sold.slice(0, 4).map((car) => (
              <li key={car.id} className="opacity-90">
                <CarCard car={car} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQ + Visit */}
      <section className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 className="section-title">{d.home.faqTitle}</h2>
          <div className="mt-8">
            <Faq items={d.home.faqs} />
          </div>
          <JsonLd data={faqJsonLd(d.home.faqs)} />
        </div>
        <div>
          <h2 className="section-title">{d.home.visitTitle}</h2>
          <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <iframe
              title={`${business.name} – Google Maps`}
              src={mapsEmbedUrl()}
              className="aspect-[4/3] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="space-y-3 p-5">
              <p className="flex gap-3">
                <LuMapPin className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                <span>
                  {lang === "hi" ? a.streetHi : a.street}, {lang === "hi" ? a.cityHi : a.city} – {a.postalCode}
                </span>
              </p>
              <div className="flex gap-3">
                <LuClock className="mt-1 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                <div>
                  {d.contact.hoursLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <OpenStatus lang={lang} labels={d.contact} />
                </div>
              </div>
              <a href={mapsSearchUrl()} target="_blank" rel="noopener" className="btn btn-outline w-full sm:w-auto">
                <LuNavigation className="h-5 w-5" aria-hidden /> {d.home.openMaps}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function HeroCar({ lang, car }: { lang: Locale; car: Awaited<ReturnType<typeof getStockCars>>[number] }) {
  const d = getDictionary(lang);
  return (
    <Link
      href={localePath(lang, `/cars/${car.slug}`)}
      className="group relative mx-auto block max-w-md rotate-0 overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 transition hover:-translate-y-1 lg:ml-auto lg:rotate-1"
    >
      <span className="absolute top-4 left-4 z-10 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-brand-700 shadow">
        {d.home.latestArrival}
      </span>
      <div className="aspect-[4/3] bg-zinc-100">
        <CarImage
          src={car.images[0]}
          alt={carHeading(car)}
          sizes="(min-width: 1024px) 448px, 100vw"
          priority
          placeholderLabel={d.car.noPhoto}
        />
      </div>
      <div className="flex items-end justify-between gap-4 p-5">
        <div>
          <p className="font-display text-lg font-semibold text-ink">{carHeading(car)}</p>
          {car.kmDriven !== null && <p className="text-sm text-zinc-500">{formatKm(car.kmDriven, lang)}</p>}
        </div>
        <p className="font-display text-2xl font-bold whitespace-nowrap text-brand-600">
          {formatPriceShort(car.price, lang)}
        </p>
      </div>
    </Link>
  );
}

function HeroIllustration() {
  return (
    <div className="mx-auto flex aspect-[4/3] max-w-md items-center justify-center rounded-3xl bg-white/10 p-10 text-white ring-1 ring-white/20 lg:ml-auto">
      <svg viewBox="0 0 120 48" className="w-full" aria-hidden="true">
        <path
          d="M8 34c0-5 3-8 8-9l14-3 13-10c3-2 6-3 10-3h22c5 0 9 2 12 5l9 8h8c5 0 9 4 9 9v4c0 2-1 3-3 3h-6a10 10 0 0 0-20 0H43a10 10 0 0 0-20 0h-12c-2 0-3-1-3-3z"
          fill="currentColor"
        />
        <circle cx="33" cy="38" r="7" fill="currentColor" />
        <circle cx="94" cy="38" r="7" fill="currentColor" />
      </svg>
    </div>
  );
}

