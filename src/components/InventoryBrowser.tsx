"use client";

import { useEffect, useMemo, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuSearch, LuSlidersHorizontal, LuX } from "react-icons/lu";
import { BODY_TYPES, BRANDS } from "@/lib/cars/brands";
import type { Car } from "@/lib/cars/types";
import type { Locale } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { whatsappLink } from "@/lib/site";
import { BodyTypeIcon } from "./BodyTypeIcon";
import { CarCard } from "./CarCard";

type SortKey = "newest" | "priceAsc" | "priceDesc" | "yearDesc" | "kmAsc";
type Filters = {
  q: string;
  brand: string;
  body: string;
  fuel: string;
  transmission: string;
  budget: string;
  sort: SortKey;
};

const EMPTY: Filters = { q: "", brand: "", body: "", fuel: "", transmission: "", budget: "", sort: "newest" };
const PAGE = 24;
const URL_KEYS: Record<Exclude<keyof Filters, "sort">, string> = {
  q: "q",
  brand: "brand",
  body: "body",
  fuel: "fuel",
  transmission: "gear",
  budget: "budget",
};

function readUrl(): Filters {
  const p = new URLSearchParams(window.location.search);
  const f = { ...EMPTY };
  for (const [key, param] of Object.entries(URL_KEYS) as [keyof typeof URL_KEYS, string][]) f[key] = p.get(param) ?? "";
  f.sort = (p.get("sort") as SortKey) || "newest";
  return f;
}

function writeUrl(f: Filters) {
  const p = new URLSearchParams();
  for (const [key, param] of Object.entries(URL_KEYS) as [keyof typeof URL_KEYS, string][]) if (f[key]) p.set(param, f[key]);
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

function matches(c: Car, f: Filters, skip?: keyof Filters) {
  const q = f.q.trim().toLowerCase();
  const [min, max] = f.budget ? f.budget.split("-").map((x) => (x ? Number(x) : null)) : [null, null];
  return (
    (skip === "q" || !q || `${c.year ?? ""} ${c.title}`.toLowerCase().includes(q)) &&
    (skip === "brand" || !f.brand || c.brandKey === f.brand) &&
    (skip === "body" || !f.body || c.bodyType === f.body) &&
    (skip === "fuel" || !f.fuel || c.fuel === f.fuel) &&
    (skip === "transmission" || !f.transmission || c.transmission === f.transmission) &&
    (skip === "budget" ||
      !f.budget ||
      (c.price !== null && (min === null || c.price >= min) && (max === null || c.price < max)))
  );
}

/** Search, filters and sorting over the cars already rendered on the server. */
/** Which price/km controls to offer, from the owner's display settings. Other filters follow the data. */
export type BrowserShow = { price: boolean; km: boolean };

const SORT_NEEDS: Partial<Record<SortKey, keyof BrowserShow>> = { priceAsc: "price", priceDesc: "price", kmAsc: "km" };

export function InventoryBrowser({ cars, lang, show }: { cars: Car[]; lang: Locale; show: BrowserShow }) {
  const d = getDictionary(lang);
  const [f, setF] = useState<Filters>(EMPTY);
  const [limit, setLimit] = useState(PAGE);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Filters from a shared link are dropped if that option isn't offered (e.g. ?budget= when prices are hidden).
  useEffect(() => {
    const f = readUrl();
    const offered = (key: keyof typeof groups, value: string) => !value || groups[key].some((o) => o.value === value);
    setF({
      ...f,
      budget: offered("budget", f.budget) ? f.budget : "",
      body: offered("body", f.body) ? f.body : "",
      brand: offered("brand", f.brand) ? f.brand : "",
      fuel: offered("fuel", f.fuel) ? f.fuel : "",
      transmission: offered("transmission", f.transmission) ? f.transmission : "",
      sort: sortOptions.some(([k]) => k === f.sort) ? f.sort : "newest",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read the URL once, after the first render
  }, []);
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  const update = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    setF(next);
    setLimit(PAGE);
    writeUrl(next);
  };
  const toggle = (key: keyof Filters, value: string) => update({ [key]: f[key] === value ? "" : value });

  const results = useMemo(() => cars.filter((c) => matches(c, f)).sort(sorters[f.sort] ?? sorters.newest), [cars, f]);

  /** How many cars each option would show, given the other filters. */
  const countFor = (key: keyof Filters, value: string) => cars.filter((c) => matches(c, { ...f, [key]: value }, undefined)).length;

  const groups = useMemo(() => {
    const brandKeys = new Set(cars.map((c) => c.brandKey).filter(Boolean));
    const uniq = (vals: (string | null)[]) => [...new Set(vals.filter((x): x is string => !!x))];
    return {
      budget: show.price ? Object.entries(d.cars.budgets).map(([value, label]) => ({ value, label })) : [],
      body: BODY_TYPES.filter((t) => cars.some((c) => c.bodyType === t)).map((t) => ({ value: t, label: d.common.bodyTypes[t] })),
      brand: BRANDS.filter((b) => brandKeys.has(b.key)).map((b) => ({ value: b.key, label: b[lang] })),
      fuel: uniq(cars.map((c) => c.fuel)).map((x) => ({ value: x, label: d.common.fuels[x] ?? x })),
      transmission: uniq(cars.map((c) => c.transmission)).map((x) => ({ value: x, label: d.common.transmissions[x] ?? x })),
    };
  }, [cars, d, lang, show.price]);

  const sortOptions = (Object.entries(d.cars.sorts) as [SortKey, string][]).filter(([key]) => {
    const needs = SORT_NEEDS[key];
    return !needs || show[needs];
  });

  const activeChips = (Object.keys(groups) as (keyof typeof groups)[])
    .filter((k) => f[k])
    .map((k) => ({ key: k, label: groups[k].find((o) => o.value === f[k])?.label ?? f[k] }));
  const activeCount = activeChips.length + (f.q ? 1 : 0);

  const panel = (
    <div className="space-y-6">
      {groups.budget.length > 0 && (
        <FilterGroup title={d.cars.budget}>
          {groups.budget.map((o) => (
            <Chip key={o.value} active={f.budget === o.value} onClick={() => toggle("budget", o.value)} count={countFor("budget", o.value)}>
              {o.label}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {groups.body.length > 0 && (
        <FilterGroup title={d.cars.bodyType}>
          {groups.body.map((o) => (
            <Chip key={o.value} active={f.body === o.value} onClick={() => toggle("body", o.value)} count={countFor("body", o.value)}>
              <BodyTypeIcon type={o.value as (typeof BODY_TYPES)[number]} className="h-4 w-8" /> {o.label}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {groups.brand.length > 0 && (
        <FilterGroup title={d.cars.brand}>
          {groups.brand.map((o) => (
            <Chip key={o.value} active={f.brand === o.value} onClick={() => toggle("brand", o.value)} count={countFor("brand", o.value)}>
              {o.label}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {groups.fuel.length > 1 && (
        <FilterGroup title={d.cars.fuel}>
          {groups.fuel.map((o) => (
            <Chip key={o.value} active={f.fuel === o.value} onClick={() => toggle("fuel", o.value)} count={countFor("fuel", o.value)}>
              {o.label}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {groups.transmission.length > 1 && (
        <FilterGroup title={d.cars.transmission}>
          {groups.transmission.map((o) => (
            <Chip
              key={o.value}
              active={f.transmission === o.value}
              onClick={() => toggle("transmission", o.value)}
              count={countFor("transmission", o.value)}
            >
              {o.label}
            </Chip>
          ))}
        </FilterGroup>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-2xl border border-zinc-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{d.cars.filters}</h2>
            {activeCount > 0 && (
              <button type="button" onClick={() => update({ ...EMPTY, sort: f.sort })} className="text-sm font-semibold text-brand-700 hover:underline">
                {d.cars.clear}
              </button>
            )}
          </div>
          {panel}
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        {/* Search + sort toolbar */}
        <div className="sticky top-16 z-20 -mx-4 bg-zinc-50/95 px-4 py-2 backdrop-blur md:top-18 lg:static lg:mx-0 lg:bg-transparent lg:p-0">
          <div className="flex gap-2">
            <label className="relative flex-1">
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
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-3 font-semibold lg:hidden"
            >
              <LuSlidersHorizontal className="h-5 w-5" aria-hidden />
              <span className="hidden sm:inline">{d.cars.filters}</span>
              {activeCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs text-white">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-zinc-600" aria-live="polite">
              {fill(d.cars.showing, { shown: Math.min(limit, results.length), total: results.length })}
            </p>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => update({ [chip.key]: "" })}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 hover:bg-brand-100"
              >
                {chip.label} <LuX className="h-3.5 w-3.5" aria-label={d.cars.clear} />
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-600">
            {d.cars.sort}
            <select value={f.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} className="field !w-auto !py-1.5 text-sm">
              {sortOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {results.length ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.slice(0, limit).map((car, i) => (
                <li key={car.id}>
                  <CarCard car={car} lang={lang} priority={i < 3} />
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
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="font-display text-xl font-semibold">{d.cars.noResults}</p>
            <p className="mt-2 text-zinc-600">{d.cars.noResultsHint}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {activeCount > 0 && (
                <button type="button" onClick={() => update({ ...EMPTY, sort: f.sort })} className="btn btn-outline">
                  {d.cars.clear}
                </button>
              )}
              <a href={whatsappLink(d.cars.wantMessage)} target="_blank" rel="noopener" className="btn btn-whatsapp">
                <FaWhatsapp className="h-5 w-5" /> {d.cars.askOnWhatsapp}
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Phone filter sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label={d.cars.filters}>
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
            <h2 className="font-display text-lg font-semibold">{d.cars.filters}</h2>
            <button type="button" onClick={() => setSheetOpen(false)} aria-label={d.nav.close} className="rounded-full p-2 hover:bg-zinc-100">
              <LuX className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{panel}</div>
          <div className="grid grid-cols-[auto_1fr] gap-3 border-t border-zinc-200 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => update({ ...EMPTY, sort: f.sort })} className="btn btn-outline">
              {d.cars.clear}
            </button>
            <button type="button" onClick={() => setSheetOpen(false)} className="btn btn-primary">
              {fill(d.cars.showResults, { count: results.length })}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-sm font-semibold tracking-wide text-zinc-500 uppercase">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Chip({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      disabled={!active && count === 0}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? "border-brand-600 bg-brand-600 text-white" : "border-zinc-300 bg-white text-zinc-700 hover:border-ink"
      }`}
    >
      {children}
      <span className={`text-xs ${active ? "text-white/80" : "text-zinc-400"}`}>{count}</span>
    </button>
  );
}
