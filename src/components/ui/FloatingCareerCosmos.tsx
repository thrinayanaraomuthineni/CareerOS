import React from 'react';

interface FloatingCareerItem {
  id: string;
  label: string;
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
  variant: 'float' | 'drift';
  colorClass: string;
  hideOnMobile?: boolean;
  svg: React.ReactNode;
}

/**
 * Original minimal geometric SVG icons spanning all 13 career realms requested:
 * Science, Research, Medicine, Healthcare, Arts, Humanities, Law, Public Services,
 * Tech & CS, Engineering & Civil, Commerce & Finance, Media & Communication, Vocational & Skills.
 */
const HERO_COSMOS_ITEMS: FloatingCareerItem[] = [
  {
    id: 'science-atom',
    label: 'Science',
    top: '8%',
    left: '4%',
    size: 46,
    delay: '0s',
    duration: '10s',
    variant: 'float',
    colorClass: 'text-emerald-600/60 dark:text-emerald-300/40',
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5">
        <ellipse cx="20" cy="20" rx="15" ry="6.5" transform="rotate(28 20 20)" />
        <ellipse cx="20" cy="20" rx="15" ry="6.5" transform="rotate(-28 20 20)" />
        <ellipse cx="20" cy="20" rx="15" ry="6.5" transform="rotate(90 20 20)" />
        <circle cx="20" cy="20" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'research-flask',
    label: 'Research',
    top: '68%',
    left: '6%',
    size: 40,
    delay: '1.2s',
    duration: '12s',
    variant: 'drift',
    colorClass: 'text-teal-600/60 dark:text-teal-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 7h8M17.5 7v8.5L10.5 28a3 3 0 0 0 2.6 4.5h13.8a3 3 0 0 0 2.6-4.5l-7-12.5V7" />
        <path d="M14 25h12" strokeDasharray="2 2.5" />
      </svg>
    ),
  },
  {
    id: 'medicine-stethoscope',
    label: 'Medicine',
    top: '14%',
    left: '86%',
    size: 46,
    delay: '0.6s',
    duration: '11s',
    variant: 'drift',
    colorClass: 'text-rose-600/55 dark:text-rose-300/40',
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 8v9a7 7 0 0 0 14 0V8" />
        <path d="M19 24v4a6 6 0 0 0 12 0v-3" />
        <circle cx="31" cy="22" r="2.6" />
      </svg>
    ),
  },
  {
    id: 'healthcare-pulse',
    label: 'Healthcare',
    top: '76%',
    left: '89%',
    size: 42,
    delay: '2.1s',
    duration: '9.5s',
    variant: 'float',
    colorClass: 'text-pink-600/55 dark:text-pink-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 32s-11-6.5-11-14a6.2 6.2 0 0 1 11-3.8A6.2 6.2 0 0 1 31 18c0 7.5-11 14-11 14z" />
        <path d="M13 19h3.5l2-3.5 3 7 2-3.5H27" />
      </svg>
    ),
  },
  {
    id: 'arts-palette',
    label: 'Arts',
    top: '42%',
    left: '2%',
    size: 42,
    delay: '1.8s',
    duration: '13s',
    variant: 'drift',
    colorClass: 'text-violet-600/60 dark:text-violet-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 7C12.3 7 6 12.8 6 20s6.3 13 14 13c2.4 0 4-1.3 4-3 0-1.1-.6-2-1.2-2.7-.5-.6-.2-1.5.6-1.5h3.1c4.1 0 7.5-3.1 7.5-7 0-6.5-6.3-11.8-14-11.8z" />
        <circle cx="14" cy="18" r="1.4" fill="currentColor" />
        <circle cx="19" cy="13.5" r="1.4" fill="currentColor" />
        <circle cx="25.5" cy="15.5" r="1.4" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'humanities-book',
    label: 'Humanities',
    top: '84%',
    left: '23%',
    size: 38,
    delay: '0.9s',
    duration: '11.5s',
    variant: 'float',
    colorClass: 'text-purple-600/55 dark:text-purple-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12c-3.5-2.5-8.5-2.5-12 0v18c3.5-2.5 8.5-2.5 12 0m0-18c3.5-2.5 8.5-2.5 12 0v18c-3.5-2.5-8.5-2.5-12 0m0-18v18" />
      </svg>
    ),
  },
  {
    id: 'law-scales',
    label: 'Law',
    top: '12%',
    left: '44%',
    size: 40,
    delay: '2.5s',
    duration: '12.5s',
    variant: 'float',
    colorClass: 'text-indigo-600/55 dark:text-indigo-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 8v23M13 31h14M10 14h20" />
        <path d="M10 14l-3.5 7.5a4.5 4.5 0 0 0 7 0L10 14zM30 14l-3.5 7.5a4.5 4.5 0 0 0 7 0L30 14z" />
      </svg>
    ),
  },
  {
    id: 'public-globe',
    label: 'Public Services',
    top: '78%',
    left: '68%',
    size: 40,
    delay: '1.5s',
    duration: '10.5s',
    variant: 'drift',
    colorClass: 'text-sky-600/60 dark:text-sky-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="20" cy="20" r="12" />
        <ellipse cx="20" cy="20" rx="5.5" ry="12" />
        <path d="M8.5 16h23M8.5 24h23" />
      </svg>
    ),
  },
  {
    id: 'tech-code',
    label: 'Technology & CS',
    top: '36%',
    left: '91%',
    size: 44,
    delay: '0.4s',
    duration: '9.8s',
    variant: 'float',
    colorClass: 'text-blue-600/60 dark:text-cyan-300/40',
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 13l-7 7 7 7M25 13l7 7-7 7M22 10l-4 20" />
      </svg>
    ),
  },
  {
    id: 'engineering-gear',
    label: 'Engineering & Civil',
    top: '54%',
    left: '78%',
    size: 42,
    delay: '2.8s',
    duration: '14s',
    variant: 'drift',
    colorClass: 'text-cyan-700/55 dark:text-cyan-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="20" r="5" />
        <path d="M20 8v3.5M20 28.5V32M8 20h3.5M28.5 20H32M11.5 11.5l2.5 2.5M26 26l2.5 2.5M28.5 11.5L26 14M14 26l-2.5 2.5" />
        <circle cx="20" cy="20" r="9.5" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    id: 'commerce-chart',
    label: 'Commerce & Finance',
    top: '8%',
    left: '69%',
    size: 40,
    delay: '1.1s',
    duration: '11.2s',
    variant: 'float',
    colorClass: 'text-amber-600/55 dark:text-amber-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 30h22M12 25v-6M18 25V14M24 25v-9M30 25V11" />
      </svg>
    ),
  },
  {
    id: 'media-mic',
    label: 'Media & Communication',
    top: '82%',
    left: '45%',
    size: 38,
    delay: '2.2s',
    duration: '10.8s',
    variant: 'drift',
    colorClass: 'text-fuchsia-600/55 dark:text-fuchsia-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="16" y="8" width="8" height="14" rx="4" />
        <path d="M11 20a9 9 0 0 0 18 0M20 29v4M15 33h10" />
      </svg>
    ),
  },
  {
    id: 'vocational-compass',
    label: 'Vocational & Skills',
    top: '20%',
    left: '21%',
    size: 38,
    delay: '1.6s',
    duration: '12.2s',
    variant: 'float',
    colorClass: 'text-teal-700/55 dark:text-teal-300/40',
    hideOnMobile: true,
    svg: (
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 9v3M14 29l6-17 6 17M12 22a11 11 0 0 0 16 0" />
      </svg>
    ),
  },
];

interface FloatingCareerCosmosProps {
  density?: 'hero' | 'subtle';
}

export function FloatingCareerCosmos({
  density = 'hero',
}: FloatingCareerCosmosProps) {
  const items =
    density === 'subtle' ? HERO_COSMOS_ITEMS.slice(0, 7) : HERO_COSMOS_ITEMS;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            top: item.top,
            left: item.left,
            width: item.size,
            height: item.size,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
          className={`absolute ${
            item.hideOnMobile ? 'hidden sm:block' : 'block'
          } ${
            item.variant === 'float'
              ? 'animate-cosmos-float'
              : 'animate-cosmos-drift'
          } ${item.colorClass} ${
            density === 'subtle' ? 'opacity-65 dark:opacity-50' : 'opacity-90 dark:opacity-80'
          }`}
        >
          {item.svg}
        </div>
      ))}
    </div>
  );
}
