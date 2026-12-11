'use client';

import { useTranslations } from 'next-intl';
import type { PeriodBalance } from './cargoReportsBalance';
import { PlateBadge } from './PlateBadge';
import { VALUE_PLATE_CAPTIONS } from './reportPlates';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const earningClass = (amount: number) =>
  amount >= 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-600';

const headerBase =
  'sticky top-0 z-10 border-l border-gray-200 bg-white px-4 py-3 align-bottom shadow-[inset_0_-1px_0_#d1d5db]';
const headerClass = `${headerBase} text-right`;
const firstCol = 'px-4 py-3';
const col = 'border-gray-200 border-l px-4 py-3 text-right';

// Below a 56rem container each period turns into a card; labels come from data-label
// and zero amounts are hidden to keep the card short.
const cardReset = '@max-4xl:border-l-0 @max-4xl:px-0';
const cardHead = `${cardReset} @max-4xl:border-b @max-4xl:border-gray-200 @max-4xl:py-2.5`;
const cardLine = `${cardReset} @max-4xl:flex @max-4xl:basis-full @max-4xl:items-baseline @max-4xl:justify-between @max-4xl:gap-3 @max-4xl:py-1 @max-4xl:text-sm @max-4xl:before:font-normal @max-4xl:before:text-gray-600 @max-4xl:before:content-[attr(data-label)] @max-4xl:data-empty:hidden`;
const cardNet =
  '@max-4xl:mt-2 @max-4xl:flex @max-4xl:basis-full @max-4xl:items-baseline @max-4xl:justify-between @max-4xl:rounded-lg @max-4xl:border-l-0 @max-4xl:bg-[#0c2434] @max-4xl:px-3 @max-4xl:py-2.5 @max-4xl:before:text-sm @max-4xl:before:font-normal @max-4xl:before:text-[#f7f5ef]/80 @max-4xl:before:content-[attr(data-label)]';

const emptyFlag = (amount: number) => (amount === 0 ? '' : undefined);

export const PeriodBalanceTable = (props: {
  entries: PeriodBalance[];
  periodHeader: string;
  formatPeriod: (period: string) => string;
  emptyLabel: string;
}) => {
  const t = useTranslations('ReportsBoard');

  if (props.entries.length === 0) {
    return <p className="text-gray-700">{props.emptyLabel}</p>;
  }

  const fullValueLabel = `${t('column_full_value')} ${VALUE_PLATE_CAPTIONS.fullValue}`;
  const secondValueLabel = `${t('column_second_value')} ${VALUE_PLATE_CAPTIONS.secondValue}`;

  return (
    <div className="@container rounded-xl border border-gray-200 bg-white shadow-sm @max-4xl:border-0 @max-4xl:bg-transparent @max-4xl:shadow-none">
      <section
        aria-label={t('balance_table_label')}
        className="overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2434] lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto"
      >
        <table className="w-full min-w-max border-collapse text-left @max-4xl:block @max-4xl:min-w-0">
          <thead className="@max-4xl:hidden">
            <tr className="text-sm text-gray-700">
              <th className={`${headerBase} border-l-0 text-left`}>{props.periodHeader}</th>
              <th className={headerClass}>{t('balance_count')}</th>
              <th className={headerClass}>
                <span className="flex flex-col items-end gap-1">
                  {t('column_full_value')}
                  <PlateBadge plate={VALUE_PLATE_CAPTIONS.fullValue} size="sm" />
                </span>
              </th>
              <th className={headerClass}>
                <span className="flex flex-col items-end gap-1">
                  {t('column_second_value')}
                  <PlateBadge plate={VALUE_PLATE_CAPTIONS.secondValue} size="sm" />
                </span>
              </th>
              <th className={headerClass}>{t('column_third_value')}</th>
              <th className={headerClass}>{t('field_extra_profit')}</th>
              <th className={headerClass}>{t('field_fuel_cost')}</th>
              <th className={headerClass}>{t('field_toll_cost')}</th>
              <th className={headerClass}>{t('field_other_cost')}</th>
              <th className={headerClass}>{t('field_driver_payment')}</th>
              <th className={`${headerClass} border-l-2 border-l-gray-300`}>{t('column_net')}</th>
            </tr>
          </thead>
          <tbody className="@max-4xl:grid @max-4xl:gap-3 @xl:@max-4xl:grid-cols-2">
            {props.entries.map((entry) => (
              <tr
                className="border-b border-gray-200 text-gray-900 last:border-0 @max-4xl:flex @max-4xl:flex-wrap @max-4xl:items-center @max-4xl:rounded-[0.95rem] @max-4xl:border @max-4xl:bg-white @max-4xl:px-3 @max-4xl:pb-3 @max-4xl:shadow-sm @max-4xl:last:border"
                key={entry.id ?? entry.period}
              >
                <td className={`${firstCol} ${cardHead} @max-4xl:flex-1`}>
                  <span className="block font-bold text-[#0c2434] first-letter:uppercase">
                    {props.formatPeriod(entry.period)}
                  </span>
                  {entry.detail && (
                    <span className="block text-xs text-[#64748b]">{entry.detail}</span>
                  )}
                </td>
                <td
                  className={`${col} tabular-nums ${cardHead} @max-4xl:self-stretch @max-4xl:pt-3 @max-4xl:text-sm @max-4xl:before:mr-1 @max-4xl:before:text-gray-600 @max-4xl:before:content-[attr(data-label)]`}
                  data-label={t('balance_count')}
                >
                  {entry.balance.loadCount}
                </td>
                <td
                  className={`${col} text-gray-900 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalFullValue)}
                  data-label={fullValueLabel}
                >
                  {currencyFormatter.format(entry.balance.totalFullValue)}
                </td>
                <td
                  className={`${col} text-gray-900 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalSecondValue)}
                  data-label={secondValueLabel}
                >
                  {currencyFormatter.format(entry.balance.totalSecondValue)}
                </td>
                <td
                  className={`${col} text-gray-900 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalThirdValue)}
                  data-label={t('column_third_value')}
                >
                  {currencyFormatter.format(entry.balance.totalThirdValue)}
                </td>
                <td
                  className={`${col} tabular-nums ${earningClass(entry.balance.totalExtraProfit)} ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalExtraProfit)}
                  data-label={t('field_extra_profit')}
                >
                  {currencyFormatter.format(entry.balance.totalExtraProfit)}
                </td>
                <td
                  className={`${col} text-amber-700 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalFuelCost)}
                  data-label={t('field_fuel_cost')}
                >
                  {currencyFormatter.format(entry.balance.totalFuelCost)}
                </td>
                <td
                  className={`${col} text-amber-700 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalTollCost)}
                  data-label={t('field_toll_cost')}
                >
                  {currencyFormatter.format(entry.balance.totalTollCost)}
                </td>
                <td
                  className={`${col} text-amber-700 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalOtherCost)}
                  data-label={t('field_other_cost')}
                >
                  {currencyFormatter.format(entry.balance.totalOtherCost)}
                </td>
                <td
                  className={`${col} text-amber-700 tabular-nums ${cardLine}`}
                  data-empty={emptyFlag(entry.balance.totalDriverPayment)}
                  data-label={t('field_driver_payment')}
                >
                  {currencyFormatter.format(entry.balance.totalDriverPayment)}
                </td>
                <td
                  className={`${col} border-l-2 border-gray-300 tabular-nums ${earningClass(entry.balance.totalNet)} ${cardNet} ${entry.balance.totalNet >= 0 ? '@max-4xl:text-[#f5c518]' : '@max-4xl:text-rose-300'}`}
                  data-label={t('column_net')}
                >
                  {currencyFormatter.format(entry.balance.totalNet)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
