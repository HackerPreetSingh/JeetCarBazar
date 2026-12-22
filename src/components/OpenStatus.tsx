"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { shopStatus } from "@/lib/site";

function formatTime(hhmm: string, lang: Locale) {
  const h = Number(hhmm.slice(0, 2));
  const h12 = h % 12 || 12;
  if (lang === "en") return `${h12} ${h < 12 ? "AM" : "PM"}`;
  const part = h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 19 ? "शाम" : "रात";
  return `${part} ${h12}`;
}

/** "● Open now · closes at 8 PM" – worked out in the visitor's browser from India time. */
export function OpenStatus({ lang, labels, tone = "light" }: { lang: Locale; labels: Dictionary["contact"]; tone?: "light" | "dark" }) {
  const [status, setStatus] = useState<ReturnType<typeof shopStatus> | null>(null);

  useEffect(() => {
    const update = () => setStatus(shopStatus());
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  // Rendered only in the browser, so the static HTML never shows a stale "open/closed".
  if (!status) return null;

  const detail = status.open
    ? labels.closesAt.replace("{time}", formatTime(status.closes, lang))
    : (status.tomorrow ? labels.opensTomorrow : labels.opensAt).replace("{time}", formatTime(status.opens, lang));

  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className="relative flex h-2.5 w-2.5" aria-hidden>
        {status.open && <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp opacity-60" />}
        <span className={`relative h-2.5 w-2.5 rounded-full ${status.open ? "bg-whatsapp" : "bg-zinc-400"}`} />
      </span>
      <span
        className={`font-semibold ${
          status.open ? (tone === "dark" ? "text-emerald-300" : "text-whatsapp-dark") : tone === "dark" ? "text-zinc-300" : "text-zinc-600"
        }`}
      >
        {status.open ? labels.openNow : labels.closedNow}
      </span>
      <span className={tone === "dark" ? "text-zinc-400" : "text-zinc-500"}>· {detail}</span>
    </span>
  );
}
