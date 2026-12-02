import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { CareerCatalogEntry } from '../../types/domain';

interface CareerCardProps {
  career: CareerCatalogEntry;
  isSaved: boolean;
  isPrimary: boolean;
  onSelect: (careerId: string) => void;
}

export function CareerCard({
  career,
  isSaved,
  isPrimary,
  onSelect,
}: CareerCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(career.id)}
      className={`group w-full text-left rounded-xl bg-white dark:bg-[#111827] border px-5 py-4 transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-blue-400 hover:shadow-sm dark:hover:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
        isPrimary
          ? 'border-blue-600 bg-blue-50/30 dark:border-blue-500 dark:bg-blue-950/25'
          : 'border-slate-200/90 dark:border-slate-800'
      }`}
    >
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#0B132B] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors font-display truncate">
          {career.title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
          {career.domain}
          {isPrimary ? (
            <span className="text-blue-600 dark:text-blue-400 font-medium">
              {' '}
              · Your Goal
            </span>
          ) : isSaved ? (
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {' '}
              · Saved
            </span>
          ) : null}
        </p>
      </div>

      <ChevronRight
        className="w-4 h-4 text-slate-300 group-hover:text-blue-600 dark:text-slate-600 dark:group-hover:text-blue-400 shrink-0 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  );
}
