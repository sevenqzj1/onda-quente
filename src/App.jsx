import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, BarChart3, LayoutDashboard, LogOut, MapPinned, Plus, ShoppingCart, Users
} from 'lucide-react';
import { supabase } from './lib/supabase.js';
import { loadCrmData, removeClient, removeSale, saveClient, saveSale } from './lib/crm.js';
import { AuthScreen } from './components/AuthScreen.jsx';
import { ClientForm } from './components/ClientForm.jsx';
import { SaleForm } from './components/SaleForm.jsx';
import { Dashboard } from './components/Dashboard.jsx';
import { ClientsPage } from './components/ClientsPage.jsx';
import { SalesPage } from './components/SalesPage.jsx';
import { MapView } from './components/MapView.jsx';
import './styles.css';

const pages = {
  dashboard: { label: 'Dashboard', title: 'Visão geral' },
  clients: { label: 'Clientes', title: 'Gerenciamento de clientes' },
  sales: { label: 'Vendas', title: 'Gerenciamento de vendas' },
  map: { label: 'Mapa de clientes', title: 'Mapa de concentração' }
};

const navigation = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'clients', icon: Users },
  { id: 'sales', icon: ShoppingCart },
  { id: 'map', icon: MapPinned }
];

export default function App() {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [clients, setClients] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [clientModal, setClientModal] = useState(null);
  const [saleModal, setSaleModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return undefined;
    }
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (!error) setSession(data.session);
      setAuthChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthChecking(false);
      if (event === 'SIGNED_IN') setNotice('Acesso realizado com sucesso.');
      if (event === 'SIGNED_OUT') {
        setClients([]);
        setSales([]);
        setPage('dashboard');
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    setDataError('');
    try {
      const data = await loadCrmData();
      setClients(data.clients);
      setSales(data.sales);
    } catch (error) {
      setDataError(error.message || 'Não foi possível carregar os dados comerciais.');
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user?.id) refresh();
  }, [session?.user?.id, refresh]);

  function openNewClient() {
    setClientModal({ client: null });
  }

  function openEditClient(client) {
    setClientModal({ client });
  }

  function openNewSale(clientId = null) {
    if (!clients.length) {
      setPage('clients');
      setNotice('Cadastre um cliente antes de registrar uma venda.');
      return;
    }
    setSaleModal({ sale: null, clientId });
  }

  function openEditSale(sale) {
    setSaleModal({ sale, clientId: sale.client_id });
  }

  async function handleClientSave(values) {
    setSaving(true);
    try {
      await saveClient(values, clientModal?.client?.id || null);
      await refresh();
      setClientModal(null);
      setNotice(clientModal?.client ? 'Cliente atualizado.' : 'Cliente cadastrado com sucesso.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível salvar o cliente.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaleSave(values) {
    setSaving(true);
    try {
      await saveSale(values, saleModal?.sale?.id || null);
      await refresh();
      setSaleModal(null);
      setNotice(saleModal?.sale ? 'Venda atualizada.' : 'Venda registrada com sucesso.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível salvar a venda.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClientDelete(client) {
    const count = sales.filter(sale => sale.client_id === client.id).length;
    const detail = count ? ' Isso também excluirá ' + count + (count === 1 ? ' venda vinculada.' : ' vendas vinculadas.') : '';
    if (!window.confirm('Excluir o cliente ' + client.name + '?' + detail + ' Esta ação não pode ser desfeita.')) return;
    try {
      await removeClient(client.id);
      await refresh();
      setNotice('Cliente removido.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível excluir o cliente.');
    }
  }

  async function handleSaleDelete(sale) {
    if (!window.confirm('Excluir este registro de venda? Esta ação não pode ser desfeita.')) return;
    try {
      await removeSale(sale.id);
      await refresh();
      setNotice('Venda removida.');
    } catch (error) {
      setNotice(error.message || 'Não foi possível excluir a venda.');
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setNotice('Não foi possível sair: ' + error.message);
  }

  function selectMapClient(client) {
    setPage('clients');
    setNotice('Cliente selecionado: ' + client.name);
  }

  if (authChecking) {
    return <main className="auth-loading"><Activity size={24}/><span>Verificando acesso seguro…</span></main>;
  }

  if (!session) return <AuthScreen/>;

  const currentPage = pages[page] || pages.dashboard;

  return <div className="crm-shell">
    <aside className="crm-sidebar">
      <a className="brand crm-brand" href="/" aria-label="Onda Quente, início">
        <img className="brand-logo" src="/onda-quente-logo.svg" alt=""/>
        <span>onda<span>quente</span><small>CRM · GESTÃO DE VENDAS</small></span>
      </a>
      <div className="crm-sidebar-intro"><span className="eyebrow">CENTRO DE COMANDO</span><h2>Controle seu crescimento.</h2><p>Clientes, vendas e inteligência geográfica em um só painel.</p></div>
      <span className="crm-nav-label">MENU PRINCIPAL</span>
      <nav className="crm-nav" aria-label="Navegação principal">
        {navigation.map(({ id, icon: Icon }) => <button key={id} className={page === id ? 'crm-nav-item active' : 'crm-nav-item'} onClick={() => setPage(id)} aria-current={page === id ? 'page' : undefined}>
          <Icon size={17}/><span>{pages[id].label}</span>
          {id === 'clients' && <small>{clients.length}</small>}
          {id === 'sales' && <small>{sales.length}</small>}
        </button>)}
      </nav>
      <div className="crm-sidebar-bottom">
        <div className="crm-user-card"><span className="crm-user-avatar">{(session.user.email || 'U').slice(0, 1).toUpperCase()}</span><div><b>{session.user.user_metadata?.full_name || 'Sua conta'}</b><small>{session.user.email}</small></div></div>
        <button className="crm-logout" onClick={signOut}><LogOut size={16}/> Sair da conta</button>
        <small className="crm-version">ONDA QUENTE · CRM DE VENDAS</small>
      </div>
    </aside>

    <main className="crm-main">
      <header className="crm-topbar">
        <div><span className="eyebrow">GERENCIAMENTO COMERCIAL</span><h1>{currentPage.title}</h1></div>
        <div className="crm-top-actions"><span className="crm-top-date">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date())}</span><button className="button button-primary" onClick={() => openNewSale()}><Plus size={16}/> Nova venda</button></div>
      </header>

      {dataError && <div className="crm-alert" role="alert">{dataError}<button onClick={refresh}>Tentar novamente</button></div>}
      {loading && !clients.length && !sales.length ? <div className="crm-loading"><Activity size={22}/>Carregando dados comerciais…</div> : <>
        {page === 'dashboard' && <Dashboard clients={clients} sales={sales} onNavigate={setPage} onNewClient={openNewClient} onNewSale={() => openNewSale()} onSelectClient={selectMapClient}/>}
        {page === 'clients' && <ClientsPage clients={clients} sales={sales} onCreate={openNewClient} onEdit={openEditClient} onDelete={handleClientDelete} onNewSale={openNewSale}/>}
        {page === 'sales' && <SalesPage clients={clients} sales={sales} onCreate={() => openNewSale()} onEdit={openEditSale} onDelete={handleSaleDelete}/>}
        {page === 'map' && <section className="page-content map-page-content">
          <div className="page-title-row"><div><span className="eyebrow">INTELIGÊNCIA GEOGRÁFICA</span><h2>Mapa de clientes convertidos</h2><p>As regiões ficam mais quentes conforme aumenta a concentração de clientes com vendas concluídas.</p></div></div>
          <MapView clients={clients} sales={sales} onSelect={selectMapClient}/>
          <div className="map-page-legend-note"><span><i className="legend-cold"/> Baixa presença</span><span><i className="legend-orange"/> Concentração média</span><span><i className="legend-red"/> Alta concentração</span><p>O mapa considera apenas clientes com pelo menos uma venda concluída e coordenadas cadastradas. Regiões frias indicam poucos ou nenhum cliente convertido na base, não ausência de procura no mercado.</p></div>
        </section>}
      </>}

      <footer className="crm-footer"><span>ONDA QUENTE <i>·</i> CRM DE VENDAS</span><span>Dados privados da sua conta</span></footer>
    </main>

    {clientModal && <ClientForm key={clientModal.client?.id || 'new-client'} initialValue={clientModal.client} onClose={() => !saving && setClientModal(null)} onSave={handleClientSave} busy={saving}/>}
    {saleModal && <SaleForm key={saleModal.sale?.id || 'new-sale'} clients={clients} initialValue={saleModal.sale} presetClientId={saleModal.clientId} onClose={() => !saving && setSaleModal(null)} onSave={handleSaleSave} busy={saving}/>}
    {notice && <div className="toast crm-toast" role="status" aria-live="polite">{notice}<button aria-label="Fechar aviso" onClick={() => setNotice('')}>×</button></div>}
  </div>;
}