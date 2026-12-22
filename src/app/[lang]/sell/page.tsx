import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { LuCheck, LuPhone } from "react-icons/lu";
import { JsonLd } from "@/components/JsonLd";
import { alternates, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { breadcrumbJsonLd } from "@/lib/seo";
import { business, formatPhone, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDictionary(lang);
  return { title: { absolute: d.meta.sellTitle }, description: d.meta.sellDescription, alternates: alternates(lang, "/sell") };
}

export default async function SellPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDictionary(lang);

  return (
    <>
      <section className="bg-ink text-white">
        <div className="container-page py-14 sm:py-20">
          <h1 className="animate-rise max-w-3xl text-4xl font-extrabold sm:text-5xl">{d.sell.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-zinc-300 sm:text-xl">{d.sell.subtitle}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappLink(d.sell.message)} target="_blank" rel="noopener" className="btn btn-whatsapp text-lg">
              <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.sell.cta}
            </a>
            <a href={`tel:${business.phones[0]}`} className="btn border border-white/30 text-lg text-white hover:bg-white/10">
              <LuPhone className="h-5 w-5" aria-hidden /> {formatPhone(business.phones[0])}
            </a>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 className="section-title">{d.sell.stepsTitle}</h2>
          <ol className="mt-8 space-y-6">
            {d.sell.steps.map((s, i) => (
              <li key={s.title} data-reveal style={{ "--i": i } as React.CSSProperties} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-lg font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-1 text-zinc-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div data-reveal="zoom" className="rounded-3xl border border-zinc-200 bg-cream p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold">{d.sell.checklistTitle}</h2>
          <ul className="mt-5 space-y-3">
            {d.sell.checklist.map((item) => (
              <li key={item} className="flex gap-3">
                <LuCheck className="mt-1 h-5 w-5 shrink-0 text-whatsapp" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <a href={whatsappLink(d.sell.message)} target="_blank" rel="noopener" className="btn btn-whatsapp mt-8 w-full">
            <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.sell.cta}
          </a>
        </div>
      </section>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: d.nav.home, path: "/" },
            { name: d.nav.sell, path: "/sell" },
          ],
          lang,
        )}
      />
    </>
  );
}
