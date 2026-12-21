import { useEffect, useState } from 'react';
import { X, MapPin, ShieldCheck } from 'lucide-react';
import { LocationPicker } from './LocationPicker.jsx';
import { categories } from '../data.js';

export function BusinessForm({ onClose, onSubmit }) {
  const [form, setForm] = useState(() => {
    const empty = { name: '', category: 'alimentacao', address: '', phone: '', description: '', lat: '', lng: '' };
    try {
      const saved = window.localStorage.getItem('oq-business-draft-v1');
      return saved ? { ...empty, ...JSON.parse(saved) } : empty;
    } catch { return empty; }
  });
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [formError, setFormError] = useState('');
  useEffect(() => {
    try { window.localStorage.setItem('oq-business-draft-v1', JSON.stringify(form)); } catch { /* storage may be disabled or full */ }
  }, [form]);
  function update(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    const hasLat = form.lat.trim() !== '', hasLng = form.lng.trim() !== '';
    if (hasLat !== hasLng) { setFormError('Informe latitude e longitude juntas, ou marque a posição no mapa.'); return; }
    if (hasLat) {
      const lat = Number(form.lat), lng = Number(form.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        setFormError('As coordenadas informadas não são válidas.'); return;
      }
    }
    setFormError('');
    setBusy(true);
    const categoryLabel = categories.find(item => item.id === form.category)?.label || 'Comércio';
    try {
      const saved = await onSubmit({ ...form, categoryLabel, lat: form.lat.trim() ? Number(form.lat) : null, lng: form.lng.trim() ? Number(form.lng) : null });
      if (saved !== false) {
        try { window.localStorage.removeItem('oq-business-draft-v1'); } catch { /* ignore storage errors */ }
      }
    } finally { setBusy(false); }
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
        <button type="button" className="button button-quiet" onClick={() => setPickerOpen(open => !open)}><MapPin size={15}/>{pickerOpen ? 'Fechar mapa' : 'Marcar localização no mapa'}</button>
        {pickerOpen && <LocationPicker value={form.lat && form.lng ? [Number(form.lat), Number(form.lng)] : null} onPick={point => { update('lat', point[0].toFixed(6)); update('lng', point[1].toFixed(6)); }} />}
        <label>Descrição<textarea maxLength="240" value={form.description} onChange={e => update('description', e.target.value)} /></label>
        <div className="form-note"><MapPin size={15} /><span>Marque a posição no mapa ou informe as coordenadas. Sem posição, o cadastro não entra no mapa de calor.</span></div>
        <div className="form-note"><ShieldCheck size={15} /><span>Os cadastros enviados ao banco de dados serão publicados somente após aprovação.</span></div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Salvando…' : 'Enviar cadastro'}</button>
      </form>
    </section>
  </div>;
}
