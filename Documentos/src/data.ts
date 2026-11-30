// Cenário de demonstração fictício, determinístico e sem conexão com dados reais.
export type PeriodKey = 'semester1' | 'semester2' | 'year';

export const periods: Record<PeriodKey, { label: string; range: string; start: string; end: string }> = {
  semester1: {
    label: '1º semestre',
    range: 'Jan – Jun 2026',
    start: '2026-01-01',
    end: '2026-06-30',
  },
  semester2: {
    label: '2º semestre',
    range: 'Jul – Dez 2026',
    start: '2026-07-01',
    end: '2026-12-31',
  },
  year: {
    label: 'Ano completo',
    range: 'Jan – Dez 2026',
    start: '2026-01-01',
    end: '2026-12-31',
  },
};

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const numberFormatter = new Intl.NumberFormat('pt-BR');

export const currency = (value: number): string => brlFormatter.format(value);
export const number = (value: number): string => numberFormatter.format(value);

const monthNames = [
  { month: 'Jan', fullMonth: 'Janeiro' },
  { month: 'Fev', fullMonth: 'Fevereiro' },
  { month: 'Mar', fullMonth: 'Março' },
  { month: 'Abr', fullMonth: 'Abril' },
  { month: 'Mai', fullMonth: 'Maio' },
  { month: 'Jun', fullMonth: 'Junho' },
  { month: 'Jul', fullMonth: 'Julho' },
  { month: 'Ago', fullMonth: 'Agosto' },
  { month: 'Set', fullMonth: 'Setembro' },
  { month: 'Out', fullMonth: 'Outubro' },
  { month: 'Nov', fullMonth: 'Novembro' },
  { month: 'Dez', fullMonth: 'Dezembro' },
] as const;

interface PeriodProfile {
  revenues: number[];
  expenses: number[];
  sales: number[];
  clients: number;
  employees: number;
  goal: number;
  previousRevenue: number;
}

const semesterOne: PeriodProfile = {
  revenues: [58_400, 66_200, 71_800, 84_600, 96_400, 109_100],
  expenses: [38_000, 41_400, 43_800, 49_900, 56_500, 63_200],
  sales: [168, 182, 194, 202, 224, 278],
  clients: 2_480,
  employees: 42,
  goal: 600_000,
  previousRevenue: 452_300,
};

const semesterTwo: PeriodProfile = {
  revenues: [112_500, 118_400, 125_600, 131_200, 139_700, 147_800],
  expenses: [65_000, 68_400, 70_400, 74_800, 79_200, 83_600],
  sales: [275, 289, 304, 322, 348, 365],
  clients: 2_715,
  employees: 46,
  goal: 850_000,
  previousRevenue: 690_000,
};

const profiles: Record<PeriodKey, PeriodProfile> = {
  semester1: semesterOne,
  semester2: semesterTwo,
  year: {
    revenues: [...semesterOne.revenues, ...semesterTwo.revenues],
    expenses: [...semesterOne.expenses, ...semesterTwo.expenses],
    sales: [...semesterOne.sales, ...semesterTwo.sales],
    clients: 4_120,
    employees: 46,
    goal: 1_400_000,
    previousRevenue: 1_142_300,
  },
};

const sellerDefinitions = [
  { name: 'Marina Costa', color: '#087b66' },
  { name: 'Rafael Lima', color: '#68b78c' },
  { name: 'Camila Rocha', color: '#b5ddc9' },
  { name: 'Pedro Alves', color: '#e9b568' },
  { name: 'Lucas Martins', color: '#83a9cb' },
];
const expenseDefinitions = [
  { name: 'Equipe', color: '#087b66' },
  { name: 'Operações', color: '#68b78c' },
  { name: 'Marketing', color: '#b5ddc9' },
  { name: 'Tecnologia', color: '#e9b568' },
  { name: 'Impostos', color: '#83a9cb' },
];
const clientDefinitions = [
  { name: 'Varejo', color: '#087b66' },
  { name: 'Serviços', color: '#68b78c' },
  { name: 'Indústria', color: '#b5ddc9' },
  { name: 'Saúde', color: '#e9b568' },
  { name: 'Educação', color: '#83a9cb' },
];

const splitTotal = <T extends { name: string; color: string }>(
  total: number,
  definitions: readonly T[],
  weights: readonly number[],
) => {
  let remainder = total;
  return definitions.map((definition, index) => {
    const value = index === definitions.length - 1 ? remainder : Math.round(total * weights[index]);
    remainder -= value;
    return { ...definition, value };
  });
};

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

const buildMonthData = (profile: PeriodProfile) =>
  profile.revenues.map((revenue, index) => {
    const monthIndex = profile.revenues.length === 12 ? index : index + (profile === semesterTwo ? 6 : 0);
    const expenses = profile.expenses[index];
    const productRevenue = Math.round(revenue * 0.64);
    const fixedExpenses = Math.round(expenses * 0.58);
    return {
      ...monthNames[monthIndex],
      revenue,
      expenses,
      sales: profile.sales[index],
      productRevenue,
      serviceRevenue: revenue - productRevenue,
      fixedExpenses,
      variableExpenses: expenses - fixedExpenses,
    };
  });

type Transaction = {
  id: string;
  name: string;
  initials: string;
  category: string;
  type: 'income' | 'expense';
  date: string;
  value: number;
  status: 'Concluído' | 'Pendente' | 'Cancelado';
};

const transactionSamples: Transaction[] = [
  { id: 'tx-2026-01-a', name: 'Ateliê Aurora', initials: 'AA', category: 'Projeto de identidade', type: 'income', date: '2026-01-05', value: 4_800, status: 'Concluído' },
  { id: 'tx-2026-01-b', name: 'Aluguel do escritório', initials: 'ES', category: 'Estrutura', type: 'expense', date: '2026-01-08', value: 6_200, status: 'Concluído' },
  { id: 'tx-2026-02-a', name: 'Mercado Raiz', initials: 'MR', category: 'Consultoria mensal', type: 'income', date: '2026-02-03', value: 7_500, status: 'Concluído' },
  { id: 'tx-2026-02-b', name: 'Nuvem Clara Tecnologia', initials: 'NC', category: 'Software', type: 'expense', date: '2026-02-11', value: 1_480, status: 'Pendente' },
  { id: 'tx-2026-03-a', name: 'Clínica Horizonte', initials: 'CH', category: 'Serviços digitais', type: 'income', date: '2026-03-06', value: 9_200, status: 'Concluído' },
  { id: 'tx-2026-03-b', name: 'Estúdio Ponto', initials: 'EP', category: 'Produção audiovisual', type: 'expense', date: '2026-03-14', value: 2_350, status: 'Concluído' },
  { id: 'tx-2026-04-a', name: 'Casa Nativa', initials: 'CN', category: 'Plano anual', type: 'income', date: '2026-04-04', value: 12_600, status: 'Pendente' },
  { id: 'tx-2026-04-b', name: 'Folha de pagamento', initials: 'FP', category: 'Equipe', type: 'expense', date: '2026-04-10', value: 24_800, status: 'Concluído' },
  { id: 'tx-2026-05-a', name: 'Lume Arquitetura', initials: 'LA', category: 'Projeto de marca', type: 'income', date: '2026-05-07', value: 8_900, status: 'Concluído' },
  { id: 'tx-2026-05-b', name: 'Campanha de maio', initials: 'CM', category: 'Marketing', type: 'expense', date: '2026-05-16', value: 3_600, status: 'Cancelado' },
  { id: 'tx-2026-06-a', name: 'Coletivo Ipê', initials: 'CI', category: 'Consultoria', type: 'income', date: '2026-06-02', value: 6_700, status: 'Concluído' },
  { id: 'tx-2026-06-b', name: 'Contabilidade Prado', initials: 'CP', category: 'Serviços profissionais', type: 'expense', date: '2026-06-12', value: 2_100, status: 'Concluído' },
  { id: 'tx-2026-07-a', name: 'Vila Verde Café', initials: 'VV', category: 'Projeto de marca', type: 'income', date: '2026-07-03', value: 7_900, status: 'Concluído' },
  { id: 'tx-2026-07-b', name: 'Espaço de trabalho', initials: 'ET', category: 'Estrutura', type: 'expense', date: '2026-07-08', value: 6_200, status: 'Concluído' },
  { id: 'tx-2026-08-a', name: 'Orla Educação', initials: 'OE', category: 'Serviços digitais', type: 'income', date: '2026-08-05', value: 10_400, status: 'Pendente' },
  { id: 'tx-2026-08-b', name: 'Plataforma de dados', initials: 'PD', category: 'Tecnologia', type: 'expense', date: '2026-08-12', value: 2_750, status: 'Concluído' },
  { id: 'tx-2026-09-a', name: 'Cora Bem-estar', initials: 'CB', category: 'Consultoria mensal', type: 'income', date: '2026-09-04', value: 8_100, status: 'Concluído' },
  { id: 'tx-2026-09-b', name: 'Folha de pagamento', initials: 'FP', category: 'Equipe', type: 'expense', date: '2026-09-10', value: 27_300, status: 'Concluído' },
  { id: 'tx-2026-10-a', name: 'Sabiá Alimentos', initials: 'SA', category: 'Plano anual', type: 'income', date: '2026-10-06', value: 14_200, status: 'Concluído' },
  { id: 'tx-2026-10-b', name: 'Ação de lançamento', initials: 'AL', category: 'Marketing', type: 'expense', date: '2026-10-17', value: 4_450, status: 'Pendente' },
  { id: 'tx-2026-11-a', name: 'Estação Criativa', initials: 'EC', category: 'Projeto de identidade', type: 'income', date: '2026-11-03', value: 11_800, status: 'Concluído' },
  { id: 'tx-2026-11-b', name: 'Serviços de nuvem', initials: 'SN', category: 'Tecnologia', type: 'expense', date: '2026-11-12', value: 1_920, status: 'Concluído' },
  { id: 'tx-2026-12-a', name: 'Rede Horizonte', initials: 'RH', category: 'Consultoria', type: 'income', date: '2026-12-02', value: 16_500, status: 'Concluído' },
  { id: 'tx-2026-12-b', name: 'Bônus de equipe', initials: 'BE', category: 'Equipe', type: 'expense', date: '2026-12-15', value: 18_600, status: 'Pendente' },
];

type ActivityKind = 'sale' | 'client' | 'expense' | 'goal';
type ActivitySample = {
  id: string;
  title: string;
  description: string;
  date: string;
  timeOfDay: string;
  kind: ActivityKind;
};

const activitySamples: ActivitySample[] = [
  { id: 'activity-jan-1', title: 'Nova venda registrada', description: 'Ateliê Aurora · projeto de identidade', date: '2026-01-05', timeOfDay: '09:15', kind: 'sale' },
  { id: 'activity-jan-2', title: 'Cliente adicionado', description: 'Mercado Raiz entrou para a carteira', date: '2026-01-22', timeOfDay: '11:40', kind: 'client' },
  { id: 'activity-feb-1', title: 'Despesa aprovada', description: 'Assinatura anual de ferramentas', date: '2026-02-11', timeOfDay: '10:05', kind: 'expense' },
  { id: 'activity-feb-2', title: 'Meta mensal superada', description: 'Fevereiro encerrou acima do planejado', date: '2026-02-27', timeOfDay: '16:20', kind: 'goal' },
  { id: 'activity-mar-1', title: 'Projeto concluído', description: 'Entrega digital para a Clínica Horizonte', date: '2026-03-06', timeOfDay: '14:10', kind: 'sale' },
  { id: 'activity-mar-2', title: 'Novo cliente recebido', description: 'Indicação para o time comercial', date: '2026-03-19', timeOfDay: '09:35', kind: 'client' },
  { id: 'activity-apr-1', title: 'Pagamento de equipe', description: 'Folha de pagamento de abril', date: '2026-04-10', timeOfDay: '08:50', kind: 'expense' },
  { id: 'activity-apr-2', title: 'Meta trimestral alcançada', description: 'Primeiro trimestre fechado com crescimento', date: '2026-04-28', timeOfDay: '17:05', kind: 'goal' },
  { id: 'activity-may-1', title: 'Venda recorrente', description: 'Lume Arquitetura renovou o projeto', date: '2026-05-07', timeOfDay: '10:25', kind: 'sale' },
  { id: 'activity-may-2', title: 'Campanha pausada', description: 'Investimento de marketing revisado', date: '2026-05-16', timeOfDay: '13:30', kind: 'expense' },
  { id: 'activity-jun-1', title: 'Novo contrato assinado', description: 'Coletivo Ipê iniciou consultoria', date: '2026-06-02', timeOfDay: '09:10', kind: 'sale' },
  { id: 'activity-jun-2', title: 'Meta do semestre atualizada', description: 'Receita acumulada chegou a R$ 486,5 mil', date: '2026-06-30', timeOfDay: '17:45', kind: 'goal' },
  { id: 'activity-jul-1', title: 'Cliente adicionado', description: 'Vila Verde Café iniciou parceria', date: '2026-07-03', timeOfDay: '10:15', kind: 'client' },
  { id: 'activity-jul-2', title: 'Nova venda registrada', description: 'Projeto de marca entregue ao cliente', date: '2026-07-21', timeOfDay: '15:30', kind: 'sale' },
  { id: 'activity-aug-1', title: 'Despesa de tecnologia revisada', description: 'Licenças atualizadas para o time', date: '2026-08-12', timeOfDay: '11:00', kind: 'expense' },
  { id: 'activity-aug-2', title: 'Meta mensal alcançada', description: 'Receita de agosto ficou acima do plano', date: '2026-08-28', timeOfDay: '16:10', kind: 'goal' },
  { id: 'activity-sep-1', title: 'Consultoria renovada', description: 'Cora Bem-estar ampliou o contrato', date: '2026-09-04', timeOfDay: '09:40', kind: 'sale' },
  { id: 'activity-sep-2', title: 'Cliente indicado', description: 'Nova oportunidade recebida pela equipe', date: '2026-09-18', timeOfDay: '14:20', kind: 'client' },
  { id: 'activity-oct-1', title: 'Campanha de lançamento', description: 'Investimento aprovado para outubro', date: '2026-10-17', timeOfDay: '13:05', kind: 'expense' },
  { id: 'activity-oct-2', title: 'Meta trimestral alcançada', description: 'Terceiro trimestre fechado em alta', date: '2026-10-30', timeOfDay: '17:25', kind: 'goal' },
  { id: 'activity-nov-1', title: 'Projeto de identidade vendido', description: 'Estação Criativa inicia novo ciclo', date: '2026-11-03', timeOfDay: '10:50', kind: 'sale' },
  { id: 'activity-nov-2', title: 'Novo cliente adicionado', description: 'Contato recebido pelo canal digital', date: '2026-11-20', timeOfDay: '12:15', kind: 'client' },
  { id: 'activity-dec-1', title: 'Bônus de equipe programado', description: 'Reconhecimento de fim de ano aprovado', date: '2026-12-15', timeOfDay: '09:00', kind: 'expense' },
  { id: 'activity-dec-2', title: 'Resultados anuais consolidados', description: 'Ano encerrado com crescimento consistente', date: '2026-12-31', timeOfDay: '16:45', kind: 'goal' },
];

const formatActivityTime = (date: string, timeOfDay: string) => {
  const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(
    new Date(`${date}T12:00:00`),
  );
  return `${dayAndMonth} · ${timeOfDay}`;
};

export const getDashboardData = (period: PeriodKey) => {
  const profile = profiles[period];
  const selectedPeriod = periods[period];
  const monthData = buildMonthData(profile);
  const revenue = sum(profile.revenues);
  const expenses = sum(profile.expenses);
  const sales = sum(profile.sales);
  const profit = revenue - expenses;
  const inSelectedPeriod = (date: string) => date >= selectedPeriod.start && date <= selectedPeriod.end;

  const transactions = transactionSamples
    .filter((transaction) => inSelectedPeriod(transaction.date))
    .sort((left, right) => right.date.localeCompare(left.date));
  const activities = activitySamples
    .filter((activity) => inSelectedPeriod(activity.date))
    .sort((left, right) => right.date.localeCompare(left.date))
    .map(({ date, timeOfDay, ...activity }) => ({
      ...activity,
      time: formatActivityTime(date, timeOfDay),
    }));

  return {
    monthData,
    totals: {
      clients: profile.clients,
      employees: profile.employees,
      sales,
      revenue,
      expenses,
      profit,
      goal: profile.goal,
      previousRevenue: profile.previousRevenue,
      growth: ((revenue - profile.previousRevenue) / profile.previousRevenue) * 100,
      margin: (profit / revenue) * 100,
    },
    expenseCategories: splitTotal(expenses, expenseDefinitions, [0.33, 0.23, 0.17, 0.15, 0.12]),
    clientCategories: splitTotal(profile.clients, clientDefinitions, [0.34, 0.24, 0.18, 0.14, 0.10]),
    sellers: splitTotal(sales, sellerDefinitions, [0.24, 0.22, 0.20, 0.19, 0.15]),
    transactions,
    activities,
  };
};

export type DashboardData = ReturnType<typeof getDashboardData>;
