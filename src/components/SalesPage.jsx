import { useMemo, useState } from 'react';
import { Search, Plus, ShoppingCart, Pencil, Trash2, CalendarDays } from 'lucide-react';

const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
const dateLabel = value => new Intl.DateTimeFormat('pt-BR').format(new Date(value + 'T12:00:00'));
const statusLabel = { completed: 'Concluída', pending: 'Em negociação', cancelled: 'Cancelada' };

export function SalesPage({ clients, sales, onCreate, onEdit, onDelete }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const names = new Map(clients.map(client => [client.id, client.name]));
  const filtered = useMemo(() => sales.filter(sale =>
    (status === 'all' || sale.status === status) &&
    (names.get(sale.client_id) || '').toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
  ), [sales, clients, status, query]);

  return <section className="page-content">
    <div className="page-title-row"><div><span className="eyebrow">CONTROLE COMERCIAL</span><h2>Vendas</h2><p>Consulte valores, datas e situação de cada negociação.</p></div><button className="button button-primary" onClick={onCreate} disabled={!clients.length}><Plus size={16}/> Registrar venda</button></div>
    <div className="list-toolbar sales-toolbar"><label className="list-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar pelo nome do cliente"/></label><select value={status} onChange={e => setStatus(e.target.value)}><option value="all">Todas as situações</option><option value="completed">Concluídas</option><option value="pending">Em negociação</option><option value="cancelled">Canceladas</option></select><span>{filtered.length} registros</span></div>
    {filtered.length ? <div className="sales-table-wrap"><table className="sales-table"><thead><tr><th>Cliente</th><th>Data</th><th>Valor</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{filtered.map(sale => <tr key={sale.id}><td><b>{names.get(sale.client_id) || 'Cliente removido'}</b>{sale.description && <small>{sale.description}</small>}</td><td><span className="table-date"><CalendarDays size={13}/>{dateLabel(sale.sale_date)}</span></td><td className="sale-amount">{money(sale.amount)}</td><td><span className={'sale-status ' + sale.status}>{statusLabel[sale.status]}</span></td><td><div className="table-actions"><button aria-label="Editar venda" onClick={() => onEdit(sale)}><Pencil size={14}/></button><button aria-label="Excluir venda" onClick={() => onDelete(sale)}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div>
      : <div className="empty-state"><ShoppingCart size={25}/><b>{sales.length ? 'Nenhuma venda com esse filtro' : 'Nenhuma venda registrada'}</b><span>{sales.length ? 'Altere a busca ou a situação selecionada.' : 'Registre uma venda e acompanhe os resultados na dashboard.'}</span>{!sales.length && clients.length > 0 && <button className="button button-primary" onClick={onCreate}><Plus size={15}/> Registrar primeira venda</button>}</div>}
  </section>;
}