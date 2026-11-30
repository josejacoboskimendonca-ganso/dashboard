import { periods, type DashboardData, type PeriodKey } from './data';

const field = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

export function downloadReport(data: DashboardData, period: PeriodKey) {
  const rows: (string | number)[][] = [
    ['Nexo — relatório demonstrativo'],
    ['Período', periods[period].range],
    ['Todos os dados são fictícios. Valores monetários em BRL.'],
    [], ['Indicador', 'Valor'],
    ['Total de clientes', data.totals.clients],
    ['Total de funcionários', data.totals.employees],
    ['Total de vendas', data.totals.sales],
    ['Receita total', data.totals.revenue],
    ['Despesas totais', data.totals.expenses],
    ['Lucro líquido', data.totals.profit],
    [], ['Mês', 'Vendas', 'Receitas', 'Despesas', 'Lucro'],
    ...data.monthData.map((m) => [m.fullMonth, m.sales, m.revenue, m.expenses, m.revenue - m.expenses]),
    [], ['Movimentações (amostra)', 'Nome', 'Categoria', 'Tipo', 'Data', 'Valor', 'Situação'],
    ...data.transactions.map((t) => [t.id, t.name, t.category, t.type === 'income' ? 'Entrada' : 'Saída', t.date, t.value, t.status]),
  ];
  const csv = '\uFEFF' + rows.map((r) => r.map(field).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nexo-relatorio-${period}-2026.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
