export const PLATE_OPTIONS = ['NQL417', 'ETL242'] as const;

// Plate shown as a small caption under the "Valor" and "Valor 2" labels; "Valor 3" has none.
export const VALUE_PLATE_CAPTIONS = {
  fullValue: PLATE_OPTIONS[0],
  secondValue: PLATE_OPTIONS[1],
} as const;
