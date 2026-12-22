import { FaWhatsapp } from "react-icons/fa";
import { LuPhone } from "react-icons/lu";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { business, whatsappLink } from "@/lib/site";

/** Always-visible Call / WhatsApp bar at the bottom of phone screens. */
export function MobileActionBar({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${business.phones[0]}`} className="btn btn-dark w-full">
          <LuPhone className="h-5 w-5" aria-hidden />
          {d.nav.call}
        </a>
        <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn btn-whatsapp w-full">
          <FaWhatsapp className="h-5 w-5" aria-hidden />
          {d.nav.whatsapp}
        </a>
      </div>
    </div>
  );
}
