export type CargoReport = {
  id: string;
  plate: string;
  date: string; // ISO yyyy-mm-dd
  loadNumber: string;
  company: string;
  city: string; // ciudad de destino
  driver: string;
  note: string;
  fullValue: number; // valor completo del flete (total, con ganancia incluida)
  secondValue: number; // valor 2 (ingreso adicional)
  thirdValue: number; // valor 3 (ingreso adicional)
  extraProfit: number; // ganancia extra (ingreso adicional)
  fuelCost: number; // gasolina
  tollCost: number; // peajes
  otherCost: number; // otros costos
  driverPayment: number; // pago al conductor
  paid: boolean; // whether the report has been paid
};

/**
 * Sums the cost components (fuel, tolls, other, driver payment) for a report.
 * @param report - The report to total costs for.
 * @returns The combined cost amount.
 */
const reportCosts = (report: CargoReport) =>
  report.fuelCost + report.tollCost + report.otherCost + report.driverPayment;

/**
 * Total inflows for a report: the three values plus extra income.
 * @param report - The report to compute from.
 * @returns The income amount.
 */
const reportIncome = (report: CargoReport) =>
  report.fullValue + report.secondValue + report.thirdValue + report.extraProfit;

/**
 * Net result for a report: inflows minus outflows (costs).
 * @param report - The report to compute from.
 * @returns The net amount, which may be negative.
 */
export const reportNet = (report: CargoReport) => reportIncome(report) - reportCosts(report);
