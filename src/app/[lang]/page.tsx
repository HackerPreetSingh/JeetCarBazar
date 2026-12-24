/* eslint-disable @next/next/no-img-element -- local or Cloudinary-sized photos (static export) */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuBanknote,
  LuCheck,
  LuClock,
  LuFileCheck,
  LuHandshake,
  LuIndianRupee,
  LuMapPin,
  LuNavigation,
  LuPhone,
  LuShieldCheck,
  LuSparkles,
} from "react-icons/lu";
import { BodyTypeIcon } from "@/components/BodyTypeIcon";
import { CarCard } from "@/components/CarCard";
import { CarCarousel } from "@/components/CarCarousel";
import { CountUp } from "@/components/CountUp";
import { EmptyStock } from "@/components/EmptyStock";
import { Faq } from "@/components/Faq";
import { HeroSearch } from "@/components/HeroSearch";
import { JsonLd } from "@/components/JsonLd";
import { Marquee } from "@/components/Marquee";
import { OpenStatus } from "@/components/OpenStatus";
import { BODY_TYPES, BRANDS, getBrand } from "@/lib/cars/brands";
import { getDisplaySettings, getSoldCars, getStockBrands, getStockCars } from "@/lib/cars/data";
import { listingDetails } from "@/lib/cars/format";
import type { Car } from "@/lib/cars/types";
import { alternates, isLocale, localePath } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { ownerSection, yardPhotoUrls } from "@/lib/profile";
import { getProfile } from "@/lib/profile-data";
import { faqJsonLd } from "@/lib/seo";
import { business, formatPhone, mapsEmbedUrl, mapsSearchUrl, whatsappLink } from "@/lib/site";
import { STOCK } from "@/lib/stock";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return { title: { absolute: d.meta.homeTitle }, description: d.meta.homeDescription, alternates: alternates(lang) };
}

const BUDGET_STYLES = [
  "from-brand-500 to-brand-700 shadow-brand-600/25",
  "from-amber-400 to-orange-500 shadow-orange-500/25",
  "from-emerald-500 to-teal-600 shadow-teal-600/25",
  "from-sky-500 to-indigo-600 shadow-indigo-600/25",
];
const MONOGRAM_STYLES = [
  "bg-brand-50 text-brand-700",
  "bg-sky-50 text-sky-700",
  "bg-amber-50 text-amber-700",
  "bg-emerald-50 text-emerald-700",
  "bg-violet-50 text-violet-700",
  "bg-zinc-100 text-zinc-700",
];
const POPULAR_BRANDS = ["maruti-suzuki", "hyundai", "tata", "mahindra", "toyota", "honda", "kia", "renault", "mg", "skoda", "volkswagen", "ford"];

/** Stagger index for reveal / entrance animations. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

function inBudget(car: Car, key: string) {
  const [min, max] = key.split("-").map((x) => (x ? Number(x) : null));
  return car.price !== null && (min === null || car.price >= min) && (max === null || car.price < max);
}

function SectionHead({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div data-reveal className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-1.5 text-zinc-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const [stock, sold, stockBrands, show, profile] = await Promise.all([
    getStockCars(),
    getSoldCars(),
    getStockBrands(),
    getDisplaySettings(),
    getProfile(),
  ]);
  // Owner text/photos and yard photos from the admin app (settings/profile), else built-in.
  const owner = ownerSection(profile, lang, d.home, business.cloudinaryCloudName);
  const yard = profile.yard.length
    ? yardPhotoUrls(profile, business.cloudinaryCloudName).map((src, i) => ({ src, alt: `${d.brand.name} – ${d.home.galleryTitle} ${i + 1}` }))
    : business.gallery.map((p) => ({ src: p.src, alt: lang === "hi" ? p.altHi : p.alt }));
  // FAQs that talk about prices only make sense when prices are shown.
  const faqs = d.home.faqs.filter((f) => !("requires" in f && f.requires === "price" && !show.price));
  const latest = stock.slice(0, 10);
  const a = business.address;
  const count = (n: number) => (n === 1 ? d.home.carsCountOne : fill(d.home.carsCount, { count: n }));
  const serviceIcons = [LuHandshake, LuFileCheck, LuShieldCheck, LuBanknote];

  const brandTiles = [
    ...stockBrands,
    ...POPULAR_BRANDS.filter((k) => !stockBrands.some((b) => b.key === k)).map((key) => ({ key, count: 0 })),
  ].slice(0, 12);

  return (
    <>
      {/* ───────── Hero: full-bleed photo, staggered entrance ───────── */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <img src={STOCK.lot} alt="" aria-hidden className="animate-kenburns absolute inset-0 -z-20 h-full w-full object-cover opacity-55" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/20" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-ink to-transparent" />
        <div aria-hidden className="animate-drift absolute -top-32 left-1/3 -z-10 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />

        <div className="container-page grid items-center gap-12 pt-12 pb-28 sm:pt-16 sm:pb-36 lg:grid-cols-[1.25fr_1fr] lg:pt-24 lg:pb-44">
          <div>
            <div className="animate-rise flex flex-wrap items-center gap-3" style={at(0)}>
              <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold">
                <LuMapPin className="h-4 w-4 text-brand-400" aria-hidden /> {d.home.eyebrow}
              </span>
              <OpenStatus lang={lang} labels={d.contact} tone="dark" />
            </div>
            <h1 className="animate-rise mt-6 text-[2.6rem] leading-[1.05] font-extrabold sm:text-6xl xl:text-7xl" style={at(1)}>
              {d.home.heroTitle}{" "}
              <span className="bg-gradient-to-r from-brand-400 to-amber-300 bg-clip-text text-transparent">{d.home.heroAccent}</span>
            </h1>
            <p className="animate-rise mt-5 max-w-xl text-lg text-zinc-300 sm:text-xl" style={at(2)}>
              {d.home.heroSubtitle}
            </p>
            <div className="animate-rise mt-8 flex flex-col gap-3 sm:flex-row" style={at(3)}>
              <Link href={localePath(lang, "/cars")} className="btn btn-primary text-lg shadow-lg shadow-brand-600/30">
                {d.home.heroCta}
                {stock.length > 0 && <span className="rounded-full bg-white/20 px-2 py-0.5 text-sm">{stock.length}</span>}
                <LuArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn glass text-lg text-white hover:bg-white/15">
                <FaWhatsapp className="h-5 w-5 text-emerald-400" aria-hidden /> {d.home.ctaWhatsapp}
              </a>
            </div>
            <div className="animate-rise mt-10 flex gap-10" style={at(4)}>
              <div>
                <p className="font-display text-4xl font-extrabold sm:text-5xl">
                  <CountUp value={business.yearsInBusiness} suffix="+" />
                </p>
                <p className="mt-1 text-sm text-zinc-400">{d.home.stats[0].label}</p>
              </div>
              <div>
                <p className="font-display text-4xl font-extrabold sm:text-5xl">
                  <CountUp value={business.carsSold} suffix="+" />
                </p>
                <p className="mt-1 text-sm text-zinc-400">{d.home.stats[1].label}</p>
              </div>
            </div>
          </div>

          {/* Floating trust cards */}
          <div className="relative hidden h-[26rem] lg:block" aria-hidden>
            <div className="animate-rise absolute top-0 right-0 w-72" style={at(3)}>
              <div className="animate-float glass rounded-3xl p-5" style={{ "--delay": "0s" } as CSSProperties}>
                <div className="flex items-center gap-4">
                  <img src={owner.photo} alt="" className="h-16 w-16 rounded-2xl object-cover object-top" />
                  <div>
                    <p className="font-display text-lg font-semibold">{d.home.ownerName}</p>
                    <p className="text-sm text-zinc-300">{d.home.badges[1]}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="animate-rise absolute top-40 left-0 w-64" style={at(4)}>
              <div className="animate-float rounded-3xl bg-white p-5 text-ink shadow-2xl" style={{ "--delay": "-2s" } as CSSProperties}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <LuBanknote className="h-6 w-6" />
                </span>
                <p className="mt-3 font-display font-semibold">{d.home.badges[0]}</p>
                <p className="mt-1 text-sm text-zinc-600">{d.home.services[3].text}</p>
              </div>
            </div>
            <div className="animate-rise absolute right-6 bottom-0 w-60" style={at(5)}>
              <div className="animate-float glass rounded-3xl p-5" style={{ "--delay": "-4s" } as CSSProperties}>
                <div className="flex items-center gap-2 text-brand-300">
                  <LuFileCheck className="h-5 w-5" /> <LuShieldCheck className="h-5 w-5" /> <LuBanknote className="h-5 w-5" />
                </div>
                <p className="mt-2 font-display font-semibold">{d.home.servicesTitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search card overlapping the hero edge */}
      <div className="container-page relative z-10 -mt-20 sm:-mt-24 lg:-mt-28">
        <div className="animate-rise" style={at(4)}>
          <HeroSearch lang={lang} show={{ price: show.price, bodyType: show.bodyType }} />
        </div>
      </div>

      {/* Trust ticker */}
      <div className="mt-10 border-y border-zinc-200 bg-white py-4 text-zinc-700">
        <Marquee
          items={d.home.marquee.map((text) => (
            <span key={text} className="inline-flex items-center gap-2 font-display font-semibold">
              <LuBadgeCheck className="h-5 w-5 text-brand-600" aria-hidden /> {text}
            </span>
          ))}
        />
      </div>

      {/* ───────── Budget tiles (only when prices are shown) ───────── */}
      {show.price && (
      <section className="container-page py-14 sm:py-20">
        <SectionHead title={d.home.budgetTitle} />
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {Object.entries(d.cars.budgets).map(([key, label], i) => {
            const n = stock.filter((c) => inBudget(c, key)).length;
            return (
              <li key={key} data-reveal style={at(i)}>
                <Link
                  href={`${localePath(lang, "/cars")}?budget=${key}`}
                  className={`group relative flex h-full min-h-36 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg transition duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl sm:min-h-44 sm:p-6 ${BUDGET_STYLES[i]}`}
                >
                  <LuIndianRupee
                    aria-hidden
                    className="absolute -right-4 -bottom-5 h-28 w-28 opacity-15 transition duration-700 ease-out group-hover:-rotate-12 group-hover:scale-125 sm:h-36 sm:w-36"
                  />
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition duration-1000 group-hover:translate-x-full" />
                  <span className="font-display text-xl leading-tight font-bold sm:text-2xl">{label}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90">
                    {n > 0 ? count(n) : d.home.explore}
                    <LuArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      )}

      {/* ───────── Body type tiles (only when body type is shown) ───────── */}
      {show.bodyType && (
      <section className="bg-zinc-50 py-14 sm:py-20">
        <div className="container-page">
          <SectionHead title={d.home.bodyTitle} />
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {BODY_TYPES.map((type, i) => {
              const n = stock.filter((c) => c.bodyType === type).length;
              return (
                <li key={type} data-reveal style={at(i)}>
                  <Link
                    href={`${localePath(lang, "/cars")}?body=${type}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-3xl shadow-sm transition duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl sm:aspect-[3/4]"
                  >
                    <img
                      src={STOCK.body[type]}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                      <BodyTypeIcon type={type} className="h-6 w-12 text-white/80" />
                      <p className="mt-1 font-display text-xl font-bold sm:text-2xl">{d.common.bodyTypes[type]}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-sm text-white/80">
                        {n > 0 ? count(n) : d.home.explore}
                        <LuArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      )}

      {/* ───────── Latest cars carousel ───────── */}
      <section className="container-page py-14 sm:py-20">
        <SectionHead
          title={d.home.latestTitle}
          subtitle={d.home.latestSubtitle}
          action={
            stock.length > 0 ? (
              <Link href={localePath(lang, "/cars")} className="group inline-flex items-center gap-1.5 font-semibold text-brand-700 sm:mr-28">
                {d.home.latestAll} ({stock.length}) <LuArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden />
              </Link>
            ) : null
          }
        />
        {latest.length ? (
          <div data-reveal>
            <CarCarousel labels={{ prev: d.car.prev, next: d.car.next }}>
              {latest.map((car) => (
                <li key={car.id}>
                  <CarCard car={car} lang={lang} />
                </li>
              ))}
            </CarCarousel>
          </div>
        ) : (
          <div data-reveal>
            <EmptyStock lang={lang} />
          </div>
        )}
      </section>

      {/* ───────── Why us: bento ───────── */}
      <section className="bg-ink py-14 text-white sm:py-20">
        <div className="container-page">
          <div data-reveal className="mb-8 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-brand-400 uppercase">
              <LuSparkles className="h-4 w-4" aria-hidden /> {d.home.servicesTitle}
            </p>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{d.home.whyTitle}</h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-4 lg:grid-rows-2">
            <div data-reveal="zoom" className="relative isolate overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-2 lg:row-span-2">
              <img src={STOCK.sellBanner} alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700/95 via-brand-800/85 to-ink/70" />
              <div className="flex h-full flex-col justify-between gap-10">
                <p className="max-w-md text-xl leading-relaxed text-white/90 sm:text-2xl">{d.home.servicesSubtitle}</p>
                <div className="flex gap-10">
                  {[business.yearsInBusiness, business.carsSold].map((v, i) => (
                    <div key={i}>
                      <p className="font-display text-5xl font-extrabold sm:text-6xl">
                        <CountUp value={v} suffix="+" />
                      </p>
                      <p className="mt-1 text-white/70">{d.home.stats[i].label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {d.home.services.map((service, i) => {
              const Icon = serviceIcons[i];
              return (
                <div
                  key={service.title}
                  data-reveal
                  style={at(i + 1)}
                  className="group rounded-3xl bg-white/[0.04] p-5 ring-1 ring-white/10 transition duration-500 hover:bg-white/[0.08] hover:ring-white/20 sm:p-6"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white transition duration-500 group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold">{service.title}</h3>
                  <p className="mt-1 text-zinc-400">{service.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Brands ───────── */}
      <section className="container-page py-14 sm:py-20">
        <SectionHead title={d.home.brandsTitle} />
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
          {brandTiles.map(({ key, count: n }, i) => {
            const brand = getBrand(key) ?? BRANDS[0];
            return (
              <li key={key} data-reveal style={at(i % 6)}>
                <Link
                  href={localePath(lang, `/used-cars/${key}`)}
                  className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-3 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg sm:p-4"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full font-display text-base font-extrabold transition duration-500 group-hover:scale-110 ${MONOGRAM_STYLES[i % MONOGRAM_STYLES.length]}`}
                  >
                    {brand.mono ?? brand.short.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-sm leading-tight font-semibold text-ink">{brand[lang]}</span>
                  {n > 0 && <span className="text-xs text-zinc-500">{count(n)}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ───────── How buying works ───────── */}
      <section className="bg-zinc-50 py-14 sm:py-20">
        <div className="container-page">
          <SectionHead title={d.home.stepsTitle} />
          <ol className="relative grid gap-4 md:grid-cols-3 md:gap-6">
            <span aria-hidden className="absolute top-7 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 md:block" />
            {d.home.steps.map((s, i) => (
              <li key={s.title} data-reveal style={at(i * 2)} className="relative rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-zinc-200">
                <span className="relative mx-auto -mt-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-bold text-white shadow-lg shadow-brand-600/30">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-zinc-600">{fill(s.text, { details: listingDetails(show, lang) })}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Sell banner ───────── */}
      <section className="container-page py-14 sm:py-20">
        <div data-reveal="zoom" className="relative isolate overflow-hidden rounded-[2rem] bg-brand-700 text-white">
          <img src={STOCK.hero[0]} alt="" aria-hidden loading="lazy" className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover opacity-50 lg:w-3/5" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-800 via-brand-700/95 to-brand-600/30" />
          <div className="grid gap-6 p-7 sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-bold sm:text-5xl">{d.home.sellTitle}</h2>
              <p className="mt-4 max-w-xl text-lg text-white/85">{d.home.sellText}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <a href={whatsappLink(d.sell.message)} target="_blank" rel="noopener" className="btn btn-whatsapp text-lg shadow-lg shadow-black/20">
                <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.home.sellCta}
              </a>
              <Link href={localePath(lang, "/sell")} className="btn bg-white text-brand-700 hover:bg-brand-50">
                {d.home.sellMore} <LuArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Owner ───────── */}
      <section className="bg-cream">
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 md:grid-cols-[minmax(0,340px)_1fr] lg:gap-16">
          <div data-reveal="zoom" className="relative mx-auto w-full max-w-[300px] pb-10 sm:max-w-[340px]">
            <div aria-hidden className="absolute -inset-3 bottom-7 rotate-3 rounded-[2rem] bg-brand-600" />
            <img
              src={owner.photo}
              alt={`${d.home.ownerName}, ${owner.role}`}
              width={675}
              height={900}
              loading="lazy"
              className="relative aspect-[3/4] w-full rounded-[1.75rem] object-cover object-top shadow-xl"
            />
            <img
              src={owner.photo2}
              alt={d.home.ownerName}
              width={675}
              height={900}
              loading="lazy"
              className="animate-float absolute -right-4 bottom-0 aspect-square w-32 rounded-full border-4 border-white object-cover object-top shadow-lg sm:-right-8 sm:w-36"
            />
          </div>
          <div>
            <p data-reveal className="eyebrow">
              {d.home.ownerTitle}
            </p>
            <h2 data-reveal style={at(1)} className="mt-2 text-3xl font-bold sm:text-4xl">
              {d.home.ownerName}
            </h2>
            <p data-reveal style={at(1)} className="text-zinc-500">
              {owner.role}
            </p>
            <p data-reveal style={at(2)} className="mt-5 max-w-2xl text-lg whitespace-pre-line text-zinc-700">
              {owner.text}
            </p>
            <p data-reveal style={at(3)} className="mt-3 max-w-2xl text-lg whitespace-pre-line text-zinc-700">
              {owner.text2}
            </p>
            <ul className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
              {owner.facts.map((fact, i) => (
                <li
                  key={`${i}-${fact}`}
                  data-reveal
                  style={at(i + 3)}
                  className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-semibold shadow-sm ring-1 ring-zinc-200"
                >
                  <LuCheck className="h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {fact}
                </li>
              ))}
            </ul>
            <div data-reveal style={at(6)} className="mt-6 flex flex-wrap gap-3">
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

      {/* ───────── Real photos of the yard (admin app, else site.ts) ───────── */}
      {yard.length > 0 && (
        <section className="container-page py-14 sm:py-20">
          <SectionHead title={d.home.galleryTitle} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {yard.map((photo, i) => (
              <li key={photo.src} data-reveal style={at(i % 4)} className="overflow-hidden rounded-2xl">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition duration-700 hover:scale-105"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────── Recently sold ───────── */}
      {sold.length > 0 && (
        <section className="container-page py-14 sm:py-20">
          <SectionHead title={d.home.recentlySold} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sold.slice(0, 4).map((car, i) => (
              <li key={car.id} data-reveal style={at(i)} className="opacity-90">
                <CarCard car={car} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────── FAQ + Visit ───────── */}
      <section className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <SectionHead title={d.home.faqTitle} />
          <div data-reveal>
            <Faq items={faqs} />
          </div>
          <JsonLd data={faqJsonLd(faqs)} />
        </div>
        <div>
          <SectionHead title={d.home.visitTitle} />
          <div data-reveal className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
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
