import { useEffect, useRef, useState } from 'react';
import { X, MapPin, ShieldCheck, CheckCircle2, Navigation } from 'lucide-react';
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
  const [formError, setFormError] = useState('');
  const [locationPicked, setLocationPicked] = useState(false);
  const addressInputRef = useRef(null);

  useEffect(() => {
    try { window.localStorage.setItem('oq-business-draft-v1', JSON.stringify(form)); } catch { /* storage may be disabled or full */ }
  }, [form]);

  useEffect(() => {
    if (!locationPicked) return;
    const addressInput = addressInputRef.current;
    if (addressInput) {
      addressInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      addressInput.focus({ preventScroll: true });
    }
    setLocationPicked(false);
  }, [locationPicked]);

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function selectLocation(point) {
    update('lat', point[0].toFixed(6));
    update('lng', point[1].toFixed(6));
    setFormError('');
    setLocationPicked(true);
  }

  async function submit(event) {
    event.preventDefault();
    const hasLat = form.lat.trim() !== '', hasLng = form.lng.trim() !== '';
    if (!hasLat || !hasLng) {
      setFormError('Marque a localização do estabelecimento no mapa antes de enviar.');
      return;
    }
    const lat = Number(form.lat), lng = Number(form.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setFormError('A localização selecionada não é válida. Marque o ponto novamente no mapa.');
      return;
    }
    if (!form.address.trim()) {
      setFormError('Preencha o endereço completo do estabelecimento.');
      addressInputRef.current?.focus();
      return;
    }

    setFormError('');
    setBusy(true);
    const categoryLabel = categories.find(item => item.id === form.category)?.label || 'Comércio';
    try {
      const saved = await onSubmit({
        ...form,
        name: form.name.trim(),
        address: form.address.trim(),
        categoryLabel,
        lat,
        lng
      });
      if (saved !== false) {
        try { window.localStorage.removeItem('oq-business-draft-v1'); } catch { /* ignore storage errors */ }
      }
    } finally { setBusy(false); }
  }

  const hasLocation = form.lat.trim() !== '' && form.lng.trim() !== '';

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="business-modal" role="dialog" aria-modal="true" aria-labelledby="business-form-title">
      <button className="modal-close" onClick={onClose} aria-label="Fechar formulário"><X size={20} /></button>
      <span className="eyebrow">CADASTRO DE ESTABELECIMENTO</span>
      <h2 id="business-form-title">Coloque seu negócio no radar.</h2>
      <p>Preencha os dados, marque o ponto exato no mapa e confirme o endereço completo.</p>

      <form onSubmit={submit}>
        <label>Nome da empresa
          <input required maxLength="80" autoComplete="organization" value={form.name} onChange={e => update('name', e.target.value)} />
        </label>
        <label>Categoria
          <select value={form.category} onChange={e => update('category', e.target.value)}>
            {categories.filter(item => item.id !== 'todos').map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>

        <section className="location-step" aria-labelledby="location-step-title">
          <div className="location-step-heading">
            <span className="location-step-number">1</span>
            <div>
              <strong id="location-step-title">Marque a localização</strong>
              <small>Toque no mapa onde fica a entrada do estabelecimento. Você também pode arrastar o pino para ajustar.</small>
            </div>
          </div>
          <LocationPicker
            value={hasLocation ? [Number(form.lat), Number(form.lng)] : null}
            onPick={selectLocation}
          />
          <div className={'location-selection-status' + (hasLocation ? ' is-selected' : '')} role="status" aria-live="polite">
            {hasLocation
              ? <><CheckCircle2 size={17} /><span><strong>Localização marcada.</strong> Agora confira e preencha o endereço completo abaixo.</span></>
              : <><Navigation size={17} /><span><strong>Nenhum ponto selecionado.</strong> Clique no mapa para marcar a localização da empresa.</span></>}
          </div>
        </section>

        <label className="complete-address-field">
          <span className="address-label-row"><span className="location-step-number">2</span> Endereço completo</span>
          <input
            ref={addressInputRef}
            required
            maxLength="160"
            autoComplete="street-address"
            value={form.address}
            onChange={e => update('address', e.target.value)}
            placeholder="Rua, número, bairro, Uberlândia - MG"
            aria-describedby="complete-address-help"
          />
          <small id="complete-address-help">Informe rua, número, bairro e cidade. A marcação no mapa não substitui o endereço escrito.</small>
        </label>

        <label>Telefone ou WhatsApp
          <input maxLength="24" autoComplete="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="(34) 99999-9999" />
        </label>
        <label>Descrição
          <textarea maxLength="240" value={form.description} onChange={e => update('description', e.target.value)} placeholder="Conte brevemente sobre o estabelecimento." />
        </label>

        <div className="form-note"><ShieldCheck size={15} /><span>O cadastro será enviado para análise e publicado no mapa somente após aprovação.</span></div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Salvando…' : 'Enviar cadastro'}</button>
      </form>
    </section>
  </div>;
}