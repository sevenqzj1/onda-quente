import { useEffect, useRef, useState } from 'react';
import { X, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { LocationPicker } from './LocationPicker.jsx';

export function ClientForm({ initialValue, onClose, onSave, busy }) {
  const [form, setForm] = useState(() => ({
    name: initialValue?.name || '',
    phone: initialValue?.phone || '',
    email: initialValue?.email || '',
    address: initialValue?.address || '',
    lat: initialValue?.lat == null ? '' : String(initialValue.lat),
    lng: initialValue?.lng == null ? '' : String(initialValue.lng),
    notes: initialValue?.notes || ''
  }));
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(false);
  const addressRef = useRef(null);

  useEffect(() => {
    if (!picked) return;
    addressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    addressRef.current?.focus({ preventScroll: true });
    setPicked(false);
  }, [picked]);

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function choosePoint(point) {
    update('lat', point[0].toFixed(6));
    update('lng', point[1].toFixed(6));
    setError('');
    setPicked(true);
  }

  function submit(event) {
    event.preventDefault();
    if (!form.lat || !form.lng) {
      setError('Marque a localização do cliente no mapa para incluí-lo no mapa de vendas.');
      return;
    }
    if (!form.address.trim()) {
      setError('Informe o endereço completo do cliente.');
      addressRef.current?.focus();
      return;
    }
    onSave({ ...form, lat: Number(form.lat), lng: Number(form.lng) });
  }

  const hasPoint = form.lat !== '' && form.lng !== '';

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <section className="crm-modal" role="dialog" aria-modal="true" aria-labelledby="client-form-title">
      <button className="modal-close" onClick={onClose} aria-label="Fechar formulário" disabled={busy}><X size={20}/></button>
      <span className="eyebrow">BASE DE CLIENTES</span>
      <h2 id="client-form-title">{initialValue ? 'Editar cliente' : 'Cadastrar cliente'}</h2>
      <p>Registre os dados do cliente e marque no mapa onde ele está localizado.</p>
      <form onSubmit={submit} className="crm-form">
        <label>Nome completo<input required minLength="2" maxLength="120" autoComplete="name" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Nome do cliente"/></label>
        <div className="crm-form-grid">
          <label>Telefone / WhatsApp<input required maxLength="24" autoComplete="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="(34) 99999-9999"/></label>
          <label>E-mail<input type="email" maxLength="160" autoComplete="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="cliente@email.com"/></label>
        </div>
        <div className="crm-location-block">
          <div className="crm-step-heading"><span>1</span><div><b>Localização do cliente</b><small>Clique no mapa para marcar o endereço. Arraste o pino para ajustar.</small></div></div>
          <LocationPicker value={hasPoint ? [Number(form.lat), Number(form.lng)] : null} onPick={choosePoint}/>
          <div className={hasPoint ? 'crm-point-status selected' : 'crm-point-status'}>
            <MapPin size={15}/>{hasPoint ? 'Ponto marcado. Complete o endereço abaixo.' : 'A localização é necessária para calcular as regiões de clientes.'}
          </div>
        </div>
        <label className="crm-address-field"><span className="crm-step-heading inline"><span>2</span><b>Endereço completo</b></span>
          <input ref={addressRef} required maxLength="200" autoComplete="street-address" value={form.address} onChange={e => update('address', e.target.value)} placeholder="Rua, número, bairro, cidade - UF"/>
          <small>Use rua, número, bairro e cidade para identificar corretamente a região.</small>
        </label>
        <label>Observações<textarea maxLength="1000" rows="3" value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Informações importantes sobre o cliente (opcional)."/></label>
        <div className="crm-form-note"><ShieldCheck size={15}/>Os dados ficam associados à sua conta e não são exibidos publicamente.</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="crm-form-actions"><button type="button" className="button button-quiet" onClick={onClose} disabled={busy}>Cancelar</button><button className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : initialValue ? 'Salvar alterações' : 'Cadastrar cliente'}</button></div>
      </form>
    </section>
  </div>;
}