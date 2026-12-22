export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#d61f2c" />
      <path d="M0 34c14-2 30-10 48-26v40H0z" fill="#b41625" />
      <path
        d="M27 11h6v17.5c0 6-3.6 9.5-9.4 9.5-3.2 0-5.8-1-7.6-2.8l2.9-4.4c1.3 1.1 2.7 1.7 4.2 1.7 2.5 0 3.9-1.4 3.9-4.4z"
        fill="#fff"
      />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-display leading-none ${light ? "text-white" : "text-ink"}`}>
        <span className="block text-xl font-extrabold tracking-tight">
          Jeet <span className="text-brand-600">Car Bazar</span>
        </span>
        <span className={`mt-1 block text-[11px] font-medium tracking-wide ${light ? "text-zinc-400" : "text-zinc-500"}`}>
          जीत कार बाज़ार · Bareilly
        </span>
      </span>
    </span>
  );
}
