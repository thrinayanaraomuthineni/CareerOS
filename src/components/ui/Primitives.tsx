import React, { useId } from 'react';
import { motion } from 'motion/react';

/**
 * Original CareerOS Orbital Constellation & Guiding Star emblem.
 */
export function CareerOSMark({ className = 'w-8 h-8' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `cos-bg-${uid}`;
  const orbitId = `cos-orbit-${uid}`;

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1334" />
          <stop offset="52%" stopColor="#2838A8" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={orbitId} x1="8" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${bgId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="42.5"
        height="42.5"
        rx="11.25"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.2"
      />
      {/* Subtle dotted constellation ring */}
      <circle
        cx="22"
        cy="22"
        r="13.5"
        stroke="#BAE6FD"
        strokeOpacity="0.3"
        strokeWidth="1"
        strokeDasharray="2.5 3.5"
      />
      {/* Tilted orbital arc */}
      <ellipse
        cx="22"
        cy="22"
        rx="16.2"
        ry="7.8"
        transform="rotate(-28 22 22)"
        stroke={`url(#${orbitId})`}
        strokeWidth="1.9"
      />
      {/* Central guiding compass star */}
      <path
        d="M22 9.5L24.5 18.8L33.5 21.5L24.5 24.2L22 33.5L19.5 24.2L10.5 21.5L19.5 18.8L22 9.5Z"
        fill="#FFFFFF"
      />
      {/* Orbiting celestial planets */}
      <circle cx="34.2" cy="14.5" r="2.3" fill="#38BDF8" />
      <circle cx="11.2" cy="29.6" r="1.75" fill="#C084FC" />
    </svg>
  );
}

interface CareerOSLogoProps {
  compact?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CareerOSLogo({
  compact = false,
  showTagline = true,
  size = 'md',
}: CareerOSLogoProps) {
  const iconSize = size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const titleSize =
    size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-[15px]' : 'text-base';

  return (
    <div className="inline-flex items-center gap-2.5 min-w-0">
      <CareerOSMark className={`${iconSize} shrink-0 drop-shadow-[0_4px_14px_rgba(79,124,255,0.3)]`} />
      {!compact ? (
        <div className="leading-tight min-w-0">
          <div className={`font-display font-bold tracking-tight text-[#0B132B] dark:text-white ${titleSize}`}>
            Career<span className="text-indigo-600 dark:text-cyan-300">OS</span>
          </div>
          {showTagline ? (
            <div className="text-[11px] font-medium text-slate-500 dark:text-indigo-200/75 truncate">
              Your Future, Engineered.
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function UserAvatar({
  name,
  avatarUrl,
  size = 'md',
  className = '',
}: UserAvatarProps) {
  const initials = (name || 'Student')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'S';

  const dimClass = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  }[size];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`${name || 'Student'} profile picture`}
        className={`${dimClass} rounded-full object-cover border border-indigo-200/80 dark:border-indigo-400/35 shadow-sm shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimClass} rounded-full bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 text-white font-display font-bold flex items-center justify-center shrink-0 ring-1 ring-white/20 shadow-sm ${className}`}
    >
      {initials}
    </div>
  );
}

interface PanelProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  'aria-labelledby'?: string;
}

export function Panel({
  children,
  className = '',
  id,
  'aria-labelledby': ariaLabelledBy,
}: PanelProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={`rounded-2xl bg-white/86 backdrop-blur-md border border-indigo-200/80 shadow-[0_10px_32px_-14px_rgba(79,70,229,0.20)] dark:bg-[#0C1329]/85 dark:border-indigo-400/18 dark:shadow-[0_10px_34px_-16px_rgba(2,6,23,0.75)] ${className}`}
    >
      {children}
    </section>
  );
}

interface SectionHeaderProps {
  id?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  action?: React.ReactNode;
}

export function SectionHeader({
  id,
  title,
  subtitle,
  meta,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-indigo-100/80 dark:border-indigo-500/15">
      <div className="flex-1 min-w-0">
        {meta ? (
          <p className="text-xs font-medium text-indigo-600 dark:text-cyan-300/90 mb-1">
            {meta}
          </p>
        ) : null}
        <h2
          id={id}
          className="text-base font-semibold tracking-tight text-[#0B132B] dark:text-slate-50 font-display"
        >
          {title}
        </h2>
        {subtitle ? (
          <p className="text-sm text-slate-600 dark:text-slate-300/85 mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface ActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

export function ActionButton({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ActionButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 active:scale-[0.985] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-cyan-400 dark:focus-visible:ring-offset-[#070C1F] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizeClass =
    size === 'sm' ? 'px-3.5 py-2 text-xs min-h-[38px]' : 'px-4 py-2.5 text-sm min-h-[42px]';

  const variantClass = {
    primary:
      'bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#6D28D9] text-white hover:brightness-110 shadow-[0_6px_20px_-6px_rgba(79,70,229,0.55)]',
    secondary:
      'bg-white/88 text-[#0B132B] border border-indigo-200/90 hover:bg-[#EEF2FF] hover:border-indigo-300 shadow-[0_2px_10px_-4px_rgba(79,70,229,0.18)] dark:bg-[#131D3B]/90 dark:text-slate-100 dark:border-indigo-400/25 dark:hover:bg-[#1A274E]',
    ghost:
      'bg-transparent text-slate-600 hover:text-[#0B132B] hover:bg-indigo-50/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-indigo-500/15',
    danger:
      'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 dark:bg-rose-950/35 dark:text-rose-300 dark:border-rose-900/60 dark:hover:bg-rose-950/60',
  }[variant];

  return (
    <button
      type={type}
      className={`${base} ${sizeClass} ${variantClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ProgressBarProps {
  value: number;
  tone?: 'blue' | 'violet' | 'emerald' | 'amber' | 'slate';
  label?: string;
}

export function ProgressBar({
  value,
  tone = 'blue',
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const barTone = {
    blue: 'bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400',
    violet: 'bg-gradient-to-r from-indigo-500 to-violet-500',
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-400',
    slate: 'bg-slate-400 dark:bg-slate-500',
  }[tone];

  return (
    <div
      className="h-2 w-full rounded-full bg-indigo-100/80 dark:bg-indigo-950/80 overflow-hidden"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <motion.div
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`h-full rounded-full ${barTone}`}
      />
    </div>
  );
}

interface CircularProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  isBaseline?: boolean;
  caption: string;
}

export function CircularProgressRing({
  value,
  size = 168,
  strokeWidth = 11,
  isBaseline = false,
  caption,
}: CircularProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Career Readiness Index ${clamped} out of 100 (${caption})`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-indigo-100 dark:stroke-indigo-950/90"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={
            isBaseline
              ? 'stroke-violet-600 dark:stroke-violet-400'
              : 'stroke-indigo-600 dark:stroke-cyan-400'
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-mono tabular-nums text-4xl font-semibold tracking-tight text-[#0B132B] dark:text-white leading-none">
          {clamped}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
          / 100
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-tight">
          {caption}
        </span>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-8 px-4 text-center">
      <p className="text-sm font-medium text-[#0B132B] dark:text-slate-100">
        {title}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction ? (
        <div className="mt-4">
          <ActionButton variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </ActionButton>
        </div>
      ) : null}
    </div>
  );
}
