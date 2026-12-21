import { useEffect, useMemo, useState } from 'react';
import { MapView } from './components/MapView.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { BusinessForm } from './components/BusinessForm.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { AuthScreen } from './components/AuthScreen.jsx';
import { loadBusinesses, saveBusiness } from './lib/businesses.js';
import { supabase } from './lib/supabase.js';
import { categories } from './data.js';
import './styles.css';

export default function App() {
  const [businesses, setBusinesses] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todos');
  const [selectedId, setSelectedId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(() => new URLSearchParams(window.location.search).get('auth') !== '0');
  const [cookieChoice, setCookieChoice] = useState(() => {
    try { return window.localStorage.getItem('oq-cookie-consent-v1'); } catch { return null; }
  });

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && !error) setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === 'SIGNED_IN' && nextSession) {
        setAuthOpen(false);
        const url = new URL(window.location.href);
        url.searchParams.delete('auth');
        window.history.replaceState({}, '', url.toString());
        setNotice('Login realizado com sucesso.');
      }
      if (event === 'SIGNED_OUT') setNotice('Você saiu da sua conta.');
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    loadBusinesses().then(data => { if (active) setBusinesses(data); })
      .catch(() => { if (active) setNotice('Não foi possível carregar os cadastros.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => businesses.filter(item =>
    (category === 'todos' || item.category === category) &&
    [item.name, item.address, item.categoryLabel].join(' ').toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))
  ), [businesses, category, query]);
  const selected = businesses.find(item => item.id === selectedId) || null;

  function openBusinessForm() {
    if (!session) {
      setAuthOpen(true);
      setNotice('Entre com sua conta Google para cadastrar uma empresa.');
      return;
    }
    setFormOpen(true);
  }

  async function handleSubmit(form) {
    if (!session) {
      setAuthOpen(true);
      setNotice('Entre com sua conta Google antes de enviar um cadastro.');
      return;
    }
    try {
      const saved = await saveBusiness(form);
      if (saved.status === 'local') setBusinesses(current => [saved, ...current]);
      setSelectedId(saved.status === 'local' ? saved.id : null);
      setCategory('todos');
      setQuery('');
      setFormOpen(false);
      setNotice(saved.status === 'pending'
        ? 'Cadastro enviado para análise. Ele aparecerá publicamente após aprovação.'
        : 'Cadastro salvo neste navegador. Para compartilhar com todos, conecte o banco de dados.');
      return true;
    } catch (error) {
      setNotice(error.message || 'Não foi possível salvar o cadastro.');
      return false;
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setNotice('Não foi possível sair da conta: ' + error.message);
  }

  function locate() {
    if (!navigator.geolocation) return setNotice('Este navegador não oferece localização.');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setUserLocation([coords.latitude, coords.longitude]),
      () => setNotice('Permita o acesso à localização para centralizar o mapa.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  if (authOpen && !session) return <AuthScreen onBack={() => {
    setAuthOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set('auth', '0');
    window.history.replaceState({}, '', url.toString());
  }} />;

  function chooseCookies(choice) {
    try { window.localStorage.setItem('oq-cookie-consent-v1', choice); } catch { /* consent remains usable for this session */ }
    setCookieChoice(choice);
  }

  return <div className="app-shell">
    <Sidebar businesses={businesses} category={category} onCategory={setCategory}
      query={query} onQuery={setQuery} onCreate={openBusinessForm} />
    <main className="main-content">
      <header className="topbar">
        <div><span className="eyebrow">RADAR DE COMÉRCIO LOCAL</span><h1>Uberlândia <span>· MG</span></h1></div>
        <div className="topbar-actions"><span className="map-provider"><i /> OpenStreetMap</span>
          <button className="button button-quiet" onClick={locate}>Minha localização</button>
          {session ? <div className="account-control"><span className="account-email">{session.user.email}</span><button className="button button-quiet" onClick={signOut}>Sair</button></div>
            : <button className="button button-quiet" onClick={() => setAuthOpen(true)}>Entrar</button>}
          <button className="button button-primary" onClick={openBusinessForm}>Cadastrar empresa</button>
        </div>
      </header>
      <section className="map-section" aria-label="Mapa de empresas em Uberlândia">
        <div className="map-heading"><span>MAPA DA CIDADE</span><span>{visible.length} {visible.length === 1 ? 'resultado' : 'resultados'}</span></div>
        <MapView businesses={businesses} selected={selected} userLocation={userLocation} onSelect={item => setSelectedId(item.id)} />
      </section>
      <p className="data-note"><strong>Sobre as zonas:</strong> os círculos de referência são ilustrativos. A intensidade real do mapa é calculada somente com empresas que possuem coordenadas verificadas.</p>
      <ResultsPanel businesses={visible} selected={selected} loading={loading} onSelect={item => setSelectedId(item.id)} onClear={() => setSelectedId(null)} onCreate={openBusinessForm} />
      <footer className="footer"><span>ONDA QUENTE <i>·</i> SEU COMÉRCIO NO RADAR</span><span>Mapa gratuito · OpenStreetMap</span></footer>
    </main>
    {notice && <div className="toast" role="status" aria-live="polite">{notice}<button aria-label="Fechar aviso" onClick={() => setNotice('')}>×</button></div>}
    {formOpen && <BusinessForm onClose={() => setFormOpen(false)} onSubmit={handleSubmit} />}
    {!cookieChoice && <section className="cookie-banner" role="dialog" aria-label="Preferências de cookies">
      <div className="cookie-copy"><strong>Este site utiliza cookies</strong><p>Usamos armazenamento essencial para manter sua sessão e salvar temporariamente o formulário de cadastro neste dispositivo. Você pode aceitar todos ou permitir somente o essencial. Não usamos cookies de publicidade.</p></div>
      <div className="cookie-actions">
        <button className="button button-quiet" onClick={() => chooseCookies('essential')}>Somente essenciais</button>
        <button className="button button-primary" onClick={() => chooseCookies('all')}>Aceitar cookies</button>
      </div>
    </section>}
  </div>;
}
