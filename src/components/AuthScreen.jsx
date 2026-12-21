import { useState } from 'react';
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck, Sparkles, LoaderCircle } from 'lucide-react';
import { supabase } from '../lib/supabase.js';

export function AuthScreen({ onBack }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function continueWithGoogle() {
    if (!supabase) {
      setError('O login ainda não está conectado. Configure as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no Render.');
      return;
    }
    setBusy(true);
    setError('');
    const redirectTo = new URL(window.location.href);
    redirectTo.searchParams.set('auth', '1');
    redirectTo.hash = '';
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo.toString(),
        queryParams: { prompt: 'select_account' }
      }
    });
    if (oauthError) {
      setError(oauthError.message || 'Não foi possível iniciar o login com Google.');
      setBusy(false);
    }
  }

  return <main className="auth-screen">
    <div className="auth-glow auth-glow-one" aria-hidden="true" />
    <div className="auth-glow auth-glow-two" aria-hidden="true" />
    <header className="auth-topbar">
      <a className="auth-brand" href="/" onClick={event => { event.preventDefault(); onBack(); }}>
        <span className="auth-brand-mark"><MapPin size={20} strokeWidth={2.5}/></span>
        <span>onda<span>quente</span><small>CRM · GESTÃO DE VENDAS</small></span>
      </a>
      {onBack && <button className="auth-back" onClick={onBack}><ArrowLeft size={16}/> Voltar</button>}
    </header>
    <section className="auth-layout">
      <div className="auth-story">
        <span className="auth-kicker"><Sparkles size={14}/> GESTÃO COMERCIAL INTELIGENTE</span>
        <h1>Seus clientes<br/>e resultados<br/><em>em movimento.</em></h1>
        <p>Gerencie sua carteira de clientes, acompanhe as vendas e descubra onde estão suas regiões de maior conversão.</p>
        <div className="auth-trust"><span><ShieldCheck size={17}/></span><div><b>Uma conta. Todo o seu comercial.</b><small>Autenticação segura com sua conta Google.</small></div></div>
        <div className="auth-orbit" aria-hidden="true"><span className="orbit-ring orbit-ring-a"/><span className="orbit-ring orbit-ring-b"/><span className="orbit-pin"><MapPin size={27}/></span><i className="orbit-dot orbit-dot-a"/><i className="orbit-dot orbit-dot-b"/><i className="orbit-dot orbit-dot-c"/></div>
      </div>
      <div className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-card-symbol"><MapPin size={22}/></div>
          <span className="auth-card-eyebrow">ACESSO AO PAINEL COMERCIAL</span>
          <h2>Entre no seu<br/><em>painel de vendas.</em></h2>
          <p>Acesse sua conta Google para consultar clientes, registrar vendas e acompanhar resultados.</p>
          <button className="auth-google-button" onClick={continueWithGoogle} disabled={busy}>
            {busy ? <LoaderCircle className="auth-spinner" size={19}/> : <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.7a12 12 0 0 1 0-7.4V15H5.9a20 20 0 0 0 0 18l6.9-5.3Z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.3c1.6-4.7 6-8.2 11.2-8.2Z"/></svg>}
            {busy ? 'Conectando ao Google…' : 'Continuar com Google'}
            {!busy && <ArrowRight size={17} className="auth-google-arrow"/>}
          </button>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <div className="auth-divider"><span>ACESSO PROTEGIDO</span></div>
          <div className="auth-security"><ShieldCheck size={17}/><span>Você será autenticado pelo Google. Sua senha não é compartilhada com o Onda Quente.</span></div>
          <small className="auth-terms">Seus registros comerciais são privados e protegidos por autenticação.</small>
        </div>
        <div className="auth-card-foot"><span>UBERLÂNDIA · MINAS GERAIS</span><span>GESTÃO DE CLIENTES E VENDAS <i>✳</i></span></div>
      </div>
    </section>
    <footer className="auth-footer"><span>ONDA QUENTE © {new Date().getFullYear()}</span><span>GERENCIE. ACOMPANHE. CRESÇA.</span></footer>
  </main>;
}
