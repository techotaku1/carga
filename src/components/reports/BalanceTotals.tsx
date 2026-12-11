'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import type { CargoReportsBalance } from './cargoReportsBalance';
import { loadOtherCostLabel } from './otherCostLabelStorage';
import { PlateBadge } from './PlateBadge';
import { VALUE_PLATE_CAPTIONS } from './reportPlates';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

type LedgerLine = { id: string; label: string; amount: number; plate?: string };

const LedgerGroup = (props: {
  title: string;
  total: number;
  lines: LedgerLine[];
  tone: 'income' | 'costs';
}) => {
  const toneClass =
    props.tone === 'income'
      ? 'border-emerald-700 text-emerald-800'
      : 'border-amber-600 text-amber-800';

  return (
    <section
      aria-label={props.title}
      className="rounded-[0.95rem] border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className={`flex items-baseline justify-between gap-3 border-b-2 pb-2 ${toneClass}`}>
        <h2 className="text-sm font-semibold">{props.title}</h2>
        <p className="text-xl font-bold tabular-nums">{currencyFormatter.format(props.total)}</p>
      </div>
      <dl>
        {props.lines.map((line) => (
          <div
            className="flex items-center justify-between gap-3 border-b border-dashed border-gray-200 py-2 last:border-0"
            key={line.id}
          >
            <dt className="flex min-w-0 items-center gap-2 text-sm text-gray-700">
              <span className="truncate">{line.label}</span>
              {line.plate && <PlateBadge plate={line.plate} size="sm" />}
            </dt>
            <dd
              className={`text-sm font-semibold tabular-nums ${line.amount === 0 ? 'text-gray-500' : 'text-gray-900'}`}
            >
              {currencyFormatter.format(line.amount)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export const BalanceTotals = (props: { balance: CargoReportsBalance }) => {
  const t = useTranslations('ReportsBoard');
  const [otherLabel, setOtherLabel] = useState('');

  useEffect(() => {
    setOtherLabel(loadOtherCostLabel());
  }, []);

  const net = props.balance.totalNet;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.85fr)]">
      <section
        aria-label={t('balance_net')}
        className="flex flex-col justify-between gap-4 rounded-[0.95rem] bg-[#0c2434] p-4 text-[#f7f5ef] shadow-sm sm:col-span-2 lg:order-last lg:col-span-1"
      >
        <div>
          <h2 className="text-sm text-[#f7f5ef]/80">{t('balance_net')}</h2>
          <p
            className={`text-3xl font-bold tabular-nums ${net >= 0 ? 'text-[#f5c518]' : 'text-rose-300'}`}
          >
            {currencyFormatter.format(net)}
          </p>
        </div>
        <p className="flex items-baseline justify-between gap-3 border-t border-white/15 pt-3 text-sm text-[#f7f5ef]/80">
          {t('balance_count')}
          <span className="text-lg font-semibold text-[#f7f5ef] tabular-nums">
            {props.balance.loadCount}
          </span>
        </p>
      </section>

      <LedgerGroup
        lines={[
          {
            id: 'fullValue',
            label: t('column_full_value'),
            amount: props.balance.totalFullValue,
            plate: VALUE_PLATE_CAPTIONS.fullValue,
          },
          {
            id: 'secondValue',
            label: t('column_second_value'),
            amount: props.balance.totalSecondValue,
            plate: VALUE_PLATE_CAPTIONS.secondValue,
          },
          {
            id: 'thirdValue',
            label: t('column_third_value'),
            amount: props.balance.totalThirdValue,
          },
          {
            id: 'extraProfit',
            label: t('field_extra_profit'),
            amount: props.balance.totalExtraProfit,
          },
        ]}
        title={t('balance_income')}
        tone="income"
        total={props.balance.totalIncome}
      />

      <LedgerGroup
        lines={[
          { id: 'fuelCost', label: t('field_fuel_cost'), amount: props.balance.totalFuelCost },
          { id: 'tollCost', label: t('field_toll_cost'), amount: props.balance.totalTollCost },
          {
            id: 'otherCost',
            label: otherLabel || t('field_other_cost'),
            amount: props.balance.totalOtherCost,
          },
          {
            id: 'driverPayment',
            label: t('field_driver_payment'),
            amount: props.balance.totalDriverPayment,
          },
        ]}
        title={t('balance_expenses')}
        tone="costs"
        total={props.balance.totalCosts}
      />
    </div>
  );
};
