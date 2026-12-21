import { useMemo, useState } from 'react';
import { Search, Plus, UserRound, MapPin, Pencil, Trash2, ShoppingCart, Mail, Phone } from 'lucide-react';

export function ClientsPage({ clients, sales, onCreate, onEdit, onDelete, onNewSale }) {
  const [query, setQuery] = useState('');
  const completedIds = new Set(sales.filter(sale => sale.status === 'completed').map(sale => sale.client_id));
  const pendingIds = new Set(sales.filter(sale => sale.status === 'pending').map(sale => sale.client_id));
  const filtered = useMemo(() => clients.filter(client =>
    [client.name, client.phone, client.email, client.address].join(' ').toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
  ), [clients, query]);

  function statusOf(client) {
    if (completedIds.has(client.id)) return ['Cliente convertido', 'converted'];
    if (pendingIds.has(client.id)) return ['Em negociação', 'negotiating'];
    return ['Lead / prospect', 'lead'];
  }

  return <section className="page-content">
    <div className="page-title-row"><div><span className="eyebrow">RELACIONAMENTO</span><h2>Clientes</h2><p>Organize contatos, endereços e oportunidades comerciais.</p></div><button className="button button-primary" onClick={onCreate}><Plus size={16}/> Cadastrar cliente</button></div>
    <div className="list-toolbar"><label className="list-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nome, telefone ou endereço"/></label><span>{filtered.length} de {clients.length} clientes</span></div>
    {filtered.length ? <div className="client-list">{filtered.map(client => {
      const [label, state] = statusOf(client);
      const count = sales.filter(sale => sale.client_id === client.id).length;
      return <article className="client-row" key={client.id}>
        <span className="client-avatar"><UserRound size={19}/></span>
        <div className="client-main"><div className="client-name-line"><b>{client.name}</b><span className={'client-status ' + state}>{label}</span></div>
          <div className="client-meta"><span><Phone size={12}/>{client.phone || 'Sem telefone'}</span>{client.email && <span><Mail size={12}/>{client.email}</span>}<span><MapPin size={12}/>{client.address}</span></div>
          <small>{count} {count === 1 ? 'registro de venda' : 'registros de venda'}</small>
        </div>
        <div className="client-actions"><button title="Registrar venda" aria-label={'Registrar venda para ' + client.name} onClick={() => onNewSale(client.id)}><ShoppingCart size={15}/></button><button title="Editar cliente" aria-label={'Editar ' + client.name} onClick={() => onEdit(client)}><Pencil size={15}/></button><button title="Excluir cliente" aria-label={'Excluir ' + client.name} onClick={() => onDelete(client)}><Trash2 size={15}/></button></div>
      </article>;
    })}</div> : <div className="empty-state"><UserRound size={25}/><b>{query ? 'Nenhum cliente encontrado' : 'Sua base de clientes está vazia'}</b><span>{query ? 'Tente buscar por outro termo.' : 'Cadastre seu primeiro cliente para começar a gerenciar as vendas.'}</span>{!query && <button className="button button-primary" onClick={onCreate}><Plus size={15}/> Cadastrar primeiro cliente</button>}</div>}
  </section>;
}