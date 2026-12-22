/* eslint-disable @next/next/no-img-element -- Cloudinary already resizes and converts images, so next/image adds nothing here. */
import { imageUrl, isResizable } from "@/lib/cars/image";

const WIDTHS = [360, 540, 720, 960, 1280];

type Props = {
  src: string | undefined;
  alt: string;
  /** width / height, e.g. 4/3 */
  ratio?: number;
  sizes: string;
  priority?: boolean;
  className?: string;
  placeholderLabel?: string;
  /** Varies the placeholder colour per car. */
  seed?: string;
};

export function CarImage({ src, alt, ratio = 4 / 3, sizes, priority, className = "", placeholderLabel, seed }: Props) {
  if (!src) return <CarPlaceholder label={placeholderLabel} className={className} seed={seed} />;
  const h = (w: number) => Math.round(w / ratio);
  const srcSet = isResizable(src) ? WIDTHS.map((w) => `${imageUrl(src, w, h(w))} ${w}w`).join(", ") : undefined;
  return (
    <img
      src={imageUrl(src, 720, h(720))}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={720}
      height={h(720)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

const PALETTES = [
  "from-rose-50 to-rose-100 text-rose-300",
  "from-sky-50 to-sky-100 text-sky-300",
  "from-amber-50 to-amber-100 text-amber-300",
  "from-emerald-50 to-emerald-100 text-emerald-300",
  "from-violet-50 to-violet-100 text-violet-300",
];

function pick(seed = "") {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

/** Shown when a listing has no photo yet. The tint varies per car so a page of them isn't monotonous. */
export function CarPlaceholder({ label, className = "", seed }: { label?: string; className?: string; seed?: string }) {
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br ${pick(seed)} ${className}`}>
      <svg viewBox="0 0 120 48" className="w-1/2 max-w-40" aria-hidden="true">
        <path
          d="M8 34c0-5 3-8 8-9l14-3 13-10c3-2 6-3 10-3h22c5 0 9 2 12 5l9 8h8c5 0 9 4 9 9v4c0 2-1 3-3 3h-6a10 10 0 0 0-20 0H43a10 10 0 0 0-20 0h-12c-2 0-3-1-3-3z"
          fill="currentColor"
        />
        <circle cx="33" cy="38" r="7" fill="currentColor" />
        <circle cx="94" cy="38" r="7" fill="currentColor" />
        <path d="M47 13h12v9H37zM63 13h13c3 0 5 1 7 3l5 6H63z" fill="#fff" fillOpacity=".7" />
      </svg>
      {label && <span className="text-sm font-medium text-zinc-500">{label}</span>}
    </div>
  );
}
