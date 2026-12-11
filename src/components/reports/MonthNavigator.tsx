'use client';

import { useLocale, useTranslations } from 'next-intl';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export const MonthNavigator = (props: {
  month: string;
  loadCount: number;
  monthNet: number;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onLatest: () => void;
}) => {
  const t = useTranslations('ReportsBoard');
  const locale = useLocale();
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${props.month}-01T00:00:00`));

  const navButtonClass =
    'flex h-full min-h-11 w-11 items-center sm:w-16 justify-center rounded-lg border border-white/15 text-[#f7f5ef] transition-colors hover:border-[#f5c518] hover:text-[#f5c518] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:text-[#f7f5ef]';

  return (
    <section className="grid gap-4 rounded-xl bg-[#14161b] px-3 py-3 text-[#f7f5ef] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5 sm:py-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-stretch gap-2 sm:grid-cols-[auto_minmax(18rem,1fr)_auto]">
        <button
          aria-label={t('month_previous')}
          className={navButtonClass}
          disabled={!props.hasPrevious}
          onClick={props.onPrevious}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="M15 18 9 12l6-6" />
          </svg>
        </button>
        <div className="flex min-w-0 flex-col justify-center rounded-lg border border-white/15 px-2 py-2 text-center sm:px-4">
          <p className="text-xs font-medium text-[#f5c518] sm:text-sm">{t('month_eyebrow')}</p>
          <p className="text-lg leading-tight font-semibold text-balance first-letter:uppercase sm:text-2xl">
            {monthLabel}
          </p>
        </div>
        <div className="flex items-stretch gap-2">
          <button
            aria-label={t('month_next')}
            className={navButtonClass}
            disabled={!props.hasNext}
            onClick={props.onNext}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          <button
            className="rounded-lg border border-white/15 px-2 py-2 text-xs font-medium transition-colors hover:border-[#f5c518] hover:text-[#f5c518] disabled:cursor-not-allowed disabled:opacity-30 sm:px-3 sm:text-sm"
            disabled={!props.hasNext}
            onClick={props.onLatest}
            type="button"
          >
            {t('month_latest')}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-around gap-8 border-t border-white/10 pt-3 sm:justify-start sm:border-0 sm:pt-0">
        <div>
          <p className="text-xs text-[#f7f5ef]/60">{t('month_loads')}</p>
          <p className="text-xl font-bold">{props.loadCount}</p>
        </div>
        <div>
          <p className="text-xs text-[#f7f5ef]/60">{t('month_net')}</p>
          <p className="text-xl font-bold text-[#f5c518] tabular-nums">
            {currencyFormatter.format(props.monthNet)}
          </p>
        </div>
      </div>
    </section>
  );
};
