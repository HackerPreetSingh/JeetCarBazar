/** Endless, pausable ticker. Content is duplicated once so the loop is seamless. */
export function Marquee({ items, className = "", duration = "40s" }: { items: React.ReactNode[]; className?: string; duration?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={i} className="flex shrink-0 items-center gap-10 whitespace-nowrap">
          {item}
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" aria-hidden />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] ${className}`}>
      <div className="animate-marquee flex w-max" style={{ ["--duration" as string]: duration }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
