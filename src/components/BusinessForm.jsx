import { useState } from 'react';
import { X, MapPin, ShieldCheck } from 'lucide-react';
import { categories } from '../data.js';

export function BusinessForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', category: 'alimentacao', address: '', phone: '', description: '', lat: '', lng: '' });
  const [busy, setBusy] = useState(false);
  function update(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const categoryLabel = categories.find(item => item.id === form.category)?.label || 'Comércio';
    try { await onSubmit({ ...form, categoryLabel, lat: form.lat.trim() ? Number(form.lat) : null, lng: form.lng.trim() ? Number(form.lng) : null }); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="business-modal" role="dialog" aria-modal="true" aria-labelledby="business-form-title">
      <button className="modal-close" onClick={onClose} aria-label="Fechar formulário"><X size={20} /></button>
      <span className="eyebrow">CADASTRO DE ESTABELECIMENTO</span><h2 id="business-form-title">Coloque seu negócio no radar.</h2><p>Informe o endereço e, se tiver, as coordenadas exatas do estabelecimento.</p>
      <form onSubmit={submit}>
        <label>Nome da empresa<input required maxLength="80" value={form.name} onChange={e => update('name', e.target.value)} /></label>
        <label>Categoria<select value={form.category} onChange={e => update('category', e.target.value)}>{categories.filter(item => item.id !== 'todos').map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Endereço completo<input required maxLength="160" value={form.address} onChange={e => update('address', e.target.value)} placeholder="Rua, número, bairro, Uberlândia - MG" /></label>
        <label>Telefone ou WhatsApp<input maxLength="24" value={form.phone} onChange={e => update('phone', e.target.value)} /></label>
        <div className="coordinate-fields"><label>Latitude<input inputMode="decimal" value={form.lat} onChange={e => update('lat', e.target.value)} placeholder="-18.9186" /></label><label>Longitude<input inputMode="decimal" value={form.lng} onChange={e => update('lng', e.target.value)} placeholder="-48.2772" /></label></div>
        <label>Descrição<textarea maxLength="240" value={form.description} onChange={e => update('description', e.target.value)} /></label>
        <div className="form-note"><MapPin size={15} /><span>Sem coordenadas, o endereço fica cadastrado, mas não entra no mapa de calor até ser geolocalizado.</span></div>
        <div className="form-note"><ShieldCheck size={15} /><span>Os cadastros enviados ao banco de dados serão publicados somente após aprovação.</span></div>
        <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Salvando…' : 'Enviar cadastro'}</button>
      </form>
    </section>
  </div>;
}
