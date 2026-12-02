import React from 'react';
import { motion } from 'motion/react';

export function CareerOSMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="36"
        height="36"
        rx="9"
        className="fill-[#0B132B] dark:fill-blue-600"
      />
      <path
        d="M11 23.5L16.5 18L20 21.5L25.5 13.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 13.5H25.5V17.5"
        stroke="#60A5FA"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="23.5" r="2" fill="#A78BFA" />
    </svg>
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
      className={`rounded-xl bg-white border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:bg-[#111827] dark:border-slate-800 ${className}`}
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
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
      <div className="flex-1 min-w-0">
        {meta ? (
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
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
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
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
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizeClass =
    size === 'sm' ? 'px-3.5 py-2 text-xs min-h-[36px]' : 'px-4 py-2.5 text-sm min-h-[40px]';

  const variantClass = {
    primary:
      'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(37,99,235,0.25)]',
    secondary:
      'bg-white text-[#0B132B] border border-slate-200 hover:bg-slate-50 hover:border-slate-300 dark:bg-slate-800/80 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800',
    ghost:
      'bg-transparent text-slate-600 hover:text-[#0B132B] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800',
    danger:
      'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-900/60 dark:hover:bg-rose-950/60',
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
    blue: 'bg-blue-600 dark:bg-blue-500',
    violet: 'bg-violet-600 dark:bg-violet-500',
    emerald: 'bg-emerald-600 dark:bg-emerald-500',
    amber: 'bg-amber-500 dark:bg-amber-400',
    slate: 'bg-slate-400 dark:bg-slate-500',
  }[tone];

  return (
    <div
      className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${barTone}`}
        style={{ width: `${clamped}%` }}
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
          className="stroke-slate-100 dark:stroke-slate-800"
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
              : 'stroke-blue-600 dark:stroke-blue-500'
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
