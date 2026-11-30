import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReactNode } from 'react';
import { currency, number } from '../data';
import type { DashboardData } from '../data';

const palette = {
  teal: '#087b66',
  green: '#68b78c',
  paleGreen: '#b5ddc9',
  ochre: '#e9b568',
  blue: '#83a9cb',
  text: '#8b9490',
  grid: '#edf1ef',
};

const axisTick = { fill: palette.text, fontFamily: 'Inter, sans-serif', fontSize: 12 };
const axisLine = { stroke: '#dfe6e2' };
const formatThousands = (value: number) => `R$ ${number(value / 1_000)} mil`;

type TooltipEntry = {
  name?: string | number;
  value?: string | number;
  color?: string;
};

type TooltipContentProps = {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: ReactNode;
};

function CurrencyTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p>{label}</p>
      {payload.map((entry, index) => (
        <div key={`${entry.name ?? 'item'}-${index}`}>
          <span className="chart-tooltip-marker" style={{ backgroundColor: entry.color ?? palette.teal }} />
          <span>{entry.name}: {currency(Number(entry.value ?? 0))}</span>
        </div>
      ))}
    </div>
  );
}

function CountTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p>{label}</p>
      {payload.map((entry, index) => (
        <div key={`${entry.name ?? 'item'}-${index}`}>
          <span className="chart-tooltip-marker" style={{ backgroundColor: entry.color ?? palette.teal }} />
          <span>{entry.name}: {number(Number(entry.value ?? 0))}</span>
        </div>
      ))}
    </div>
  );
}

function InlineLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="chart-inline-legend">
      {items.map((item) => (
        <span key={item.label}>
          <i className="legend-dot" style={{ backgroundColor: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

function DistributionLegend({ items, formatValue }: {
  items: { name: string; value: number; color: string }[];
  formatValue: (value: number) => string;
}) {
  return (
    <ul className="chart-legend-list">
      {items.map((item) => (
        <li className="chart-legend-item" key={item.name}>
          <span className="chart-legend-label">
            <i className="legend-dot" style={{ backgroundColor: item.color }} />
            {item.name}
          </span>
          <span className="chart-legend-value">{formatValue(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}

export function MonthlyBarChart({ data }: { data: DashboardData }) {
  return (
    <div className="chart-with-legend" role="img" aria-label="Vendas por mês">
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data.monthData} margin={{ top: 26, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={axisLine} interval={0} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={38} tickFormatter={(value: number) => number(value)} />
          <Tooltip content={<CountTooltip />} cursor={{ fill: '#f2f7f4' }} />
          <Bar dataKey="sales" name="Vendas" fill={palette.teal} radius={[5, 5, 0, 0]} maxBarSize={42}>
            <LabelList dataKey="sales" position="top" fill={palette.text} fontSize={10} formatter={(value: unknown) => number(Number(value))} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <InlineLegend items={[{ label: 'Vendas', color: palette.teal }]} />
    </div>
  );
}

export function SalesLineChart({ data }: { data: DashboardData }) {
  return (
    <div className="chart-with-legend" role="img" aria-label="Vendas ao longo dos meses">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data.monthData} margin={{ top: 22, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={axisLine} interval={data.monthData.length > 8 ? 1 : 0} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={38} tickFormatter={(value: number) => number(value)} />
          <Tooltip content={<CountTooltip />} cursor={{ stroke: '#c9d8d1', strokeDasharray: '4 4' }} />
          <Line dataKey="sales" name="Vendas" type="monotone" stroke={palette.teal} strokeWidth={3} dot={{ r: 4, fill: palette.teal, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }}>
            <LabelList dataKey="sales" position="top" fill={palette.text} fontSize={10} formatter={(value: unknown) => number(Number(value))} />
          </Line>
        </LineChart>
      </ResponsiveContainer>
      <InlineLegend items={[{ label: 'Vendas', color: palette.teal }]} />
    </div>
  );
}

export function ExpensePieChart({ data }: { data: DashboardData }) {
  return (
    <div className="distribution-chart" role="img" aria-label="Despesas por categoria">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Tooltip content={<CurrencyTooltip />} />
          <Pie
            data={data.expenseCategories}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius="76%"
            label={({ percent }: { percent?: number }) => `${Math.round((percent ?? 0) * 100)}%`}
            labelLine={false}
            fill={palette.teal}
            stroke="#fff"
            strokeWidth={2}
          >
            {data.expenseCategories.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <DistributionLegend items={data.expenseCategories} formatValue={currency} />
    </div>
  );
}

export function ClientsDoughnutChart({ data }: { data: DashboardData }) {
  return (
    <div className="distribution-chart" role="img" aria-label={`Clientes por categoria, ${number(data.totals.clients)} clientes no total`}>
      <div className="doughnut-chart-wrap" style={{ height: 210, position: 'relative' }}>
        <ResponsiveContainer width="100%" height={210}>
          <PieChart>
            <Tooltip content={<CountTooltip />} />
            <Pie
              data={data.clientCategories}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="79%"
              paddingAngle={2}
              stroke="#fff"
              strokeWidth={2}
            >
              {data.clientCategories.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="chart-doughnut-center" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <strong>{number(data.totals.clients)}</strong>
          <span>clientes</span>
        </div>
      </div>
      <DistributionLegend items={data.clientCategories} formatValue={number} />
    </div>
  );
}

export function RevenueAreaChart({ data }: { data: DashboardData }) {
  return (
    <div className="chart-with-legend" role="img" aria-label="Receita mensal">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data.monthData} margin={{ top: 20, right: 12, left: 2, bottom: 0 }}>
          <defs>
            <linearGradient id="nexoRevenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.teal} stopOpacity={0.28} />
              <stop offset="95%" stopColor={palette.teal} stopOpacity={0.015} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={axisLine} interval={data.monthData.length > 8 ? 1 : 0} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={78} tickFormatter={(value: number) => formatThousands(value)} />
          <Tooltip content={<CurrencyTooltip />} />
          <Area dataKey="revenue" name="Receita" type="monotone" stroke={palette.teal} strokeWidth={2.5} fill="url(#nexoRevenueGradient)" activeDot={{ r: 5, strokeWidth: 0, fill: palette.teal }} />
        </AreaChart>
      </ResponsiveContainer>
      <InlineLegend items={[{ label: 'Receita', color: palette.teal }]} />
    </div>
  );
}

export function SellersBarChart({ data }: { data: DashboardData }) {
  return (
    <div className="chart-with-legend" role="img" aria-label="Vendas por vendedor">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={data.sellers} layout="vertical" margin={{ top: 4, right: 36, left: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke={palette.grid} />
          <XAxis type="number" hide />
          <YAxis dataKey="name" type="category" width={100} tick={axisTick} tickLine={false} axisLine={false} />
          <Tooltip content={<CountTooltip />} cursor={{ fill: '#f2f7f4' }} />
          <Bar dataKey="value" name="Vendas" fill={palette.teal} radius={[0, 5, 5, 0]} maxBarSize={20}>
            {data.sellers.map((seller) => <Cell key={seller.name} fill={seller.color} />)}
            <LabelList dataKey="value" position="right" fill={palette.text} fontSize={11} formatter={(value: unknown) => number(Number(value))} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <InlineLegend items={[{ label: 'Vendas por vendedor', color: palette.teal }]} />
    </div>
  );
}

export function GoalGaugeChart({ data }: { data: DashboardData }) {
  const { revenue, goal } = data.totals;
  const achievement = goal > 0 ? (revenue / goal) * 100 : 0;
  const progress = Math.max(0, Math.min(achievement, 100));

  return (
    <div
      className="gauge-chart"
      role="img"
      aria-label={`Meta atingida em ${achievement.toFixed(1)} por cento: ${currency(revenue)} de ${currency(goal)}`}
      style={{ minHeight: 220, position: 'relative', textAlign: 'center' }}
    >
      <div className="gauge-visual">
        <svg viewBox="0 0 220 126" width="100%" height="176" role="presentation" aria-hidden="true">
          <path d="M 20 112 A 90 90 0 0 1 200 112" fill="none" stroke="#e8eeeb" strokeWidth="16" strokeLinecap="round" pathLength="100" />
          <path d="M 20 112 A 90 90 0 0 1 200 112" fill="none" stroke={palette.teal} strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={`${progress} 100`} />
        </svg>
        <div className="gauge-display"><div className="gauge-value">{achievement.toFixed(1).replace('.', ',')}%</div><div className="gauge-caption">da meta atingida</div></div>
      </div>
      <div className="gauge-summary">
        <span>Atingido <strong>{currency(revenue)}</strong></span>
        <span className="gauge-target">Meta <strong>{currency(goal)}</strong></span>
      </div>
    </div>
  );
}

export function FinanceStackedChart({ data }: { data: DashboardData }) {
  return (
    <div className="chart-with-legend" role="img" aria-label="Composição mensal de receitas e despesas">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={data.monthData} barCategoryGap="34%" margin={{ top: 12, right: 8, left: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={axisLine} interval={data.monthData.length > 8 ? 1 : 0} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} width={78} tickFormatter={(value: number) => formatThousands(value)} />
          <Tooltip content={<CurrencyTooltip />} />
          <Bar dataKey="productRevenue" name="Produtos" stackId="revenue" fill={palette.teal} />
          <Bar dataKey="serviceRevenue" name="Serviços" stackId="revenue" fill={palette.green} radius={[4, 4, 0, 0]} />
          <Bar dataKey="fixedExpenses" name="Despesas fixas" stackId="expenses" fill={palette.ochre} />
          <Bar dataKey="variableExpenses" name="Despesas variáveis" stackId="expenses" fill={palette.blue} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <InlineLegend items={[
        { label: 'Produtos', color: palette.teal },
        { label: 'Serviços', color: palette.green },
        { label: 'Despesas fixas', color: palette.ochre },
        { label: 'Despesas variáveis', color: palette.blue },
      ]} />
    </div>
  );
}
