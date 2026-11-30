import { useEffect, useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Search, X, SlidersHorizontal } from 'lucide-react';
import { currency, type DashboardData } from '../data';

type Transaction = DashboardData['transactions'][number];

export default function Movements({ data, mode = 'all' }: { data: DashboardData; mode?: 'all' | 'income' | 'expense' }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Todos');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const filtered = useMemo(() => data.transactions.filter((t) => {
    const matches = `${t.id} ${t.name} ${t.category}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'));
    return matches && (status === 'Todos' || t.status === status) && (mode === 'all' || t.type === mode);
  }), [data.transactions, search, status, mode]);
  const pageSize = 5;
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => { setPage(1); }, [data, search, status, mode]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  return (
    <section className="panel movements-panel" id="movimentacoes" aria-labelledby="movements-title">
      <div className="panel-heading table-heading">
        <div><h3 id="movements-title">Últimas movimentações <span className="count-badge">{filtered.length}</span></h3><p>Acompanhe as entradas e saídas do período.</p></div>
        <button className={`icon-button border-button ${showFilters ? 'active-icon' : ''}`} title="Filtrar movimentações" aria-label="Filtrar movimentações" onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={17} /></button>
      </div>
      <div className="table-tools">
        <label className="table-search"><Search size={16} /><input aria-label="Buscar movimentações" placeholder="Buscar movimentação..." value={search} onChange={(e) => setSearch(e.target.value)} />{search && <button aria-label="Limpar busca" onClick={() => setSearch('')}><X size={14} /></button>}</label>
        <span className="table-caption">Valores em BRL</span>
      </div>
      {showFilters && <div className="table-filter-row"><label htmlFor="status-filter">Situação</label><select id="status-filter" value={status} onChange={(e) => setStatus(e.target.value)}>{['Todos', 'Concluído', 'Pendente', 'Cancelado'].map((s) => <option key={s}>{s}</option>)}</select><button onClick={() => { setStatus('Todos'); setSearch(''); }}>Limpar filtros</button></div>}
      <div className="table-scroll">
        <table>
          <thead><tr><th>Movimentação</th><th>Data</th><th>Valor</th><th>Situação</th><th aria-label="Detalhes" /></tr></thead>
          <tbody>
            {rows.map((t) => <tr key={t.id}>
              <td><div className="transaction-identity"><span className={`transaction-icon ${t.type}`} aria-hidden="true">{t.type === 'income' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span><div><button className="transaction-name" onClick={() => setSelected(t)}>{t.name}</button><small>{t.category} <span>·</span> {t.id}</small></div></div></td>
              <td className="date-cell">{new Date(`${t.date}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}</td>
              <td className={`amount-cell ${t.type === 'income' ? 'positive' : ''}`}>{t.type === 'income' ? '+' : '−'} {currency(t.value)}</td>
              <td><span className={`status-badge ${t.status === 'Concluído' ? 'complete' : t.status === 'Pendente' ? 'pending' : 'cancelled'}`}><i />{t.status}</span></td>
              <td><button className="row-detail" aria-label={`Ver detalhes de ${t.name}`} onClick={() => setSelected(t)}><ChevronRight size={15} /></button></td>
            </tr>)}
            {!rows.length && <tr><td colSpan={5} className="empty-table">Nenhuma movimentação encontrada. Tente outra busca ou situação.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="table-footer"><span>{filtered.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, filtered.length)}` : '0'} de {filtered.length} movimentações</span><div className="pagination"><button aria-label="Página anterior" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} /></button><span>{page} <span>/ {maxPage}</span></span><button aria-label="Próxima página" disabled={page >= maxPage} onClick={() => setPage(page + 1)}><ChevronRight size={15} /></button></div></div>
      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal transaction-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-title" onClick={(e) => e.stopPropagation()}><button autoFocus className="modal-close icon-button" aria-label="Fechar detalhes" onClick={() => setSelected(null)}><X size={20} /></button><span className="eyebrow">Detalhes da movimentação</span><h2 id="transaction-title">{selected.name}</h2><p>{selected.id} · Registro fictício para demonstração</p><div className="detail-amount">{selected.type === 'income' ? '+' : '−'} {currency(selected.value)}</div><dl><div><dt>Categoria</dt><dd>{selected.category}</dd></div><div><dt>Tipo</dt><dd>{selected.type === 'income' ? 'Entrada' : 'Saída'}</dd></div><div><dt>Data</dt><dd>{new Date(`${selected.date}T12:00:00`).toLocaleDateString('pt-BR')}</dd></div><div><dt>Situação</dt><dd>{selected.status}</dd></div></dl><button className="primary-button full-width" onClick={() => setSelected(null)}>Concluir</button></section></div>}
    </section>
  );
}
