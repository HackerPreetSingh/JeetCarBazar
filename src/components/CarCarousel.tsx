"use client";

import { useEffect, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

/**
 * Horizontal, snap-scrolling row of cards. Swipe on phones; arrow buttons on
 * larger screens. Children are rendered on the server and passed in.
 */
export function CarCarousel({ children, labels }: { children: React.ReactNode; labels: { prev: string; next: string } }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.85, behavior: "smooth" });

  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-ink shadow-sm transition hover:border-ink hover:shadow-md disabled:pointer-events-none disabled:opacity-30";
  return (
    <div className="relative">
      <div className="absolute -top-16 right-0 hidden gap-2 sm:flex">
        <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label={labels.prev} className={arrow}>
          <LuChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label={labels.next} className={arrow}>
          <LuChevronRight className="h-5 w-5" />
        </button>
      </div>
      <ul
        ref={track}
        onScroll={measure}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pt-1 pb-4 sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0 [&>li]:w-[82%] [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-[calc((100%-1.25rem)/2)] lg:[&>li]:w-[calc((100%-2.5rem)/3)] xl:[&>li]:w-[calc((100%-3.75rem)/4)]"
      >
        {children}
      </ul>
    </div>
  );
}
