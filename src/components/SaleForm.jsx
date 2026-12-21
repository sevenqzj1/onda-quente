import { useState } from 'react';
import { X, TrendingUp } from 'lucide-react';

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

export function SaleForm({ clients, initialValue, presetClientId, onClose, onSave, busy }) {
  const [form, setForm] = useState(() => ({
    client_id: initialValue?.client_id || presetClientId || clients[0]?.id || '',
    amount: initialValue?.amount == null ? '' : String(initialValue.amount),
    sale_date: initialValue?.sale_date || today(),
    status: initialValue?.status || 'completed',
    description: initialValue?.description || ''
  }));
  const [error, setError] = useState('');

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    const amount = Number(String(form.amount).replace(',', '.'));
    if (!form.client_id) return setError('Cadastre um cliente antes de registrar uma venda.');
    if (!Number.isFinite(amount) || amount <= 0) return setError('Informe um valor de venda maior que zero.');
    if (!form.sale_date) return setError('Informe a data da venda.');
    setError('');
    onSave({ ...form, amount });
  }

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !busy) onClose(); }}>
    <section className="crm-modal sale-modal" role="dialog" aria-modal="true" aria-labelledby="sale-form-title">
      <button className="modal-close" onClick={onClose} aria-label="Fechar formulário" disabled={busy}><X size={20}/></button>
      <span className="eyebrow">CONTROLE COMERCIAL</span>
      <h2 id="sale-form-title">{initialValue ? 'Editar venda' : 'Registrar venda'}</h2>
      <p>Associe a venda a um cliente para atualizar os indicadores e o mapa de clientes convertidos.</p>
      <form onSubmit={submit} className="crm-form">
        <label>Cliente<select required value={form.client_id} onChange={e => update('client_id', e.target.value)}>
          <option value="">Selecione um cliente</option>
          {clients.map(client => <option key={client.id} value={client.id}>{client.name}</option>)}
        </select></label>
        <label>Valor vendido (R$)<input required type="number" min="0.01" step="0.01" inputMode="decimal" value={form.amount} onChange={e => update('amount', e.target.value)} placeholder="0,00"/></label>
        <div className="crm-form-grid">
          <label>Data da venda<input required type="date" value={form.sale_date} onChange={e => update('sale_date', e.target.value)}/></label>
          <label>Situação<select value={form.status} onChange={e => update('status', e.target.value)}>
            <option value="completed">Concluída</option><option value="pending">Em negociação</option><option value="cancelled">Cancelada</option>
          </select></label>
        </div>
        <label>Descrição / produto / serviço<textarea rows="3" maxLength="1000" value={form.description} onChange={e => update('description', e.target.value)} placeholder="O que foi vendido? (opcional)"/></label>
        <div className="crm-form-note"><TrendingUp size={15}/>Somente vendas concluídas entram no faturamento e aquecem a região do cliente no mapa.</div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="crm-form-actions"><button type="button" className="button button-quiet" onClick={onClose} disabled={busy}>Cancelar</button><button className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : initialValue ? 'Salvar alterações' : 'Salvar venda'}</button></div>
      </form>
    </section>
  </div>;
}