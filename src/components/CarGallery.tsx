"use client";

/* eslint-disable @next/next/no-img-element -- images come pre-sized from Cloudinary */
import { useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { imageUrl } from "@/lib/cars/image";
import { CarPlaceholder } from "./CarImage";

type Props = {
  images: string[];
  alt: string;
  labels: { prev: string; next: string; photo: string; noPhoto: string };
};

const fillLabel = (t: string, n: number, total: number) => t.replace("{n}", String(n)).replace("{total}", String(total));

/** Swipeable photo gallery: native scroll-snap on phones, arrows + thumbnails on desktop. */
export function CarGallery({ images, alt, labels }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-2xl">
        <CarPlaceholder label={labels.noPhoto} />
      </div>
    );
  }

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-2xl bg-zinc-100">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto"
          aria-roledescription="carousel"
        >
          {images.map((src, i) => (
            <img
              key={src + i}
              src={imageUrl(src, 1280, 960)}
              srcSet={[640, 960, 1280, 1600].map((w) => `${imageUrl(src, w, Math.round(w * 0.75))} ${w}w`).join(", ")}
              sizes="(min-width: 1024px) 60vw, 100vw"
              alt={`${alt} – ${fillLabel(labels.photo, i + 1, images.length)}`}
              width={1280}
              height={960}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              className="h-full w-full shrink-0 snap-center object-cover"
            />
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={labels.prev}
              className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white sm:flex"
            >
              <LuChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={labels.next}
              className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white sm:flex"
            >
              <LuChevronRight className="h-6 w-6" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-full bg-black/65 px-3 py-1 text-sm text-white" aria-live="polite">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => go(i)}
              aria-label={fillLabel(labels.photo, i + 1, images.length)}
              aria-current={i === index}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-28 ${
                i === index ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={imageUrl(src, 240, 180)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
