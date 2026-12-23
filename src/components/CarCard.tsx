import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { LuFuel, LuGauge, LuMapPin, LuPhone, LuSettings2 } from "react-icons/lu";
import { carHeading, formatFuel, formatKm, formatOwner, formatPriceShort, formatTransmission } from "@/lib/cars/format";
import type { Car } from "@/lib/cars/types";
import { localePath, type Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { business, SITE_URL, whatsappLink } from "@/lib/site";
import { CarImage } from "./CarImage";

export function interestedMessage(car: Car, lang: Locale) {
  const d = getDictionary(lang);
  const vars = { title: car.title, year: car.year ?? "", url: `${SITE_URL}${localePath(lang, `/cars/${car.slug}`)}` };
  return car.price !== null
    ? fill(d.car.interestedMessage, { ...vars, price: formatPriceShort(car.price, lang) })
    : fill(d.car.interestedMessageNoPrice, vars);
}

/** Listed in the last 7 days (as of the last site build). */
function isNew(car: Car) {
  return !!car.createdAt && Date.now() - new Date(car.createdAt).getTime() < 7 * 86_400_000;
}

export function StatusBadge({ status, lang }: { status: Car["status"]; lang: Locale }) {
  if (status === "available") return null;
  const d = getDictionary(lang);
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-bold tracking-wide text-white uppercase shadow ${
        status === "sold" ? "bg-ink" : "bg-amber-500"
      }`}
    >
      {status === "sold" ? d.car.sold : d.car.booked}
    </span>
  );
}

export function CarCard({ car, lang, priority = false }: { car: Car; lang: Locale; priority?: boolean }) {
  const d = getDictionary(lang);
  const href = localePath(lang, `/cars/${car.slug}`);
  const specs = [
    car.kmDriven !== null && { icon: LuGauge, text: formatKm(car.kmDriven, lang) },
    car.fuel && { icon: LuFuel, text: formatFuel(car.fuel, lang) },
    car.transmission && { icon: LuSettings2, text: formatTransmission(car.transmission, lang) },
  ].filter(Boolean) as { icon: typeof LuGauge; text: string }[];
  const owner = formatOwner(car.owners, lang);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition duration-500 ease-out hover:-translate-y-1.5 hover:border-zinc-300 hover:shadow-2xl hover:shadow-zinc-900/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
        <CarImage
          src={car.images[0]}
          alt={carHeading(car)}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          placeholderLabel={d.car.noPhoto}
          seed={car.id}
          className="transition duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={car.status} lang={lang} />
          {car.status === "available" && isNew(car) && (
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-bold tracking-wide text-white uppercase shadow">
              {d.cars.newBadge}
            </span>
          )}
        </div>
        {car.videos.length > 0 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow">
            {d.car.videoBadge}
          </span>
        )}
        {car.images.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
            {fill(d.car.photos, { count: car.images.length })}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display text-lg leading-snug font-semibold text-ink">
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {carHeading(car)}
            </Link>
          </h3>
          <p className="flex items-center gap-1 text-sm text-zinc-500">
            <LuMapPin className="h-3.5 w-3.5" aria-hidden /> {d.cars.location}
            {owner && <span>· {owner}</span>}
          </p>
        </div>

        <ul className="flex flex-wrap gap-1.5">
          {specs.map(({ icon: Icon, text }) => (
            <li key={text} className="chip">
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-zinc-100 pt-3">
          {car.price !== null ? (
            <div>
              <p className="text-xs text-zinc-500">{d.car.askingPrice}</p>
              <p className="font-display text-xl font-bold text-brand-600">{formatPriceShort(car.price, lang)}</p>
            </div>
          ) : (
            // Price hidden by the owner (or not entered): tap to call instead.
            <a
              href={`tel:${business.phones[0]}`}
              className="relative z-10 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2 font-display text-sm font-semibold text-brand-700 transition hover:bg-brand-100"
            >
              <LuPhone className="h-4 w-4" aria-hidden /> {d.car.priceOnRequest}
            </a>
          )}
          {car.status !== "sold" && (
            <a
              href={whatsappLink(interestedMessage(car, lang))}
              target="_blank"
              rel="noopener"
              aria-label={`${d.cars.askOnWhatsapp}: ${carHeading(car)}`}
              className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-whatsapp text-white transition hover:bg-whatsapp-dark"
            >
              <FaWhatsapp className="h-5 w-5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
