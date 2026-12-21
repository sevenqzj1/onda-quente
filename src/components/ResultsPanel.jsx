import { MapPin, Plus, Store } from 'lucide-react';
export function ResultsPanel({ businesses, selected, loading, onSelect, onClear, onCreate }) {
  return <section className="results-section" aria-labelledby="results-title">
    <div className="results-heading"><div><span className="eyebrow">EXPLORAR</span><h2 id="results-title">{selected ? selected.name : 'Empresas na região'}</h2></div><span>{businesses.length} resultados</span></div>
    {selected ? <div className="selected-card"><Store size={20}/><div><b>{selected.name}</b><small>{selected.categoryLabel} · {selected.address}</small></div><button className="button button-quiet" onClick={onClear}>Limpar seleção</button></div>
      : loading ? <p className="empty-message">Carregando empresas…</p>
      : businesses.length ? <div className="business-grid">{businesses.slice(0, 8).map(item => <button className="business-card" key={item.id} onClick={() => onSelect(item)}><span className="business-icon"><Store size={18}/></span><span><b>{item.name}</b><small><MapPin size={12}/>{item.address}</small></span></button>)}</div>
      : <div className="empty-message"><span>Nenhuma empresa encontrada com esses filtros.</span><button className="button button-quiet" onClick={onCreate}><Plus size={15}/> Cadastrar empresa</button></div>}
  </section>;
}
