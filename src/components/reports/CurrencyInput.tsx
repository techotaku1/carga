'use client';

import { Controller } from 'react-hook-form';
import type { Control, FieldValues, Path } from 'react-hook-form';

const thousands = new Intl.NumberFormat('es-CO');

const toDigits = (raw: string) => raw.replaceAll(/\D/gu, '');

// Controlled currency input for COP amounts. Shows an empty field for zero (no
// default zero), formats live as `$ 10.000`, and reports a plain number to the form.
export const CurrencyInput = <TValues extends FieldValues>(props: {
  id: string;
  control: Control<TValues>;
  name: Path<TValues>;
  icon: React.ReactNode;
  accessibleLabel?: string; // only for inputs without a visible <label>
}) => (
  <Controller
    control={props.control}
    name={props.name}
    render={({ field }) => {
      const amount = typeof field.value === 'number' ? field.value : 0;

      return (
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400">
            {props.icon}
          </span>
          <input
            aria-label={props.accessibleLabel}
            id={props.id}
            type="text"
            inputMode="numeric"
            placeholder="$ 0"
            value={amount > 0 ? `$ ${thousands.format(amount)}` : ''}
            className="min-h-11 w-full rounded-lg border border-gray-400 bg-white py-2 pr-3 pl-9 text-base tabular-nums focus:border-[#0c2434] focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-[#0c2434]"
            onBlur={field.onBlur}
            onChange={(event) => {
              const digits = toDigits(event.target.value);
              field.onChange(digits === '' ? 0 : Number(digits));
            }}
          />
        </div>
      );
    }}
  />
);
