import Link from "next/link";
import { LuSearch } from "react-icons/lu";
import { BODY_TYPES, BRANDS } from "@/lib/cars/brands";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

const POPULAR = ["maruti-suzuki", "hyundai", "tata", "mahindra", "toyota"];

/**
 * Plain HTML search form: works without JavaScript and lands on /cars with the
 * filters in the URL, which the inventory page reads.
 */
export function HeroSearch({ lang, show }: { lang: Locale; show: { price: boolean; bodyType: boolean } }) {
  const d = getDictionary(lang);
  const field =
    "w-full appearance-none rounded-xl border-0 bg-zinc-100 px-4 py-3.5 text-base font-medium text-ink focus:ring-2 focus:ring-brand-600 focus:outline-none";
  return (
    <div className="rounded-3xl bg-white p-4 shadow-xl ring-1 shadow-brand-900/5 ring-zinc-200/70 sm:p-5">
      <p className="mb-3 font-display font-semibold text-ink">{d.home.searchTitle}</p>
      <form action={localePath(lang, "/cars")} method="get" className="grid gap-2.5 sm:flex [&>label]:sm:flex-1">
        <label>
          <span className="sr-only">{d.cars.brand}</span>
          <select name="brand" defaultValue="" className={field}>
            <option value="">{d.cars.allBrands}</option>
            {BRANDS.map((b) => (
              <option key={b.key} value={b.key}>
                {b[lang]}
              </option>
            ))}
          </select>
        </label>
        {show.price && (
          <label>
            <span className="sr-only">{d.cars.budget}</span>
            <select name="budget" defaultValue="" className={field}>
              <option value="">{d.cars.anyBudget}</option>
              {Object.entries(d.cars.budgets).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        {show.bodyType && (
          <label>
            <span className="sr-only">{d.cars.bodyType}</span>
            <select name="body" defaultValue="" className={field}>
              <option value="">{d.cars.anyBody}</option>
              {BODY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {d.common.bodyTypes[t]}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="submit" className="btn btn-primary !rounded-xl !py-3.5 text-lg">
          <LuSearch className="h-5 w-5" aria-hidden /> {d.home.searchCta}
        </button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-zinc-500">{d.home.popular}:</span>
        {POPULAR.map((key) => {
          const b = BRANDS.find((x) => x.key === key)!;
          return (
            <Link
              key={key}
              href={localePath(lang, `/used-cars/${key}`)}
              className="rounded-full bg-zinc-100 px-3 py-1 font-medium text-zinc-700 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {b[lang]}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
