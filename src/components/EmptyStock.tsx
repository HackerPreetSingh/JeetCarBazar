import { FaWhatsapp } from "react-icons/fa";
import { LuCarFront } from "react-icons/lu";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { whatsappLink } from "@/lib/site";

export function EmptyStock({ lang, text }: { lang: Locale; text?: string }) {
  const d = getDictionary(lang);
  return (
    <div className="rounded-2xl border border-dashed border-zinc-300 bg-cream p-10 text-center">
      <LuCarFront className="mx-auto h-10 w-10 text-brand-600" aria-hidden />
      <p className="mt-3 font-display text-xl font-semibold">{d.cars.emptyTitle}</p>
      <p className="mx-auto mt-2 max-w-md text-zinc-600">{text ?? d.cars.emptyText}</p>
      <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn btn-whatsapp mt-6">
        <FaWhatsapp className="h-5 w-5" aria-hidden /> {d.cars.askOnWhatsapp}
      </a>
    </div>
  );
}
