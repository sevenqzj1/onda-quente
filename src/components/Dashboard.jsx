import { ArrowRight, Users, ShoppingCart, Wallet, Clock3, TrendingUp, MapPinned } from 'lucide-react';
import { MapView } from './MapView.jsx';

const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(value || 0);
const dateLabel = value => new Intl.DateTimeFormat('pt-BR').format(new Date(value + 'T12:00:00'));

function getMonths(sales) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = month.getFullYear() + '-' + String(month.getMonth() + 1).padStart(2, '0');
    const total = sales.filter(sale => sale.status === 'completed' && sale.sale_date.slice(0, 7) === key)
      .reduce((sum, sale) => sum + Number(sale.amount), 0);
    return { key, label: new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(month).replace('.', ''), total };
  });
}

export function Dashboard({ clients, sales, onNavigate, onNewClient, onNewSale, onSelectClient }) {
  const completed = sales.filter(sale => sale.status === 'completed');
  const pending = sales.filter(sale => sale.status === 'pending');
  const revenue = completed.reduce((sum, sale) => sum + Number(sale.amount), 0);
  const convertedIds = new Set(completed.map(sale => sale.client_id));
  const avgTicket = completed.length ? revenue / completed.length : 0;
  const clientNames = new Map(clients.map(client => [client.id, client.name]));
  const months = getMonths(sales);
  const maxMonth = Math.max(1, ...months.map(month => month.total));
  const recent = [...sales].slice(0, 5);

  return <div className="dashboard-content">
    <section className="welcome-row">
      <div><span className="eyebrow">VISÃO GERAL</span><h2>Seu comercial em um só lugar.</h2><p>Acompanhe clientes, conversões e resultados das vendas.</p></div>
      <div className="welcome-actions"><button className="button button-quiet" onClick={onNewClient}><Users size={15}/> Novo cliente</button><button className="button button-primary" onClick={onNewSale}><ShoppingCart size={15}/> Nova venda</button></div>
    </section>

    <section className="metric-grid" aria-label="Indicadores de vendas">
      <article className="metric-card"><span className="metric-icon violet"><Users size={18}/></span><span className="metric-label">Total de clientes</span><strong>{clients.length}</strong><small>{convertedIds.size} com venda concluída</small></article>
      <article className="metric-card"><span className="metric-icon green"><Wallet size={18}/></span><span className="metric-label">Faturamento realizado</span><strong>{money(revenue)}</strong><small>Somente vendas concluídas</small></article>
      <article className="metric-card"><span className="metric-icon orange"><ShoppingCart size={18}/></span><span className="metric-label">Vendas concluídas</span><strong>{completed.length}</strong><small>Ticket médio de {money(avgTicket)}</small></article>
      <article className="metric-card"><span className="metric-icon blue"><Clock3 size={18}/></span><span className="metric-label">Em negociação</span><strong>{pending.length}</strong><small>{money(pending.reduce((sum, sale) => sum + Number(sale.amount), 0))} em potencial</small></article>
    </section>

    <section className="dashboard-grid">
      <article className="panel-card revenue-panel">
        <div className="panel-heading"><div><span className="eyebrow">DESEMPENHO</span><h3>Faturamento por mês</h3></div><span className="panel-chip"><TrendingUp size={13}/> 6 meses</span></div>
        <div className="revenue-chart" role="img" aria-label="Gráfico de faturamento dos últimos seis meses">
          {months.map(month => <div className="revenue-column" key={month.key} title={month.label + ': ' + money(month.total)}>
            <div className="revenue-bar-track"><div className="revenue-bar" style={{ height: (month.total ? Math.max(5, month.total / maxMonth * 100) : 0) + '%' }}/></div>
            <span>{month.label}</span>
          </div>)}
        </div>
        <div className="chart-foot"><span>Últimos seis meses</span><strong>{money(months.reduce((sum, month) => sum + month.total, 0))}</strong></div>
      </article>

      <article className="panel-card recent-panel">
        <div className="panel-heading"><div><span className="eyebrow">MOVIMENTAÇÕES</span><h3>Vendas recentes</h3></div><button className="text-action" onClick={() => onNavigate('sales')}>Ver todas <ArrowRight size={13}/></button></div>
        {recent.length ? <div className="recent-list">{recent.map(sale => <div className="recent-row" key={sale.id}><span className="recent-avatar"><ShoppingCart size={15}/></span><span className="recent-info"><b>{clientNames.get(sale.client_id) || 'Cliente removido'}</b><small>{dateLabel(sale.sale_date)} · <i className={'status-dot ' + sale.status}/>{sale.status === 'completed' ? 'Concluída' : sale.status === 'pending' ? 'Em negociação' : 'Cancelada'}</small></span><strong>{money(sale.amount)}</strong></div>)}</div>
          : <div className="empty-state small"><ShoppingCart size={20}/><b>Nenhuma venda registrada</b><span>Registre a primeira venda para começar seus indicadores.</span><button className="text-action" onClick={onNewSale}>Registrar venda <ArrowRight size={13}/></button></div>}
      </article>
    </section>

    <section className="panel-card dashboard-map-panel">
      <div className="panel-heading"><div><span className="eyebrow">INTELIGÊNCIA GEOGRÁFICA</span><h3>Onde estão seus clientes vendidos?</h3><p>As áreas quentes mostram concentração de clientes com vendas concluídas.</p></div><button className="text-action" onClick={() => onNavigate('map')}>Abrir mapa completo <ArrowRight size={13}/></button></div>
      <MapView clients={clients} sales={sales} onSelect={onSelectClient} compact/>
      <div className="map-summary"><MapPinned size={15}/><span>{convertedIds.size} clientes convertidos com localização cadastrada</span></div>
    </section>
  </div>;
}