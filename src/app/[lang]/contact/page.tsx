import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { LuClock, LuMail, LuMapPin, LuNavigation, LuPhone } from "react-icons/lu";
import { OpenStatus } from "@/components/OpenStatus";
import { alternates, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { business, formatPhone, mapsEmbedUrl, mapsSearchUrl, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return {
    title: { absolute: d.meta.contactTitle },
    description: d.meta.contactDescription,
    alternates: alternates(lang, "/contact"),
  };
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);
  const a = business.address;
  const hi = lang === "hi";

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{d.contact.title}</h1>
      <p className="mt-2 text-lg text-zinc-600">{d.contact.subtitle}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Card icon={LuMapPin} title={d.contact.address}>
            <address className="not-italic">
              {hi ? business.nameHi : business.name}
              <br />
              {hi ? a.streetHi : a.street}
              <br />
              {hi ? a.cityHi : a.city}, {hi ? a.regionHi : a.region} – {a.postalCode}
            </address>
            <a href={mapsSearchUrl()} target="_blank" rel="noopener" className="btn btn-outline mt-4 !py-2">
              <LuNavigation className="h-4 w-4" aria-hidden /> {d.contact.directions}
            </a>
          </Card>
          <Card icon={LuPhone} title={d.contact.phone}>
            <p className="text-sm text-zinc-500">{hi ? business.ownerHi : business.owner}</p>
            <div className="mt-1 flex flex-col gap-1">
              {business.phones.map((p) => (
                <a key={p} href={`tel:${p}`} className="text-lg font-semibold hover:text-brand-700">
                  {formatPhone(p)}
                </a>
              ))}
            </div>
            <a href={whatsappLink()} target="_blank" rel="noopener" className="btn btn-whatsapp mt-4 !py-2">
              <FaWhatsapp className="h-4 w-4" aria-hidden /> {d.nav.whatsapp}
            </a>
          </Card>
          <Card icon={LuMail} title={d.contact.email}>
            <a href={`mailto:${business.email}`} className="break-all hover:text-brand-700">
              {business.email}
            </a>
          </Card>
          <Card icon={LuClock} title={d.contact.hours}>
            <ul>
              {d.contact.hoursLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="mt-1">
              <OpenStatus lang={lang} labels={d.contact} />
            </div>
          </Card>
          <p className="px-1 text-sm text-zinc-500">
            {d.contact.listedOn}:{" "}
            <a href={business.listings.justdial} target="_blank" rel="noopener" className="font-semibold text-ink underline">
              JustDial
            </a>
          </p>
        </div>
        <iframe
          title={`${business.name} – Google Maps`}
          src={mapsEmbedUrl()}
          data-reveal="zoom"
          className="min-h-80 w-full rounded-3xl border border-zinc-200 lg:min-h-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}

function Card({ icon: Icon, title, children }: { icon: typeof LuPhone; title: string; children: React.ReactNode }) {
  return (
    <section data-reveal className="flex gap-4 rounded-3xl border border-zinc-200 bg-white p-5 transition duration-300 hover:shadow-lg">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h2 className="mb-1 font-display font-semibold">{title}</h2>
        {children}
      </div>
    </section>
  );
}
