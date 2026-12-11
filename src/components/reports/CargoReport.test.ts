import { describe, expect, it } from 'vitest';
import type { CargoReport } from './CargoReport';
import { reportNet } from './CargoReport';

const report: CargoReport = {
  id: '1',
  plate: 'NQL417',
  date: '2026-12-11',
  loadNumber: 'L-001',
  company: 'Acme',
  city: 'Cali',
  driver: 'Carlos',
  note: '',
  fullValue: 1_000_000,
  secondValue: 200_000,
  thirdValue: 30_000,
  extraProfit: 50_000,
  fuelCost: 100_000,
  tollCost: 40_000,
  otherCost: 10_000,
  driverPayment: 80_000,
  paid: false,
};

describe('reportNet', () => {
  it('adds every value and the extra profit, then subtracts the costs', () => {
    expect(reportNet(report)).toBe(1_050_000);
  });
});
