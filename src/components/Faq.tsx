import { LuChevronDown } from "react-icons/lu";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
      {items.map((item) => (
        <details key={item.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-ink">
            {item.q}
            <LuChevronDown className="h-5 w-5 shrink-0 text-zinc-500 transition group-open:rotate-180" aria-hidden />
          </summary>
          <p className="mt-3 text-zinc-600">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
