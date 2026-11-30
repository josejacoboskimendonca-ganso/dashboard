import { describe, expect, it } from 'vitest';
import { getDashboardData, periods } from './data';
import type { PeriodKey } from './data';

const periodKeys: PeriodKey[] = ['semester1', 'semester2', 'year'];
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const isValidISODate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
};

describe('getDashboardData', () => {
  it.each(periodKeys)('mantém as somas e composições coerentes no período %s', (period) => {
    const data = getDashboardData(period);
    const { totals, monthData } = data;

    expect(monthData).toHaveLength(period === 'year' ? 12 : 6);
    expect(totals.revenue).toBe(sum(monthData.map((month) => month.revenue)));
    expect(totals.expenses).toBe(sum(monthData.map((month) => month.expenses)));
    expect(totals.sales).toBe(sum(monthData.map((month) => month.sales)));
    expect(totals.profit).toBe(totals.revenue - totals.expenses);
    expect(totals.growth).toBeCloseTo(((totals.revenue - totals.previousRevenue) / totals.previousRevenue) * 100);
    expect(totals.margin).toBeCloseTo((totals.profit / totals.revenue) * 100);

    monthData.forEach((month) => {
      expect(month.productRevenue + month.serviceRevenue).toBe(month.revenue);
      expect(month.fixedExpenses + month.variableExpenses).toBe(month.expenses);
    });
    expect(sum(data.expenseCategories.map((category) => category.value))).toBe(totals.expenses);
    expect(sum(data.clientCategories.map((category) => category.value))).toBe(totals.clients);
    expect(sum(data.sellers.map((seller) => seller.value))).toBe(totals.sales);
    expect(data.expenseCategories.length).toBeGreaterThanOrEqual(4);
    expect(data.clientCategories.length).toBeGreaterThanOrEqual(4);
    expect(data.sellers.length).toBeGreaterThanOrEqual(4);
  });

  it.each(periodKeys)('retorna movimentações e atividades com datas válidas de %s', (period) => {
    const data = getDashboardData(period);
    const selected = periods[period];

    expect(data.transactions.length).toBeGreaterThanOrEqual(10);
    expect(data.activities).toHaveLength(period === 'year' ? 24 : 12);
    expect(new Set(data.activities.map((activity) => activity.id)).size).toBe(data.activities.length);
    data.transactions.forEach((transaction) => {
      expect(isValidISODate(transaction.date)).toBe(true);
      expect(transaction.date >= selected.start).toBe(true);
      expect(transaction.date <= selected.end).toBe(true);
      expect(transaction.value).toBeGreaterThan(0);
    });
    expect(data.transactions.map((transaction) => transaction.date)).toEqual(
      [...data.transactions.map((transaction) => transaction.date)].sort().reverse(),
    );
  });

  it('cobre o primeiro semestre e as datas dos períodos de 2026', () => {
    expect(periods.semester1).toMatchObject({ start: '2026-01-01', end: '2026-06-30' });
    expect(periods.semester2).toMatchObject({ start: '2026-07-01', end: '2026-12-31' });
    expect(periods.year).toMatchObject({ start: '2026-01-01', end: '2026-12-31' });
    expect(getDashboardData('semester1').totals.revenue).toBe(486_500);
    expect(getDashboardData('semester1').totals.sales).toBe(1_248);
    expect(getDashboardData('semester1').totals.clients).toBe(2_480);
    expect(getDashboardData('semester1').totals.employees).toBe(42);
  });
});
