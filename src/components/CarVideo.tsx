"use client";

import { useState } from "react";

/**
 * Car video, shown after the photo gallery. preload="none": nothing downloads until
 * the visitor taps play (protects the free Cloudinary bandwidth). Never autoplays.
 * If the video can't load, the whole block hides itself.
 */
export function CarVideo({ src, poster, title, label }: { src: string; poster: string; title: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <section className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
      <h2 className="px-5 pt-4 pb-3 font-display text-xl font-semibold sm:px-6">{label}</h2>
      <video
        controls
        playsInline
        preload="none"
        poster={poster}
        aria-label={`${label}: ${title}`}
        onError={() => setFailed(true)}
        className="aspect-video w-full bg-black object-contain"
      >
        <source src={src} type="video/mp4" onError={() => setFailed(true)} />
      </video>
    </section>
  );
}
