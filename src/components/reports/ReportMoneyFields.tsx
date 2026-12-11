'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import type { Control, Path } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import {
  FiDollarSign,
  FiDroplet,
  FiMap,
  FiMoreHorizontal,
  FiPlusCircle,
  FiUserCheck,
} from 'react-icons/fi';
import { CurrencyInput } from './CurrencyInput';
import { loadOtherCostLabel, saveOtherCostLabel } from './otherCostLabelStorage';
import { PlateBadge } from './PlateBadge';
import type { ReportFormValues } from './reportFormModel';
import { VALUE_PLATE_CAPTIONS } from './reportPlates';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const labelClass =
  'flex min-h-7 flex-col items-start justify-end gap-1 text-sm font-medium text-gray-700';
const legendClass = 'mb-3 text-sm font-semibold';
const fieldGridClass = 'grid grid-cols-1 gap-x-3 gap-y-4 @2xs:grid-cols-2';

const MoneyField = (props: {
  control: Control<ReportFormValues>;
  name: Path<ReportFormValues>;
  label: string;
  icon: React.ReactNode;
  plate?: string;
}) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={props.name} className={labelClass}>
      {props.label}
      {props.plate && <PlateBadge plate={props.plate} size="sm" />}
    </label>
    <CurrencyInput id={props.name} control={props.control} name={props.name} icon={props.icon} />
  </div>
);

export const ReportMoneyFields = (props: { control: Control<ReportFormValues> }) => {
  const t = useTranslations('ReportsBoard');
  const fullValue = useWatch({ control: props.control, name: 'fullValue' });
  const secondValue = useWatch({ control: props.control, name: 'secondValue' });
  const thirdValue = useWatch({ control: props.control, name: 'thirdValue' });
  const extraProfit = useWatch({ control: props.control, name: 'extraProfit' });
  const fuelCost = useWatch({ control: props.control, name: 'fuelCost' });
  const tollCost = useWatch({ control: props.control, name: 'tollCost' });
  const otherCost = useWatch({ control: props.control, name: 'otherCost' });
  const driverPayment = useWatch({ control: props.control, name: 'driverPayment' });
  const net =
    fullValue +
    secondValue +
    thirdValue +
    extraProfit -
    (fuelCost + tollCost + otherCost + driverPayment);
  const [otherLabel, setOtherLabel] = useState('');

  useEffect(() => {
    setOtherLabel(loadOtherCostLabel());
  }, []);

  return (
    <div className="@container flex flex-col gap-5 rounded-[0.95rem] border border-gray-200 bg-[#f7f5ef] p-3 sm:p-4">
      <fieldset>
        <legend className={`${legendClass} text-emerald-800`}>{t('field_group_income')}</legend>
        <div className={fieldGridClass}>
          <MoneyField
            control={props.control}
            icon={<FiDollarSign aria-hidden="true" />}
            label={t('field_full_value')}
            name="fullValue"
            plate={VALUE_PLATE_CAPTIONS.fullValue}
          />
          <MoneyField
            control={props.control}
            icon={<FiDollarSign aria-hidden="true" />}
            label={t('field_second_value')}
            name="secondValue"
            plate={VALUE_PLATE_CAPTIONS.secondValue}
          />
          <MoneyField
            control={props.control}
            icon={<FiDollarSign aria-hidden="true" />}
            label={t('field_third_value')}
            name="thirdValue"
          />
          <MoneyField
            control={props.control}
            icon={<FiPlusCircle aria-hidden="true" />}
            label={t('field_extra_profit')}
            name="extraProfit"
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className={`${legendClass} text-amber-800`}>{t('field_group_costs')}</legend>
        <div className={fieldGridClass}>
          <MoneyField
            control={props.control}
            icon={<FiDroplet aria-hidden="true" />}
            label={t('field_fuel_cost')}
            name="fuelCost"
          />
          <MoneyField
            control={props.control}
            icon={<FiMap aria-hidden="true" />}
            label={t('field_toll_cost')}
            name="tollCost"
          />
          <MoneyField
            control={props.control}
            icon={<FiUserCheck aria-hidden="true" />}
            label={t('field_driver_payment')}
            name="driverPayment"
          />

          <div className="flex flex-col gap-1.5">
            <div className="flex min-h-7 items-center gap-2">
              <input
                aria-label={t('other_cost_label_edit')}
                className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-gray-700 hover:border-gray-300 focus:border-[#0c2434] focus:bg-white focus-visible:outline-2 focus-visible:outline-[#0c2434]"
                onChange={(event) => {
                  setOtherLabel(event.target.value);
                  saveOtherCostLabel(event.target.value);
                }}
                placeholder={t('field_other_cost')}
                type="text"
                value={otherLabel}
              />
              <span className="text-xs text-gray-600">{t('other_cost_label_hint')}</span>
            </div>
            <CurrencyInput
              accessibleLabel={otherLabel || t('field_other_cost')}
              id="otherCost"
              control={props.control}
              name="otherCost"
              icon={<FiMoreHorizontal aria-hidden="true" />}
            />
          </div>
        </div>
      </fieldset>

      <div className="flex items-center justify-between rounded-lg bg-[#0c2434] px-4 py-3 text-[#f7f5ef]">
        <p className="text-sm text-[#f7f5ef]/80">{t('column_net')}</p>
        <p
          className={`text-xl font-bold tabular-nums ${net >= 0 ? 'text-[#f5c518]' : 'text-rose-400'}`}
        >
          {currencyFormatter.format(net)}
        </p>
      </div>
    </div>
  );
};
