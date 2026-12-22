import type { BodyType } from "@/lib/cars/brands";

const SHAPES: Record<BodyType, string> = {
  hatchback: "M4 24v-6c1-3 3-4 6-4.5l8-1L26 6h15c2 0 4 1 5.5 3l5 5.5c4.5.5 7 2 7.5 5V24",
  sedan: "M2 24v-5c1-3 3-4 6-4.5l8-1.5 8-6.5h15c2 0 3.5.8 5 2.5l6 5.5 7.5 1c2.5.5 4 2 4.5 4V24",
  suv: "M3 24V12c0-3.5 2-5.5 5.5-5.5H44c2 0 3.5.8 5 2.5l4.5 5c4.5.5 7 2.5 7 5.5V24",
  muv: "M2 24V11c0-3 2-5 5-5h39c2 0 3.5.8 5 2.5l4.5 5.5c4.5.5 6.5 2.5 6.5 5.5V24",
};

/** Simple outline of a car type, for filters and tiles. */
export function BodyTypeIcon({ type, className = "h-6 w-12" }: { type: BodyType; className?: string }) {
  return (
    <svg viewBox="0 0 64 32" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={SHAPES[type]} />
      <path d="M10 24h2M24 24h16M52 24h2" />
      <circle cx="17" cy="24" r="4.5" />
      <circle cx="47" cy="24" r="4.5" />
    </svg>
  );
}
