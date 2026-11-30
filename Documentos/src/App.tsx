import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Activity, ArrowDownLeft, ArrowDownToLine, ArrowRight, ArrowUpRight, Bell, CalendarDays,
  Check, CheckCheck, ChevronDown, ChevronRight, CircleHelp, CreditCard, FileBarChart2,
  LayoutDashboard, Menu, Search, Settings2, ShieldCheck, ShoppingBag, Target, TrendingUp,
  UserPlus, Users, Wallet, X, type LucideIcon,
} from 'lucide-react';
import { currency, number, getDashboardData, periods, type PeriodKey, type DashboardData } from './data';
import { MonthlyBarChart, SalesLineChart, ExpensePieChart, ClientsDoughnutChart, RevenueAreaChart, SellersBarChart, GoalGaugeChart, FinanceStackedChart } from './components/Charts';
import Movements from './components/Movements';
import { downloadReport } from './export';

type Tab = 'overview' | 'sales' | 'finance';
type DialogType = 'search' | 'report' | 'help' | 'settings' | null;

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, target: 'overview' },
  { id: 'clients', label: 'Clientes', icon: Users, target: 'clientes' },
  { id: 'team', label: 'Equipe', icon: UserPlus, target: 'equipe' },
  { id: 'sales', label: 'Vendas', icon: ShoppingBag, target: 'vendas' },
  { id: 'finance', label: 'Financeiro', icon: Wallet, target: 'financeiro' },
];

function Dialog({ children, title, onClose, wide = false }: { children: ReactNode; title: string; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement;
    ref.current?.querySelector<HTMLElement>('input, button')?.focus();
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const focusable = ref.current?.querySelectorAll<HTMLElement>('input,button,select,a[href]');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => { document.removeEventListener('keydown', handler); previousFocus?.focus(); };
  }, [onClose]);
  return <div className="modal-backdrop" onClick={onClose}><section ref={ref} role="dialog" aria-modal="true" aria-label={title} className={`modal ${wide ? 'wide-modal' : ''}`} onClick={(e) => e.stopPropagation()}><button className="icon-button modal-close" aria-label="Fechar janela" onClick={onClose}><X size={19} /></button>{children}</section></div>;
}

function ChartPanel({ id, title, subtitle, children, badge, className = '', onInfo }: { id?: string; title: string; subtitle: string; children: ReactNode; badge?: string; className?: string; onInfo?: () => void }) {
  return <section id={id} className={`panel chart-panel ${className}`} aria-label={title}>
    <div className="panel-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{badge ? <span className="subtle-badge">{badge}</span> : <button className="chart-info" aria-label={`Sobre ${title}`} title="Sobre este gráfico" onClick={onInfo}><CircleHelp size={15} /></button>}</div>
    {children}
  </section>;
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const low = Math.min(...values) * 0.8;
  const high = Math.max(...values) * 1.02;
  const points = values.map((v, i) => `${i * 72 / (values.length - 1)},${27 - ((v - low) / (high - low)) * 25}`).join(' ');
  return <svg className="sparkline" viewBox="0 0 74 30" aria-hidden="true"><polyline points={points} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function KPIs({ data }: { data: DashboardData }) {
  const { totals, monthData } = data;
  const definitions: { name: string; value: string; icon: LucideIcon; trend: string; values: number[]; tone?: string; note: string }[] = [
    { name: 'Total de clientes', value: number(totals.clients), icon: Users, trend: '+8,2%', values: [], note: 'base de clientes' },
    { name: 'Funcionários', value: number(totals.employees), icon: UserPlus, trend: '+3', values: [], note: 'novos na equipe' },
    { name: 'Total de vendas', value: number(totals.sales), icon: ShoppingBag, trend: '+12,8%', values: monthData.map((m) => m.sales), note: 'vs. período anterior' },
    { name: 'Receita total', value: currency(totals.revenue), icon: Wallet, trend: `${totals.growth >= 0 ? '+' : ''}${totals.growth.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`, values: monthData.map((m) => m.revenue), note: 'vs. período anterior' },
    { name: 'Despesas totais', value: currency(totals.expenses), icon: CreditCard, trend: '+4,6%', values: monthData.map((m) => m.expenses), tone: 'expense', note: 'vs. período anterior' },
    { name: 'Lucro líquido', value: currency(totals.profit), icon: TrendingUp, trend: `${totals.margin.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`, values: monthData.map((m) => m.revenue - m.expenses), tone: 'profit', note: 'margem líquida' },
  ];
  return <div className="kpi-grid" id="indicadores">{definitions.map((k) => <section className={`kpi-card ${k.tone || ''}`} key={k.name} aria-label={`${k.name}: ${k.value}`}><div className="kpi-top"><span>{k.name}</span><k.icon size={16} strokeWidth={1.65} /></div><strong className="kpi-value">{k.value}</strong><div className="kpi-bottom"><div><span className={`kpi-trend ${k.tone === 'expense' ? 'neutral-trend' : ''}`}>{k.tone === 'profit' ? <Activity size={11} /> : <ArrowUpRight size={11} />}{k.trend}</span><small>{k.note}</small></div>{k.values.length > 1 && <Sparkline values={k.values} color={k.tone === 'expense' ? '#c09b5d' : '#339c7e'} />}</div></section>)}</div>;
}

function RecentActivities({ data }: { data: DashboardData }) {
  const [expanded, setExpanded] = useState(false);
  const icons: Record<string, LucideIcon> = { sale: ShoppingBag, client: Users, expense: CreditCard, goal: Target };
  const items = expanded ? data.activities : data.activities.slice(0, 4);
  return <section className="panel activity-panel" id="atividades"><div className="panel-heading"><div><h3>Atividades recentes</h3><p>O que está acontecendo por aqui.</p></div><span className="live-dot" title="Registros demonstrativos" /></div><div className="activity-list">{items.map((a) => { const Icon = icons[a.kind] || Activity; return <div className="activity-item" key={a.id}><span className={`activity-icon ${a.kind}`}><Icon size={16} /></span><div><h4>{a.title}</h4><p>{a.description}</p><time>{a.time}</time></div></div>; })}</div><button className="text-button activity-more" onClick={() => setExpanded(!expanded)}>{expanded ? 'Mostrar menos' : 'Ver todas as atividades'}<ArrowRight size={14} /></button></section>;
}

export default function App() {
  const [period, setPeriod] = useState<PeriodKey>('semester1');
  const [tab, setTab] = useState<Tab>('overview');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [dialog, setDialog] = useState<DialogType>(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [company, setCompany] = useState(() => localStorage.getItem('nexo-company') || 'Acme Comércio');
  const [companyDraft, setCompanyDraft] = useState(company);
  const data = useMemo(() => getDashboardData(period), [period]);
  const closeDialog = useRef(() => setDialog(null)).current;
  const showSales = tab !== 'finance';
  const showFinance = tab !== 'sales';
  const all = tab === 'overview';
  const achievement = Math.min(100, Math.round(data.totals.revenue / data.totals.goal * 100));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setDialog('search'); }
      if (e.key === 'Escape') { setSidebarOpen(false); setPeriodOpen(false); setNotificationOpen(false); setProfileOpen(false); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4000); return () => clearTimeout(timer); }, [toast]);

  const navigate = (id: string, target: string) => {
    setActiveNav(id); setTab('overview'); setSidebarOpen(false); setDialog(null);
    setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };
  const exportCSV = () => { downloadReport(data, period); setToast('Relatório CSV exportado com os dados do período.'); };
  const changeTab = (next: Tab) => { setTab(next); setActiveNav('dashboard'); };
  const globalResults = navItems.filter((item) => item.label.toLowerCase().includes(search.toLowerCase()));
  const movementResults = data.transactions.filter((t) => `${t.name} ${t.category} ${t.id}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))).slice(0, 4);

  return <div className="app-layout">
    {sidebarOpen && <div className="sidebar-scrim" onClick={() => setSidebarOpen(false)} />}
    <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} aria-label="Navegação principal">
      <a href="#overview" className="brand" onClick={(e) => { e.preventDefault(); navigate('dashboard', 'overview'); }} aria-label="Nexo, voltar à dashboard"><img src="/favicon.svg" alt="" /><span>nexo<span className="brand-dot">.</span></span></a>
      <button className="workspace-switch" onClick={() => { setCompanyDraft(company); setDialog('settings'); }}><span className="workspace-mark">{company.substring(0, 1).toUpperCase()}</span><span><strong>{company}</strong><small>Workspace empresarial</small></span><ChevronDown size={14} /></button>
      <div className="nav-group"><span className="nav-label">PRINCIPAL</span><nav>{navItems.map((item) => <button className={`nav-item ${activeNav === item.id ? 'nav-active' : ''}`} key={item.id} onClick={() => navigate(item.id, item.target)} aria-current={activeNav === item.id ? 'page' : undefined}><item.icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{activeNav === item.id && <span className="nav-active-dot" />}</button>)}</nav></div>
      <div className="nav-group analysis-nav"><span className="nav-label">ANÁLISE</span><button className="nav-item" onClick={() => setDialog('report')}><FileBarChart2 size={18} strokeWidth={1.8} /><span>Relatórios</span><span className="nav-small-tag">CSV</span></button><button className={`nav-item ${activeNav === 'goals' ? 'nav-active' : ''}`} onClick={() => navigate('goals', 'metas')}><Target size={18} strokeWidth={1.8} /><span>Metas</span></button></div>
      <div className="sidebar-bottom"><div className="sidebar-insight"><span className="insight-icon"><TrendingUp size={18} /></span><h4>Decisões mais inteligentes.</h4><p>Seus resultados, conectados em uma única visão.</p><button onClick={() => setDialog('report')}>Explorar relatórios <ArrowUpRight size={14} /></button><span className="insight-lines" aria-hidden="true"><i /><i /><i /><i /><i /></span></div><button className="nav-item" onClick={() => { setCompanyDraft(company); setDialog('settings'); }}><Settings2 size={17} /><span>Configurações</span></button><button className="nav-item" onClick={() => setDialog('help')}><CircleHelp size={17} /><span>Central de ajuda</span><ArrowUpRight size={13} /></button><div className="sidebar-version"><span className="small-brand">nexo</span><span>v1.0 · Demonstração</span></div></div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Abrir menu de navegação" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button><span className="breadcrumb-icon"><LayoutDashboard size={17} /></span><span className="breadcrumb">Workspace <ChevronRight size={13} /><strong>Dashboard</strong></span></div><div className="topbar-right"><button className="global-search" aria-label="Buscar no sistema, Control K" onClick={() => { setSearch(''); setDialog('search'); }}><Search size={16} /><span>Buscar...</span><kbd>⌘ K</kbd></button><div className="popover-wrapper"><button className={`icon-button notification-button ${notificationOpen ? 'active-icon' : ''}`} aria-label={`${notificationsRead ? 0 : 3} notificações não lidas`} aria-expanded={notificationOpen} onClick={() => { setNotificationOpen(!notificationOpen); setProfileOpen(false); setPeriodOpen(false); }}><Bell size={19} />{!notificationsRead && <i className="notification-dot" />}</button>{notificationOpen && <><div className="click-away" onClick={() => setNotificationOpen(false)} /><section className="popover notifications-popover"><div className="popover-heading"><strong>Notificações</strong><span>{notificationsRead ? 'Todas lidas' : '3 novas'}</span></div><div className="notification-item"><span className="activity-icon goal"><Target size={16} /></span><div><strong>Você está perto da meta!</strong><p>{achievement}% da meta de receita alcançada no período.</p></div></div><div className="notification-item"><span className="activity-icon expense"><CreditCard size={16} /></span><div><strong>Acompanhe os pagamentos</strong><p>{data.transactions.filter((t) => t.status === 'Pendente').length} movimentações com situação pendente.</p></div></div><div className="notification-item"><span className="activity-icon client"><Users size={16} /></span><div><strong>Base de clientes atualizada</strong><p>{number(data.totals.clients)} clientes registrados na demonstração.</p></div></div><button className="text-button notification-read" onClick={() => setNotificationsRead(true)}><CheckCheck size={16} />Marcar todas como lidas</button><small className="popover-note">Notificações demonstrativas do período.</small></section></>}</div><div className="header-divider" /><div className="popover-wrapper"><button className="profile-button" aria-expanded={profileOpen} onClick={() => { setProfileOpen(!profileOpen); setNotificationOpen(false); setPeriodOpen(false); }}><span className="avatar" role="img" aria-label="Rafael Mendes">RM</span><span><strong>Rafael Mendes</strong><small>Administrador</small></span><ChevronDown size={14} /></button>{profileOpen && <><div className="click-away" onClick={() => setProfileOpen(false)} /><div className="popover profile-popover"><span className="eyebrow">Conta demonstrativa</span><strong>Rafael Mendes</strong><p>Administrador · {company}</p><button className="text-button" onClick={() => { setCompanyDraft(company); setDialog('settings'); setProfileOpen(false); }}><Settings2 size={15} />Preferências do workspace</button></div></>}</div></div></header>
      <main className="dashboard-main" id="overview">
        <div className="page-heading"><div><div className="page-eyebrow"><i />PAINEL DE GESTÃO</div><h1>Visão geral</h1><p>Tudo o que importa para o seu negócio, em um só lugar.</p></div><div className="page-actions"><div className="popover-wrapper"><button className="period-button" aria-label="Selecionar período" aria-expanded={periodOpen} onClick={() => { setPeriodOpen(!periodOpen); setNotificationOpen(false); setProfileOpen(false); }}><CalendarDays size={16} /><span>{periods[period].range}</span><ChevronDown size={14} /></button>{periodOpen && <><div className="click-away" onClick={() => setPeriodOpen(false)} /><div className="popover period-popover"><span className="eyebrow">FILTRAR POR PERÍODO</span>{(Object.keys(periods) as PeriodKey[]).map((p) => <button key={p} className={period === p ? 'period-selected' : ''} onClick={() => { setPeriod(p); setPeriodOpen(false); }}><span><strong>{periods[p].label}</strong><small>{periods[p].range}</small></span>{period === p && <Check size={16} />}</button>)}<p>Todos os indicadores acompanham o período selecionado.</p></div></>}</div><button className="primary-button" onClick={exportCSV}><ArrowDownToLine size={16} /><span>Exportar relatório</span></button></div></div>
        <div className="dashboard-tabs"><div role="tablist" aria-label="Áreas da dashboard"><button role="tab" aria-selected={tab === 'overview'} className={tab === 'overview' ? 'selected-tab' : ''} onClick={() => changeTab('overview')}>Visão geral</button><button role="tab" aria-selected={tab === 'sales'} className={tab === 'sales' ? 'selected-tab' : ''} onClick={() => changeTab('sales')}>Análise de vendas</button><button role="tab" aria-selected={tab === 'finance'} className={tab === 'finance' ? 'selected-tab' : ''} onClick={() => changeTab('finance')}>Financeiro</button></div><span className="demo-label"><ShieldCheck size={13} />Dados fictícios</span></div>
        <KPIs data={data} />
        <div className="section-label"><span>Desempenho do negócio</span><span className="section-meta"><i />{periods[period].label} de 2026</span></div>
        <div className="hero-charts">
          {showSales ? <ChartPanel id="vendas" title="Vendas por mês" subtitle="Uma visão do seu desempenho comercial." className="monthly-panel" onInfo={() => setDialog('help')}><div className="chart-featured-stat"><strong>{number(data.totals.sales)} <span>vendas</span></strong><span className="trend-badge"><TrendingUp size={13} />+12,8% <span>vs. período anterior</span></span></div><MonthlyBarChart data={data} /></ChartPanel> : <ChartPanel id="financeiro" title="Crescimento da receita" subtitle="Receita acumulada em cada mês do período." className="monthly-panel" onInfo={() => setDialog('help')}><div className="chart-featured-stat"><strong>{currency(data.totals.revenue)}</strong><span className="trend-badge"><TrendingUp size={13} />{data.totals.growth.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span></div><RevenueAreaChart data={data} /></ChartPanel>}
          <ChartPanel id="metas" title="Meta de receita" subtitle="Cada resultado aproxima você da meta." className="goal-panel" badge="NO PERÍODO"><GoalGaugeChart data={data} /><div className="goal-note"><span><TrendingUp size={15} /></span><p>{achievement >= 100 ? 'Meta alcançada. Excelente resultado!' : <>Faltam <strong>{currency(Math.max(0, data.totals.goal - data.totals.revenue))}</strong> para alcançar sua meta.</>}</p></div></ChartPanel>
        </div>
        <div className="three-column-charts">
          {showSales && <ChartPanel title="Evolução das vendas" subtitle="Seu ritmo de vendas ao longo do tempo." onInfo={() => setDialog('help')}><SalesLineChart data={data} /></ChartPanel>}
          {showFinance && <ChartPanel title="Despesas por categoria" subtitle="Entenda para onde vão seus recursos." onInfo={() => setDialog('help')}><ExpensePieChart data={data} /></ChartPanel>}
          {showSales && <ChartPanel id="clientes" title="Perfil dos clientes" subtitle="Distribuição por categoria de clientes." onInfo={() => setDialog('help')}><ClientsDoughnutChart data={data} /></ChartPanel>}
          {!all && showFinance && <ChartPanel title="Receitas × despesas" subtitle="Composição financeira por categoria." onInfo={() => setDialog('help')}><FinanceStackedChart data={data} /></ChartPanel>}
        </div>
        <div className="section-label second-section-label"><span>Resultados em detalhe</span><span className="section-meta">Uma perspectiva mais completa</span></div>
        <div className="three-column-charts detail-charts">
          {all && <ChartPanel title="Crescimento da receita" subtitle="Evolução das receitas mês a mês." onInfo={() => setDialog('help')}><RevenueAreaChart data={data} /></ChartPanel>}
          {showSales && <ChartPanel id="equipe" title="Desempenho dos vendedores" subtitle="Quem está impulsionando os resultados." onInfo={() => setDialog('help')}><SellersBarChart data={data} /></ChartPanel>}
          {all && <ChartPanel id="financeiro" title="Receitas × despesas" subtitle="Composição financeira por categoria." onInfo={() => setDialog('help')}><FinanceStackedChart data={data} /></ChartPanel>}
          {!all && <section className="panel summary-panel"><span className="summary-icon"><TrendingUp size={22} /></span><span className="eyebrow">RESUMO DO PERÍODO</span><h3>{tab === 'sales' ? 'Cada venda faz a diferença.' : 'Clareza para crescer.'}</h3><p>{tab === 'sales' ? `O período registrou ${number(data.totals.sales)} vendas e uma base de ${number(data.totals.clients)} clientes.` : `O lucro líquido do período foi de ${currency(data.totals.profit)}, com margem de ${data.totals.margin.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%.`}</p><button className="text-button" onClick={() => setDialog('report')}>Ver relatório do período <ArrowRight size={15} /></button></section>}
        </div>
        <div className="section-label"><span>Operação em movimento</span><span className="section-meta">Últimos registros do período</span></div>
        <div className="operations-grid"><Movements data={data} mode={tab === 'sales' ? 'income' : tab === 'finance' ? 'expense' : 'all'} /><RecentActivities key={period} data={data} /></div>
        <footer className="dashboard-footer"><p><img src="/favicon.svg" alt="" />Nexo · Gestão com mais clareza.</p><span>Projeto acadêmico · Dados, comparações e usuários fictícios</span></footer>
      </main>
    </div>
    {toast && <div className="toast" role="status"><Check size={17} />{toast}<button aria-label="Fechar aviso" onClick={() => setToast('')}><X size={15} /></button></div>}
    {dialog === 'search' && <Dialog title="Buscar no sistema" onClose={closeDialog} wide><span className="eyebrow">ENCONTRE O QUE PRECISA</span><h2>Buscar no Nexo</h2><label className="modal-search"><Search size={20} /><input aria-label="Busca global" placeholder="Clientes, vendas, movimentações..." value={search} onChange={(e) => setSearch(e.target.value)} /></label><h4 className="search-group-title">Navegação</h4>{globalResults.map((item) => <button className="search-result" key={item.id} onClick={() => navigate(item.id, item.target)}><item.icon size={18} /><span>{item.label}</span><ArrowUpRight size={16} /></button>)}<h4 className="search-group-title">Movimentações do período</h4>{movementResults.map((t) => <button className="search-result" key={t.id} onClick={() => navigate('dashboard', 'movimentacoes')}><ArrowDownLeft size={17} /><span><strong>{t.name}</strong><small>{t.id} · {t.category}</small></span><span className="search-result-amount">{currency(t.value)}</span></button>)}{!globalResults.length && !movementResults.length && <p className="empty-search">Nenhum resultado encontrado para “{search}”.</p>}<p className="modal-footnote">Selecione um resultado para navegar até a área correspondente.</p></Dialog>}
    {dialog === 'report' && <Dialog title="Relatório do período" onClose={closeDialog}><div className="dialog-icon"><FileBarChart2 size={26} /></div><span className="eyebrow">RELATÓRIOS</span><h2>Seus resultados, reunidos.</h2><p>Exporte os indicadores, os resultados mensais e a amostra de movimentações de <strong>{periods[period].range}</strong>.</p><div className="report-summary"><div><span>Receita total</span><strong>{currency(data.totals.revenue)}</strong></div><div><span>Lucro líquido</span><strong>{currency(data.totals.profit)}</strong></div><div><span>Vendas realizadas</span><strong>{number(data.totals.sales)}</strong></div></div><button className="primary-button full-width" onClick={() => { exportCSV(); setDialog(null); }}><ArrowDownToLine size={17} />Baixar relatório CSV</button><p className="modal-footnote">Compatível com Excel e Google Sheets. Dados fictícios.</p></Dialog>}
    {dialog === 'help' && <Dialog title="Central de ajuda" onClose={closeDialog} wide><div className="dialog-icon"><CircleHelp size={25} /></div><span className="eyebrow">CENTRAL DE AJUDA</span><h2>Uma visão completa do negócio.</h2><p>O Nexo é uma dashboard acadêmica de gestão empresarial. Todos os registros, pessoas, comparações e metas são fictícios.</p><div className="help-items"><div><CalendarDays size={20} /><div><h4>Escolha o período</h4><p>O filtro atualiza os seis indicadores, os gráficos e os registros. Há dois semestres e o ano completo de 2026.</p></div></div><div><Activity size={20} /><div><h4>Explore oito tipos de gráficos</h4><p>Na aba Visão geral: barras, linhas, pizza, rosca, área, barras horizontais, medidor e barras empilhadas. Passe o cursor nos gráficos para ver os valores exatos.</p></div></div><div><Search size={20} /><div><h4>Encontre informações</h4><p>Use o menu lateral para navegar entre áreas. Busque e filtre a tabela de movimentações; clique em um registro para abrir os detalhes.</p></div></div><div><ArrowDownToLine size={20} /><div><h4>Leve os resultados com você</h4><p>Exporte um CSV com os dados do período. Comparações com o período anterior são simuladas; os totais financeiros são calculados.</p></div></div></div><button className="primary-button full-width" onClick={closeDialog}>Entendido</button></Dialog>}
    {dialog === 'settings' && <Dialog title="Preferências do workspace" onClose={closeDialog}><div className="dialog-icon"><Settings2 size={24} /></div><span className="eyebrow">PREFERÊNCIAS</span><h2>Seu workspace.</h2><p>Personalize o nome exibido na demonstração. A preferência será salva apenas neste navegador.</p><form onSubmit={(e) => { e.preventDefault(); const name = companyDraft.trim(); if (!name) return; setCompany(name); localStorage.setItem('nexo-company', name); setToast('Nome do workspace atualizado.'); setDialog(null); }}><label className="form-label" htmlFor="company-name">Nome da empresa</label><input className="form-input" id="company-name" value={companyDraft} onChange={(e) => setCompanyDraft(e.target.value)} maxLength={32} required /><div className="settings-account"><span className="avatar" role="img" aria-label="Rafael Mendes">RM</span><div><strong>Rafael Mendes</strong><span>Administrador · conta fictícia</span></div><ShieldCheck size={19} /></div><button type="submit" className="primary-button full-width">Salvar preferências<Check size={16} /></button></form></Dialog>}
  </div>;
}
