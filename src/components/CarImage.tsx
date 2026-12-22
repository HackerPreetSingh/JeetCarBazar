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
};

export function CarImage({ src, alt, ratio = 4 / 3, sizes, priority, className = "", placeholderLabel }: Props) {
  if (!src) return <CarPlaceholder label={placeholderLabel} className={className} />;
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

export function CarPlaceholder({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-400 ${className}`}
    >
      <svg viewBox="0 0 120 48" className="w-1/2 max-w-40" aria-hidden="true">
        <path
          d="M8 34c0-5 3-8 8-9l14-3 13-10c3-2 6-3 10-3h22c5 0 9 2 12 5l9 8h8c5 0 9 4 9 9v4c0 2-1 3-3 3h-6a10 10 0 0 0-20 0H43a10 10 0 0 0-20 0h-12c-2 0-3-1-3-3z"
          fill="currentColor"
        />
        <circle cx="33" cy="38" r="7" fill="currentColor" />
        <circle cx="94" cy="38" r="7" fill="currentColor" />
        <path d="M47 13h12v9H37zM63 13h13c3 0 5 1 7 3l5 6H63z" fill="#f4f4f5" />
      </svg>
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
