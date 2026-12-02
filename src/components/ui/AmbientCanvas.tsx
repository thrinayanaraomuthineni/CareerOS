import React from 'react';

const AMBIENT_STARS = [
  { top: '7%', left: '12%', size: 2, delay: '0s' },
  { top: '14%', left: '34%', size: 2.5, delay: '1.1s' },
  { top: '9%', left: '58%', size: 2, delay: '2.3s' },
  { top: '19%', left: '84%', size: 3, delay: '0.6s' },
  { top: '31%', left: '6%', size: 2, delay: '1.8s' },
  { top: '44%', left: '92%', size: 2.5, delay: '2.9s' },
  { top: '57%', left: '18%', size: 2, delay: '0.9s' },
  { top: '65%', left: '74%', size: 2.5, delay: '1.5s' },
  { top: '78%', left: '41%', size: 2, delay: '2.1s' },
  { top: '86%', left: '88%', size: 2.5, delay: '0.4s' },
  { top: '91%', left: '14%', size: 2, delay: '1.9s' },
  { top: '27%', left: '64%', size: 2, delay: '2.7s' },
];

/**
 * Layered Midnight Galaxy (dark) and Aurora Galaxy (light) ambient backdrop.
 * Pure CSS gradients + lightweight positioned stars; strictly pointer-events-none.
 */
export function AmbientCanvas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Aurora Galaxy Light Layered Sky-Blue, Lavender & Soft Periwinkle Nebula */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            'radial-gradient(66% 52% at 12% 8%, rgba(147, 197, 253, 0.42), transparent 68%), radial-gradient(58% 48% at 88% 12%, rgba(196, 181, 253, 0.42), transparent 70%), radial-gradient(62% 52% at 50% 94%, rgba(165, 180, 252, 0.34), transparent 72%), radial-gradient(40% 36% at 72% 56%, rgba(186, 230, 253, 0.32), transparent 74%)',
        }}
      />

      {/* Midnight Galaxy Dark Nebula */}
      <div
        className="hidden dark:block absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(58% 48% at 16% 8%, rgba(79, 70, 229, 0.28), transparent 70%), radial-gradient(48% 44% at 86% 14%, rgba(56, 189, 248, 0.16), transparent 72%), radial-gradient(55% 50% at 54% 92%, rgba(124, 58, 237, 0.22), transparent 74%)',
        }}
      />

      {/* Subtle orbital arcs & delicate constellation geometry (light & dark) */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-[0.42] dark:opacity-[0.22]"
      >
        <ellipse
          cx="720"
          cy="440"
          rx="610"
          ry="245"
          transform="rotate(-11 720 440)"
          className="stroke-indigo-400/35 dark:stroke-indigo-400/30"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <ellipse
          cx="740"
          cy="465"
          rx="455"
          ry="185"
          transform="rotate(9 740 465)"
          className="stroke-violet-400/30 dark:stroke-cyan-300/25"
          strokeWidth="1"
          strokeDasharray="3 10"
        />
        <path
          d="M170 130 L320 205 L510 150 M960 175 L1145 125 L1285 250 M220 715 L410 660 L575 745"
          className="stroke-indigo-400/25 dark:stroke-cyan-300/20"
          strokeWidth="0.9"
        />
        <circle cx="170" cy="130" r="2.2" className="fill-indigo-500/45 dark:fill-cyan-300/50" />
        <circle cx="320" cy="205" r="2.6" className="fill-violet-500/45 dark:fill-indigo-300/50" />
        <circle cx="510" cy="150" r="2" className="fill-sky-500/45 dark:fill-cyan-200/50" />
        <circle cx="960" cy="175" r="2.2" className="fill-indigo-500/45 dark:fill-indigo-300/50" />
        <circle cx="1145" cy="125" r="2.5" className="fill-violet-500/45 dark:fill-violet-300/50" />
        <circle cx="1285" cy="250" r="2" className="fill-sky-500/45 dark:fill-cyan-300/50" />
        <circle cx="410" cy="660" r="2.4" className="fill-violet-500/40 dark:fill-cyan-300/45" />
      </svg>

      {/* Delicate celestial stars */}
      {AMBIENT_STARS.map((star, idx) => (
        <span
          key={idx}
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
          }}
          className="absolute rounded-full bg-indigo-500/45 shadow-[0_0_6px_rgba(99,102,241,0.35)] dark:bg-cyan-200/80 dark:shadow-[0_0_8px_rgba(56,189,248,0.45)] animate-cosmos-twinkle"
        />
      ))}
    </div>
  );
}
