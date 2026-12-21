import { useEffect, useRef, useState } from 'react';
import { X, MapPin, ShieldCheck, CheckCircle2, LoaderCircle, AlertCircle, PencilLine, RotateCw } from 'lucide-react';
import { LocationPicker } from './LocationPicker.jsx';
import { reverseGeocode } from '../lib/geocoding.js';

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
  const [addressStatus, setAddressStatus] = useState('idle');
  const [lookupError, setLookupError] = useState('');
  const addressRef = useRef(null);
  const addressEditedRef = useRef(false);
  const lookupSequenceRef = useRef(0);

  useEffect(() => {
    if (!picked) return;
    addressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    addressRef.current?.focus({ preventScroll: true });
    setPicked(false);
  }, [picked]);

  useEffect(() => () => {
    lookupSequenceRef.current += 1;
  }, []);

  function update(key, value) {
    setError('');
    if (key === 'address') {
      addressEditedRef.current = true;
      setAddressStatus('edited');
    }
    setForm(current => ({ ...current, [key]: value }));
  }

  async function lookupAddress(lat, lng, sequence) {
    try {
      const result = await reverseGeocode(lat, lng);
      if (sequence !== lookupSequenceRef.current) return;
      if (!addressEditedRef.current) {
        setForm(current => ({ ...current, address: String(result.address).slice(0, 200) }));
        setAddressStatus('success');
        setLookupError('');
      } else {
        setAddressStatus('edited');
      }
    } catch (lookupFailure) {
      if (sequence !== lookupSequenceRef.current) return;
      setAddressStatus('error');
      setLookupError(lookupFailure.message || 'Não foi possível identificar o endereço.');
    }
  }

  function choosePoint(point) {
    const lat = point[0].toFixed(6);
    const lng = point[1].toFixed(6);
    const sequence = ++lookupSequenceRef.current;

    addressEditedRef.current = false;
    setForm(current => ({ ...current, lat, lng, address: '' }));
    setAddressStatus('loading');
    setLookupError('');
    setError('');
    setPicked(true);
    lookupAddress(lat, lng, sequence);
  }

  function retryAddress() {
    if (!form.lat || !form.lng) return;
    const sequence = ++lookupSequenceRef.current;
    addressEditedRef.current = false;
    setForm(current => ({ ...current, address: '' }));
    setAddressStatus('loading');
    setLookupError('');
    setError('');
    lookupAddress(form.lat, form.lng, sequence);
  }

  function submit(event) {
    event.preventDefault();
    if (!form.lat || !form.lng) {
      setError('Marque a localização do cliente no mapa para incluí-lo no mapa de vendas.');
      return;
    }
    if (addressStatus === 'loading') {
      setError('Aguarde a busca automática do endereço ou preencha o endereço manualmente.');
      addressRef.current?.focus();
      return;
    }
    if (!form.address.trim()) {
      setError('Informe o endereço completo do cliente.');
      addressRef.current?.focus();
      return;
    }
    onSave({ ...form, address: form.address.trim(), lat: Number(form.lat), lng: Number(form.lng) });
  }

  const hasPoint = form.lat !== '' && form.lng !== '';
  const statusText = {
    idle: hasPoint ? 'Ponto marcado. Confira ou complete o endereço abaixo.' : 'A localização é necessária para calcular as regiões de clientes.',
    loading: 'Buscando o endereço correspondente ao ponto marcado…',
    success: 'Endereço preenchido automaticamente. Confira a rua e o número antes de salvar.',
    edited: 'Endereço editável. As alterações manuais serão mantidas.',
    error: lookupError || 'Não foi possível localizar automaticamente. Preencha o endereço manualmente.'
  };

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <section className="crm-modal" role="dialog" aria-modal="true" aria-labelledby="client-form-title">
      <button className="modal-close" onClick={onClose} aria-label="Fechar formulário" disabled={busy}><X size={20}/></button>
      <span className="eyebrow">BASE DE CLIENTES</span>
      <h2 id="client-form-title">{initialValue ? 'Editar cliente' : 'Cadastrar cliente'}</h2>
      <p>Registre os dados do cliente. Ao marcar o mapa, o endereço será localizado e preenchido automaticamente.</p>
      <form onSubmit={submit} className="crm-form">
        <label>Nome completo<input required minLength="2" maxLength="120" autoComplete="name" value={form.name} onChange={e => update('name', e.target.value)} placeholder="Nome do cliente"/></label>
        <div className="crm-form-grid">
          <label>Telefone / WhatsApp<input required maxLength="24" autoComplete="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="(34) 99999-9999"/></label>
          <label>E-mail<input type="email" maxLength="160" autoComplete="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="cliente@email.com"/></label>
        </div>
        <div className="crm-location-block">
          <div className="crm-step-heading"><span>1</span><div><b>Localização do cliente</b><small>Clique no mapa para marcar. Arraste o pino para ajustar a posição.</small></div></div>
          <LocationPicker value={hasPoint ? [Number(form.lat), Number(form.lng)] : null} onPick={choosePoint}/>
          <div className={'crm-point-status ' + (addressStatus === 'success' ? 'selected' : '') + (addressStatus === 'error' ? ' failed' : '') + (addressStatus === 'loading' ? ' searching' : '')}>
            {addressStatus === 'loading' ? <LoaderCircle size={15} className="crm-geocode-spinner"/> :
              addressStatus === 'success' ? <CheckCircle2 size={15}/> :
              addressStatus === 'error' ? <AlertCircle size={15}/> :
              addressStatus === 'edited' ? <PencilLine size={15}/> : <MapPin size={15}/>}
            <span>{statusText[addressStatus]}</span>
            {addressStatus === 'error' && <button type="button" className="crm-retry-geocode" onClick={retryAddress} disabled={busy}><RotateCw size={13}/> Tentar novamente</button>}
          </div>
        </div>
        <label className="crm-address-field"><span className="crm-step-heading inline"><span>2</span><b>Endereço completo</b></span>
          <input
            ref={addressRef}
            required
            maxLength="200"
            autoComplete="street-address"
            value={form.address}
            onChange={e => update('address', e.target.value)}
            placeholder={addressStatus === 'loading' ? 'Buscando endereço…' : 'Rua, número, bairro, cidade - UF'}
          />
          <small>A consulta envia somente as coordenadas ao OpenStreetMap, não o nome, telefone ou e-mail. Confira o número e complete o endereço.</small>
        </label>
        <label>Observações<textarea maxLength="1000" rows="3" value={form.notes} onChange={e => update('notes', e.target.value)} placeholder="Informações importantes sobre o cliente (opcional)."/></label>
        <div className="crm-form-note"><ShieldCheck size={15}/>Os dados ficam associados à sua conta e não são exibidos publicamente.</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="crm-form-actions"><button type="button" className="button button-quiet" onClick={onClose} disabled={busy}>Cancelar</button><button className="button button-primary" disabled={busy || addressStatus === 'loading'}>{busy ? 'Salvando…' : initialValue ? 'Salvar alterações' : 'Cadastrar cliente'}</button></div>
      </form>
    </section>
  </div>;
}