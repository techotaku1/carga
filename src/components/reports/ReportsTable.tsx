'use client';

import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import {
  FiCalendar,
  FiCheckSquare,
  FiClipboard,
  FiEdit2,
  FiFileText,
  FiMapPin,
  FiMoreHorizontal,
  FiSettings,
  FiTruck,
  FiTrash2,
  FiUser,
} from 'react-icons/fi';
import {
  PiCoins,
  PiGasPump,
  PiHandCoins,
  PiHandWithdraw,
  PiMoneyWavy,
  PiRoadHorizon,
} from 'react-icons/pi';
import type { CargoReport } from './CargoReport';
import { reportNet } from './CargoReport';
import { DeleteReportDialog } from './DeleteReportDialog';
import { loadOtherCostLabel } from './otherCostLabelStorage';
import { PlateBadge } from './PlateBadge';
import { ReportDrawer } from './ReportDrawer';
import { VALUE_PLATE_CAPTIONS } from './reportPlates';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

type ReportsTableText = {
  columnPaid: string;
  columnDate: string;
  columnPlate: string;
  columnLoadNumber: string;
  columnCompany: string;
  columnCity: string;
  columnDriver: string;
  columnNote: string;
  columnFullValue: string;
  columnSecondValue: string;
  columnThirdValue: string;
  fieldExtraProfit: string;
  fieldFuelCost: string;
  fieldTollCost: string;
  fieldDriverPayment: string;
  columnNet: string;
  columnActions: string;
  viewNote: string;
  editReport: string;
  deleteReport: string;
  paidUpdateError: string;
};

type ReportsTableMeta = {
  text: ReportsTableText;
  otherCostHeader: string;
  pendingPaidIds: Set<string>;
  onDeleteRequest: (report: CargoReport) => void;
  onEdit: (report: CargoReport) => void;
  onPaidChange: (report: CargoReport, paid: boolean) => Promise<void>;
  onViewNote: (report: CargoReport) => void;
  paidStatusLabel: (report: CargoReport) => string;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isReportsTableText = (value: unknown): value is ReportsTableText => {
  if (!isRecord(value)) {
    return false;
  }

  const {
    columnActions,
    columnCity,
    columnCompany,
    columnDate,
    columnDriver,
    columnFullValue,
    columnLoadNumber,
    columnNet,
    columnNote,
    columnPaid,
    columnPlate,
    columnSecondValue,
    columnThirdValue,
    deleteReport,
    editReport,
    fieldDriverPayment,
    fieldExtraProfit,
    fieldFuelCost,
    fieldTollCost,
    paidUpdateError,
    viewNote,
  } = value;

  return [
    columnActions,
    columnCity,
    columnCompany,
    columnDate,
    columnDriver,
    columnFullValue,
    columnLoadNumber,
    columnNet,
    columnNote,
    columnPaid,
    columnPlate,
    columnSecondValue,
    columnThirdValue,
    deleteReport,
    editReport,
    fieldDriverPayment,
    fieldExtraProfit,
    fieldFuelCost,
    fieldTollCost,
    paidUpdateError,
    viewNote,
  ].every((item) => typeof item === 'string');
};

const isReportsTableMeta = (value: unknown): value is ReportsTableMeta => {
  if (!isRecord(value)) {
    return false;
  }

  const {
    onDeleteRequest,
    onEdit,
    onPaidChange,
    onViewNote,
    otherCostHeader,
    paidStatusLabel,
    pendingPaidIds,
    text,
  } = value;

  if (typeof onDeleteRequest !== 'function') {
    return false;
  }

  if (typeof onEdit !== 'function') {
    return false;
  }

  if (typeof onPaidChange !== 'function') {
    return false;
  }

  if (typeof onViewNote !== 'function') {
    return false;
  }

  if (typeof otherCostHeader !== 'string') {
    return false;
  }

  if (typeof paidStatusLabel !== 'function') {
    return false;
  }

  if (!(pendingPaidIds instanceof Set)) {
    return false;
  }

  return [...pendingPaidIds].every((id) => typeof id === 'string') && isReportsTableText(text);
};

const reportsTableMeta = (value: unknown): ReportsTableMeta | undefined => {
  if (!isRecord(value) || !('reportsTable' in value)) {
    return undefined;
  }

  const { reportsTable } = value;

  return isReportsTableMeta(reportsTable) ? reportsTable : undefined;
};

const headerClass =
  'sticky top-0 z-10 whitespace-nowrap border-l border-slate-200 bg-[#f7f5ef] px-1.5 py-2 text-center text-[11px] font-semibold text-[#0c2434] shadow-[inset_0_-2px_0_#0c2434]';
const cellClass =
  'whitespace-nowrap border-l border-slate-200 px-1.5 py-2 text-center align-middle text-[13px]';
const numberCellClass = `${cellClass} tabular-nums`;
const costCellClass = `${numberCellClass} text-amber-700`;

// Below a 56rem container the table turns into one card per report. Cells keep their DOM
// order; labels come from each cell's data-label, and empty values are hidden.
const cardCellReset =
  '@max-4xl:border-l-0 @max-4xl:px-0 @max-4xl:text-left @max-4xl:whitespace-normal';
const cardHeadCell = `${cardCellReset} @max-4xl:flex @max-4xl:items-center @max-4xl:self-stretch @max-4xl:border-b @max-4xl:border-slate-200 @max-4xl:py-2.5`;
const cardTextCell = `${cardCellReset} @max-4xl:basis-1/2 @max-4xl:pt-2 @max-4xl:pr-2 @max-4xl:text-sm @max-4xl:before:block @max-4xl:before:text-xs @max-4xl:before:text-[#64748b] @max-4xl:before:content-[attr(data-label)] @max-4xl:data-empty:hidden`;
const cardWideTextCell = `${cardTextCell} @max-4xl:basis-full`;
const cardMoneyCell = `${cardCellReset} @max-4xl:flex @max-4xl:basis-full @max-4xl:items-baseline @max-4xl:justify-between @max-4xl:gap-3 @max-4xl:py-1 @max-4xl:text-sm @max-4xl:before:font-normal @max-4xl:before:text-gray-600 @max-4xl:before:content-[attr(data-label)] @max-4xl:data-empty:hidden`;
const cardNetCell =
  '@max-4xl:mt-2 @max-4xl:flex @max-4xl:basis-full @max-4xl:items-baseline @max-4xl:justify-between @max-4xl:rounded-lg @max-4xl:border-l-0 @max-4xl:px-3 @max-4xl:py-2.5 @max-4xl:text-base @max-4xl:before:text-sm @max-4xl:before:text-[#f7f5ef]/70 @max-4xl:before:content-[attr(data-label)]';
const textColumns = new Set(['loadNumber', 'company', 'city', 'driver']);
const moneyColumns = new Set([
  'fullValue',
  'secondValue',
  'thirdValue',
  'extraProfit',
  'fuelCost',
  'tollCost',
  'otherCost',
  'driverPayment',
]);
const costColumns = new Set(['fuelCost', 'tollCost', 'otherCost', 'driverPayment']);
const actionButtonClass =
  'flex h-7 w-7 items-center justify-center gap-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#0c2434] pointer-coarse:min-h-11 pointer-coarse:min-w-11 @max-4xl:h-11 @max-4xl:w-auto @max-4xl:border @max-4xl:px-4 @max-4xl:text-sm @max-4xl:font-medium';

const earningClass = (amount: number) =>
  amount >= 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-600';

const reportIdentifier = (report: CargoReport) => {
  if (report.loadNumber === '') {
    return report.id;
  }

  return report.loadNumber;
};

const Header = (props: { children: string; icon: React.ReactNode; caption?: string }) => (
  <span className="flex flex-col items-center justify-center gap-1 leading-none">
    <span className="text-base leading-none">{props.icon}</span>
    <span>{props.children}</span>
    {props.caption && <PlateBadge plate={props.caption} size="sm" />}
  </span>
);

// Keeps long free-text values from stretching the table. The text stays in the
// DOM for screen readers; it is only clipped visually.
const TruncatedCell = (props: { value: string; width: string }) =>
  props.value ? (
    <span className={`mx-auto block truncate @max-4xl:mx-0 @max-4xl:w-auto ${props.width}`}>
      {props.value}
    </span>
  ) : (
    <span className="text-gray-400">—</span>
  );

const columns: ColumnDef<CargoReport>[] = [
  {
    id: 'paid',
    header: (context) => (
      <Header icon={<FiCheckSquare aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnPaid ?? ''}
      </Header>
    ),
    cell: (context) => {
      const meta = reportsTableMeta(context.table.options.meta);
      const { original: report } = context.row;
      const pending = meta?.pendingPaidIds.has(report.id) ?? false;

      return (
        <label className="inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center gap-2 @max-4xl:justify-start pointer-coarse:min-h-11 pointer-coarse:min-w-11">
          <input
            aria-label={meta?.paidStatusLabel(report)}
            checked={report.paid}
            className="h-4 w-4 cursor-pointer accent-emerald-700 disabled:cursor-wait disabled:opacity-60 pointer-coarse:h-5 pointer-coarse:w-5"
            disabled={pending}
            onChange={(event) => {
              if (meta) {
                void meta.onPaidChange(report, event.target.checked);
              }
            }}
            type="checkbox"
          />
          <span aria-hidden="true" className="hidden text-sm text-gray-700 @max-4xl:inline">
            {meta?.text.columnPaid}
          </span>
        </label>
      );
    },
  },
  {
    accessorKey: 'date',
    header: (context) => (
      <Header icon={<FiCalendar aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnDate ?? ''}
      </Header>
    ),
  },
  {
    accessorKey: 'plate',
    header: (context) => (
      <Header icon={<FiTruck aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnPlate ?? ''}
      </Header>
    ),
    cell: (context) => <PlateBadge plate={context.getValue<string>()} />,
  },
  {
    accessorKey: 'loadNumber',
    header: (context) => (
      <Header icon={<FiClipboard aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnLoadNumber ?? ''}
      </Header>
    ),
  },
  {
    accessorKey: 'company',
    header: (context) => (
      <Header icon={<FiFileText aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnCompany ?? ''}
      </Header>
    ),
    cell: (context) => <TruncatedCell value={context.getValue<string>()} width="w-[10ch]" />,
  },
  {
    accessorKey: 'city',
    header: (context) => (
      <Header icon={<FiMapPin aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnCity ?? ''}
      </Header>
    ),
    cell: (context) => <TruncatedCell value={context.getValue<string>()} width="w-[9ch]" />,
  },
  {
    accessorKey: 'driver',
    header: (context) => (
      <Header icon={<FiUser aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnDriver ?? ''}
      </Header>
    ),
    cell: (context) => <TruncatedCell value={context.getValue<string>()} width="w-[11ch]" />,
  },
  {
    accessorKey: 'note',
    header: (context) => (
      <Header icon={<FiFileText aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnNote ?? ''}
      </Header>
    ),
    cell: (context) => {
      const note = context.getValue<string>();
      const meta = reportsTableMeta(context.table.options.meta);

      return note ? (
        <button
          aria-label={meta?.text.viewNote}
          className="mx-auto block w-[11ch] truncate text-center text-[#0c2434] hover:underline @max-4xl:mx-0 @max-4xl:w-full @max-4xl:text-left"
          onClick={() => {
            meta?.onViewNote(context.row.original);
          }}
          type="button"
        >
          {note}
        </button>
      ) : (
        <span className="text-gray-400">—</span>
      );
    },
  },
  {
    accessorKey: 'fullValue',
    header: (context) => (
      <Header caption={VALUE_PLATE_CAPTIONS.fullValue} icon={<PiMoneyWavy aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnFullValue ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'secondValue',
    header: (context) => (
      <Header caption={VALUE_PLATE_CAPTIONS.secondValue} icon={<PiMoneyWavy aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnSecondValue ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'thirdValue',
    header: (context) => (
      <Header icon={<PiMoneyWavy aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnThirdValue ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'extraProfit',
    header: (context) => (
      <Header icon={<PiHandCoins aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.fieldExtraProfit ?? ''}
      </Header>
    ),
    cell: (context) => (
      <span className={earningClass(context.getValue<number>())}>
        {currencyFormatter.format(context.getValue<number>())}
      </span>
    ),
  },
  {
    accessorKey: 'fuelCost',
    header: (context) => (
      <Header icon={<PiGasPump aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.fieldFuelCost ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'tollCost',
    header: (context) => (
      <Header icon={<PiRoadHorizon aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.fieldTollCost ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'otherCost',
    header: (context) => (
      <Header icon={<FiMoreHorizontal aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.otherCostHeader ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    accessorKey: 'driverPayment',
    header: (context) => (
      <Header icon={<PiHandWithdraw aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.fieldDriverPayment ?? ''}
      </Header>
    ),
    cell: (context) => currencyFormatter.format(context.getValue<number>()),
  },
  {
    id: 'net',
    header: (context) => (
      <Header icon={<PiCoins aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnNet ?? ''}
      </Header>
    ),
    cell: (context) => {
      const net = reportNet(context.row.original);

      return <span className="font-bold text-[#f5c518]">{currencyFormatter.format(net)}</span>;
    },
  },
  {
    id: 'actions',
    header: (context) => (
      <Header icon={<FiSettings aria-hidden="true" />}>
        {reportsTableMeta(context.table.options.meta)?.text.columnActions ?? ''}
      </Header>
    ),
    cell: (context) => {
      const meta = reportsTableMeta(context.table.options.meta);
      const { original: report } = context.row;

      return (
        <div className="flex items-center justify-center gap-1 @max-4xl:justify-end @max-4xl:gap-2">
          <button
            aria-label={meta?.text.editReport}
            className={`${actionButtonClass} text-gray-500 hover:bg-slate-100 hover:text-[#0c2434] @max-4xl:border-slate-300 @max-4xl:text-[#0c2434]`}
            onClick={() => {
              meta?.onEdit(report);
            }}
            type="button"
          >
            <FiEdit2 aria-hidden="true" />
            <span aria-hidden="true" className="hidden @max-4xl:inline">
              {meta?.text.editReport}
            </span>
          </button>
          <button
            aria-label={meta?.text.deleteReport}
            className={`${actionButtonClass} text-red-600 hover:bg-red-50 hover:text-red-800 @max-4xl:border-red-200`}
            onClick={() => {
              meta?.onDeleteRequest(report);
            }}
            type="button"
          >
            <FiTrash2 aria-hidden="true" />
            <span aria-hidden="true" className="hidden @max-4xl:inline">
              {meta?.text.deleteReport}
            </span>
          </button>
        </div>
      );
    },
  },
];

const cellClassFor = (columnId: string) => {
  if (columnId === 'paid') {
    return `whitespace-nowrap px-1.5 py-1 text-center align-middle ${cardHeadCell} @max-4xl:-order-1`;
  }

  if (columnId === 'date') {
    return `${cellClass} border-l-2 border-[#0c2434] text-gray-600 ${cardHeadCell} @max-4xl:-order-2 @max-4xl:flex-1 @max-4xl:px-3 @max-4xl:text-sm`;
  }

  if (columnId === 'plate') {
    return `${cellClass} ${cardHeadCell} @max-4xl:-order-3`;
  }

  if (columnId === 'net') {
    return `${numberCellClass} border-l-2 border-[#0c2434] bg-[#14161b] ${cardNetCell}`;
  }

  if (columnId === 'actions') {
    return `${cellClass} ${cardCellReset} @max-4xl:basis-full @max-4xl:pt-3`;
  }

  if (columnId === 'note') {
    return `${cellClass} ${cardWideTextCell}`;
  }

  if (textColumns.has(columnId)) {
    return `${cellClass} ${cardTextCell}`;
  }

  if (costColumns.has(columnId)) {
    return `${costCellClass} ${cardMoneyCell}`;
  }

  if (moneyColumns.has(columnId)) {
    return `${numberCellClass} ${cardMoneyCell}`;
  }

  return cellClass;
};

const isEmptyValue = (value: unknown) => value === '' || value === 0;

export const ReportsTable = (props: {
  reports: CargoReport[];
  onDelete: (id: string) => void;
  onEdit: (report: CargoReport) => void;
  onPaidChange: (report: CargoReport, paid: boolean) => Promise<void>;
}) => {
  const t = useTranslations('ReportsBoard');
  const [viewingNote, setViewingNote] = useState<CargoReport | null>(null);
  const [reportToDelete, setReportToDelete] = useState<CargoReport | null>(null);
  const [otherLabel, setOtherLabel] = useState('');
  const [pendingPaidIds, setPendingPaidIds] = useState<Set<string>>(() => new Set());
  const [paidUpdateError, setPaidUpdateError] = useState(false);

  useEffect(() => {
    setOtherLabel(loadOtherCostLabel());
  }, []);

  const updatePaidStatus = async (report: CargoReport, paid: boolean) => {
    setPaidUpdateError(false);
    setPendingPaidIds((current) => new Set(current).add(report.id));

    try {
      await props.onPaidChange(report, paid);
    } catch {
      setPaidUpdateError(true);
    } finally {
      setPendingPaidIds((current) => {
        const next = new Set(current);
        next.delete(report.id);
        return next;
      });
    }
  };

  const otherCostHeader = otherLabel || t('field_other_cost');
  const cardLabels: Record<string, string> = {
    loadNumber: t('column_load_number'),
    company: t('column_company'),
    city: t('column_city'),
    driver: t('column_driver'),
    note: t('column_note'),
    fullValue: `${t('column_full_value')} ${VALUE_PLATE_CAPTIONS.fullValue}`,
    secondValue: `${t('column_second_value')} ${VALUE_PLATE_CAPTIONS.secondValue}`,
    thirdValue: t('column_third_value'),
    extraProfit: t('field_extra_profit'),
    fuelCost: t('field_fuel_cost'),
    tollCost: t('field_toll_cost'),
    otherCost: otherCostHeader,
    driverPayment: t('field_driver_payment'),
    net: t('column_net'),
  };

  const table = useReactTable({
    columns,
    data: props.reports,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (report) => report.id,
    meta: {
      reportsTable: {
        otherCostHeader,
        onDeleteRequest: setReportToDelete,
        onEdit: props.onEdit,
        onPaidChange: updatePaidStatus,
        onViewNote: setViewingNote,
        paidStatusLabel: (report: CargoReport) =>
          report.paid
            ? t('paid_status_unmark', {
                loadNumber: reportIdentifier(report),
              })
            : t('paid_status_mark', {
                loadNumber: reportIdentifier(report),
              }),
        pendingPaidIds,
        text: {
          columnActions: t('column_actions'),
          columnCity: t('column_city'),
          columnCompany: t('column_company'),
          columnDate: t('column_date'),
          columnDriver: t('column_driver'),
          columnFullValue: t('column_full_value'),
          columnLoadNumber: t('column_load_number'),
          columnNet: t('column_net'),
          columnNote: t('column_note'),
          columnPaid: t('column_paid'),
          columnPlate: t('column_plate'),
          columnSecondValue: t('column_second_value'),
          columnThirdValue: t('column_third_value'),
          deleteReport: t('delete_report'),
          editReport: t('edit_report'),
          fieldDriverPayment: t('field_driver_payment'),
          fieldExtraProfit: t('field_extra_profit'),
          fieldFuelCost: t('field_fuel_cost'),
          fieldTollCost: t('field_toll_cost'),
          paidUpdateError: t('paid_update_error'),
          viewNote: t('view_note'),
        },
      },
    },
  });

  if (props.reports.length === 0) {
    return <p className="text-gray-700">{t('empty_state')}</p>;
  }

  return (
    <div>
      {paidUpdateError && (
        <p className="mb-3 text-sm text-red-700" role="alert">
          {t('paid_update_error')}
        </p>
      )}
      <section
        aria-label={t('reports_table_label')}
        className="@container overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2434] lg:max-h-[calc(100dvh-12rem)] lg:overflow-y-auto"
      >
        <table className="w-full border-collapse text-center @max-4xl:block">
          <thead className="@max-4xl:hidden">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    className={`${headerClass}${header.column.id === 'paid' ? ' border-l-0' : ''}${header.column.id === 'date' || header.column.id === 'net' ? ' border-l-2 border-[#0c2434]' : ''}`}
                    key={header.id}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="@max-4xl:grid @max-4xl:gap-3 @xl:@max-4xl:grid-cols-2">
            {table.getRowModel().rows.map((row) => {
              const pending = pendingPaidIds.has(row.id);

              return (
                <tr
                  aria-busy={pending}
                  className={`border-b border-slate-200 text-gray-900 transition-colors hover:bg-amber-50/60 @max-4xl:flex @max-4xl:flex-wrap @max-4xl:items-center @max-4xl:rounded-[0.95rem] @max-4xl:border @max-4xl:px-3 @max-4xl:pt-1 @max-4xl:pb-3 ${
                    row.original.paid ? 'bg-emerald-100 @max-4xl:border-emerald-300' : 'bg-white'
                  }`}
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      className={cellClassFor(cell.column.id)}
                      data-empty={isEmptyValue(cell.getValue()) ? '' : undefined}
                      data-label={cardLabels[cell.column.id]}
                      key={cell.id}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <ReportDrawer
        onClose={() => {
          setViewingNote(null);
        }}
        open={viewingNote !== null}
        title={t('field_note')}
      >
        <p className="break-words whitespace-pre-wrap text-gray-900">{viewingNote?.note}</p>
      </ReportDrawer>

      <DeleteReportDialog
        onCancel={() => {
          setReportToDelete(null);
        }}
        onConfirm={(id) => {
          setReportToDelete(null);
          props.onDelete(id);
        }}
        report={reportToDelete}
      />
    </div>
  );
};
