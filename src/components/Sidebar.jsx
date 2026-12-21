import { Search, Plus, Store } from 'lucide-react';
import { categories } from '../data.js';

export function Sidebar({ businesses, category, onCategory, query, onQuery, onCreate }) {
  return <aside className="sidebar">
    <a className="brand" href="/" aria-label="Onda Quente, início"><img className="brand-logo" src="/onda-quente-logo.svg" alt="" /><span>onda<span>quente</span><small>UBERLÂNDIA · MG</small></span></a>
    <div className="sidebar-copy"><span className="eyebrow"><i /> DESCOBERTA LOCAL</span><h2>O comércio da cidade, <em>perto de você.</em></h2><p>Encontre empresas, serviços e lugares que movimentam Uberlândia.</p></div>
    <label className="search-field"><Search size={17} /><input aria-label="Buscar empresas" value={query} onChange={event => onQuery(event.target.value)} placeholder="Buscar por nome ou endereço" /></label>
    <div className="section-label"><span>CATEGORIAS</span><button onClick={() => { onCategory('todos'); onQuery(''); }}>Limpar filtros</button></div>
    <nav className="category-list" aria-label="Filtrar por categoria">
      {categories.map(({ id, label, icon: Icon }) => <button key={id} className={category === id ? 'category active' : 'category'} aria-pressed={category === id} onClick={() => onCategory(id)}><Icon size={17} /><span>{label}</span><b>{id === 'todos' ? businesses.length : businesses.filter(item => item.category === id).length}</b></button>)}
    </nav>
    <div className="sidebar-footer"><div className="registered-count"><Store size={17} /><span><b>{businesses.length} empresas</b><small>visíveis nesta sessão</small></span></div><button className="button button-primary button-wide" onClick={onCreate}><Plus size={17} /> Cadastrar empresa</button><small className="local-motto">A cidade cresce quando o comércio local aparece.</small></div>
  </aside>;
}
