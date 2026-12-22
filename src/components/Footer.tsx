import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { BRANDS } from "@/lib/cars/brands";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { business, formatPhone, mapsSearchUrl, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";

/** Brands always linked from the footer – the ones people search for most in UP. */
const FOOTER_BRANDS = ["maruti-suzuki", "hyundai", "tata", "mahindra", "honda", "toyota", "kia", "renault"];

export function Footer({ lang, stockBrands }: { lang: Locale; stockBrands: string[] }) {
  const d = getDictionary(lang);
  const a = business.address;
  const brandKeys = [...new Set([...stockBrands, ...FOOTER_BRANDS])].slice(0, 10);
  const brands = brandKeys.map((k) => BRANDS.find((b) => b.key === k)!).filter(Boolean);

  return (
    <footer className="bg-ink pb-24 text-zinc-300 md:pb-0">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm leading-relaxed text-zinc-400">{d.footer.about}</p>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">{d.footer.quickLinks}</h2>
          <ul className="space-y-2.5">
            {[
              [localePath(lang), d.nav.home],
              [localePath(lang, "/cars"), d.nav.cars],
              [localePath(lang, "/sell"), d.nav.sell],
              [localePath(lang, "/contact"), d.nav.contact],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">{d.footer.popularBrands}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {brands.map((b) => (
              <li key={b.key}>
                <Link href={localePath(lang, `/used-cars/${b.key}`)} className="hover:text-white">
                  {b[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">{d.footer.reachUs}</h2>
          <address className="space-y-3 not-italic">
            <a href={mapsSearchUrl()} target="_blank" rel="noopener" className="flex gap-3 hover:text-white">
              <LuMapPin className="mt-1 h-5 w-5 shrink-0 text-brand-400" aria-hidden />
              <span>
                {lang === "hi" ? a.streetHi : a.street}, {lang === "hi" ? a.cityHi : a.city} – {a.postalCode}
              </span>
            </a>
            {business.phones.map((p) => (
              <a key={p} href={`tel:${p}`} className="flex items-center gap-3 hover:text-white">
                <LuPhone className="h-5 w-5 text-brand-400" aria-hidden /> {formatPhone(p)}
              </a>
            ))}
            <a href={whatsappLink()} target="_blank" rel="noopener" className="flex items-center gap-3 hover:text-white">
              <FaWhatsapp className="h-5 w-5 text-whatsapp" aria-hidden /> {d.nav.whatsapp}
            </a>
            <a href={`mailto:${business.email}`} className="flex items-center gap-3 break-all hover:text-white">
              <LuMail className="h-5 w-5 shrink-0 text-brand-400" aria-hidden /> {business.email}
            </a>
            <div className="flex gap-3">
              <LuClock className="mt-1 h-5 w-5 shrink-0 text-brand-400" aria-hidden />
              <div>
                {d.contact.hoursLines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </div>
            <a href={business.listings.justdial} target="_blank" rel="noopener" className="block text-sm hover:text-white">
              {d.contact.listedOn}: <span className="underline">JustDial</span>
            </a>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-zinc-500 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {lang === "hi" ? business.nameHi : business.name}. {d.footer.rights}
          </p>
          <p>
            {lang === "hi" ? business.ownerHi : business.owner} · {lang === "hi" ? a.cityHi : a.city},{" "}
            {lang === "hi" ? a.regionHi : a.region}
          </p>
        </div>
      </div>
    </footer>
  );
}
