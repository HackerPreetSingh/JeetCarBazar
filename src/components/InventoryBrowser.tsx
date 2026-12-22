"use client";

import { useEffect, useMemo, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuSearch, LuX } from "react-icons/lu";
import { BRANDS } from "@/lib/cars/brands";
import type { Car } from "@/lib/cars/types";
import type { Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { whatsappLink } from "@/lib/site";
import { CarCard } from "./CarCard";

type SortKey = "newest" | "priceAsc" | "priceDesc" | "yearDesc" | "kmAsc";
type Filters = { q: string; brand: string; fuel: string; transmission: string; budget: string; sort: SortKey };

const EMPTY: Filters = { q: "", brand: "", fuel: "", transmission: "", budget: "", sort: "newest" };
const PAGE = 24;

function readUrl(): Filters {
  const p = new URLSearchParams(window.location.search);
  return {
    q: p.get("q") ?? "",
    brand: p.get("brand") ?? "",
    fuel: p.get("fuel") ?? "",
    transmission: p.get("gear") ?? "",
    budget: p.get("budget") ?? "",
    sort: (p.get("sort") as SortKey) || "newest",
  };
}

function writeUrl(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.brand) p.set("brand", f.brand);
  if (f.fuel) p.set("fuel", f.fuel);
  if (f.transmission) p.set("gear", f.transmission);
  if (f.budget) p.set("budget", f.budget);
  if (f.sort !== "newest") p.set("sort", f.sort);
  const qs = p.toString();
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

const sorters: Record<SortKey, (a: Car, b: Car) => number> = {
  newest: () => 0, // cars arrive already sorted newest first
  priceAsc: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  priceDesc: (a, b) => (b.price ?? 0) - (a.price ?? 0),
  yearDesc: (a, b) => (b.year ?? 0) - (a.year ?? 0),
  kmAsc: (a, b) => (a.kmDriven ?? Infinity) - (b.kmDriven ?? Infinity),
};

/** Search, filters and sorting over the cars already rendered on the server. */
export function InventoryBrowser({ cars, lang }: { cars: Car[]; lang: Locale }) {
  const d = getDictionary(lang);
  const [f, setF] = useState<Filters>(EMPTY);
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => setF(readUrl()), []);

  const update = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setF(next);
    setLimit(PAGE);
    writeUrl(next);
  };

  const options = useMemo(() => {
    const brandKeys = new Set(cars.map((c) => c.brandKey).filter(Boolean));
    return {
      brands: BRANDS.filter((b) => brandKeys.has(b.key)),
      fuels: [...new Set(cars.map((c) => c.fuel).filter((x): x is string => !!x))],
      transmissions: [...new Set(cars.map((c) => c.transmission).filter((x): x is string => !!x))],
    };
  }, [cars]);

  const results = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const [min, max] = f.budget ? f.budget.split("-").map((x) => (x ? Number(x) : null)) : [null, null];
    return cars
      .filter((c) => !q || `${c.year ?? ""} ${c.title}`.toLowerCase().includes(q))
      .filter((c) => !f.brand || c.brandKey === f.brand)
      .filter((c) => !f.fuel || c.fuel === f.fuel)
      .filter((c) => !f.transmission || c.transmission === f.transmission)
      .filter((c) => (min === null || (c.price ?? 0) >= min) && (max === null || (c.price !== null && c.price < max)))
      .sort(sorters[f.sort] ?? sorters.newest);
  }, [cars, f]);

  const active = f.q || f.brand || f.fuel || f.transmission || f.budget;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-6">
          <label className="relative col-span-2">
            <span className="sr-only">{d.cars.search}</span>
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={f.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder={d.cars.search}
              className="field pl-10"
            />
          </label>
          <Select label={d.cars.brand} value={f.brand} onChange={(brand) => update({ brand })}>
            <option value="">{d.cars.allBrands}</option>
            {options.brands.map((b) => (
              <option key={b.key} value={b.key}>
                {b[lang]}
              </option>
            ))}
          </Select>
          <Select label={d.cars.budget} value={f.budget} onChange={(budget) => update({ budget })}>
            <option value="">{d.cars.anyBudget}</option>
            {Object.entries(d.cars.budgets).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Select label={d.cars.fuel} value={f.fuel} onChange={(fuel) => update({ fuel })}>
            <option value="">{d.cars.allFuels}</option>
            {options.fuels.map((x) => (
              <option key={x} value={x}>
                {d.common.fuels[x] ?? x}
              </option>
            ))}
          </Select>
          <Select label={d.cars.transmission} value={f.transmission} onChange={(transmission) => update({ transmission })}>
            <option value="">{d.cars.allTransmissions}</option>
            {options.transmissions.map((x) => (
              <option key={x} value={x}>
                {d.common.transmissions[x] ?? x}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-zinc-600" aria-live="polite">
          {fill(d.cars.showing, { shown: Math.min(limit, results.length), total: results.length })}
        </p>
        <div className="flex items-center gap-2">
          {active && (
            <button type="button" onClick={() => update({ ...EMPTY, sort: f.sort })} className="chip hover:bg-zinc-200">
              <LuX className="h-4 w-4" /> {d.cars.clear}
            </button>
          )}
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            {d.cars.sort}
            <select
              value={f.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className="field !w-auto !py-1.5 text-sm"
            >
              {Object.entries(d.cars.sorts).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {results.length ? (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.slice(0, limit).map((car, i) => (
              <li key={car.id}>
                <CarCard car={car} lang={lang} priority={i < 4} />
              </li>
            ))}
          </ul>
          {results.length > limit && (
            <div className="text-center">
              <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-outline">
                {d.cars.showMore}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-cream p-10 text-center">
          <p className="font-display text-xl font-semibold">{d.cars.noResults}</p>
          <p className="mt-2 text-zinc-600">{d.cars.noResultsHint}</p>
          <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn btn-whatsapp mt-6">
            <FaWhatsapp className="h-5 w-5" /> {d.cars.askOnWhatsapp}
          </a>
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field" aria-label={label}>
        {children}
      </select>
    </label>
  );
}
