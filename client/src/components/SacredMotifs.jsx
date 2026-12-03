export function LotusEmblem({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4C13.5 9 13 13.5 16 18C19 13.5 18.5 9 16 4Z"
        fill="currentColor"
      />
      <path
        d="M16 18C11.5 15 8 11 7 7C6 12 8.5 17 13 19.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 18C20.5 15 24 11 25 7C26 12 23.5 17 19 19.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 21C10 21 13.5 22.5 16 25C18.5 22.5 22 21 26 21C23.5 25 19.5 27 16 27C12.5 27 8.5 25 6 21Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

export function DiyaIcon({ lit = false, className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {lit && (
        <path
          d="M12 2.5C10.5 5 10.2 7 12 8.8C13.8 7 13.5 5 12 2.5Z"
          fill="#E08A2B"
        />
      )}
      <path
        d="M4 13C4 17.4 7.6 20 12 20C16.4 20 20 17.4 20 13H4Z"
        fill="currentColor"
        fillOpacity={lit ? '0.95' : '0.45'}
      />
      <path
        d="M7 20H17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MandalaWatermark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="48" stroke="#C5532F" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="60" cy="60" r="34" stroke="#E08A2B" strokeWidth="1" />
      <circle cx="60" cy="60" r="18" stroke="#3A1E22" strokeWidth="1" />
      <path
        d="M60 12L66 30L84 24L74 42L94 48L78 60L94 72L74 78L84 96L66 90L60 108L54 90L36 96L46 78L26 72L42 60L26 48L46 42L36 24L54 30L60 12Z"
        stroke="#C5532F"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export function RangoliDivider({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 my-4 ${className}`} aria-hidden="true">
      <div className="rangoli-divider flex-1" />
      <span className="text-[var(--color-gold)] text-xs tracking-widest">◆</span>
      <div className="rangoli-divider flex-1" />
    </div>
  );
}
