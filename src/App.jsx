import { useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Search, MapPin, ArrowUpRight, Menu, X, Navigation, SlidersHorizontal, Plus, LocateFixed, Flame, ChevronDown, Store, Phone, Clock3, MapPinned, Sparkles, ShieldCheck } from 'lucide-react'
import { categories, initialBusinesses } from './data'
import 'leaflet/dist/leaflet.css'

const center = [-18.9186, -48.2772]
const markerIcon = new L.DivIcon({ className: 'oq-marker-wrap', html: '<span class="oq-marker"><span></span></span>', iconSize: [30, 38], iconAnchor: [15, 34], popupAnchor: [0, -32] })

function Recenter({ position }) {
  const map = useMap()
  if (position) map.setView(position, 14, { animate: true })
  return null
}

function MapView({ businesses, selected, onSelect, userPosition }) {
  return <MapContainer center={center} zoom={13} scrollWheelZoom className="map-canvas">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {businesses.map((business) => <Marker key={business.id} position={[business.lat, business.lng]} icon={markerIcon} eventHandlers={{ click: () => onSelect(business.id) }}>
      <Popup><strong>{business.name}</strong><br />{business.categoryLabel}</Popup>
    </Marker>)}
    {userPosition && <Marker position={userPosition}><Popup>Você está aqui</Popup></Marker>}
    <Recenter position={selected ? [selected.lat, selected.lng] : null} />
  </MapContainer>
}

function App() {
  const [businesses, setBusinesses] = useState(() => {
    try { return JSON.parse(localStorage.getItem('oq-businesses') || '[]') } catch { return initialBusinesses }
  })
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('todos')
  const [selectedId, setSelectedId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userPosition, setUserPosition] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'alimentacao', address: '', phone: '', description: '' })
  const [notice, setNotice] = useState('')
  const visible = useMemo(() => businesses.filter(b => (category === 'todos' || b.category === category) && (b.name + ' ' + b.address + ' ' + b.categoryLabel).toLowerCase().includes(query.toLowerCase())), [businesses, category, query])
  const selected = businesses.find(b => b.id === selectedId)
  const categoryLabel = (id) => categories.find(c => c.id === id)?.label || 'Comércio'

  function locateMe() {
    if (!navigator.geolocation) { setNotice('Seu navegador não oferece localização.'); return }
    navigator.geolocation.getCurrentPosition(({ coords }) => { setUserPosition([coords.latitude, coords.longitude]); setNotice('Localização encontrada.') }, () => setNotice('Não foi possível acessar sua localização. Verifique a permissão do navegador.'), { enableHighAccuracy: true, timeout: 10000 })
  }

  function submitBusiness(e) {
    e.preventDefault()
    const item = { ...form, id: crypto.randomUUID(), categoryLabel: categoryLabel(form.category), lat: center[0], lng: center[1], createdAt: new Date().toISOString() }
    const next = [...businesses, item]
    setBusinesses(next)
    localStorage.setItem('oq-businesses', JSON.stringify(next))
    setSelectedId(item.id)
    setCategory('todos')
    setQuery('')
    setShowForm(false)
    setForm({ name: '', category: 'alimentacao', address: '', phone: '', description: '' })
    setNotice('Cadastro salvo neste navegador. A publicação global será ativada com o banco de dados.')
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Onda Quente início"><span className="brand-symbol"><Flame size={22} fill="currentColor" /></span><span>onda<span className="brand-hot">quente</span><small>SEU COMÉRCIO NO RADAR</small></span></a>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#explorar" onClick={() => setMenuOpen(false)}>Explorar</a><a href="#categorias" onClick={() => setMenuOpen(false)}>Categorias</a><a href="#sobre" onClick={() => setMenuOpen(false)}>Como funciona</a>
      </nav>
      <div className="top-actions"><button className="btn btn-ghost desktop-only" onClick={() => setShowForm(true)}>Cadastrar empresa</button><button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={17}/> Anunciar empresa</button><button className="mobile-menu" aria-label="Abrir menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> CONECTANDO QUEM PROCURA A QUEM FAZ</div><h1>O que você<br/>precisa está <em>por perto.</em></h1><p>Descubra empresas, comércios e serviços em Uberlândia. Explore o mapa, encontre o que procura e fortaleça quem movimenta a cidade.</p>
          <div className="hero-search"><Search size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="O que você está procurando?" aria-label="Buscar empresas"/><button onClick={() => document.getElementById('explorar')?.scrollIntoView({ behavior: 'smooth' })}>Buscar <ArrowUpRight size={17}/></button></div>
          <div className="hero-meta"><span><MapPin size={15}/> Uberlândia, MG</span><span className="meta-separator"/> <span>Descoberta local, sem complicação.</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-glow"/><div className="hero-pin"><MapPin size={38} fill="currentColor"/></div><div className="float-card card-a"><span className="float-icon"><Store size={16}/></span><span><b>Comércio local</b><small>Mais perto de você</small></span></div><div className="float-card card-b"><span className="float-icon orange"><Flame size={16}/></span><span><b>Onda Quente</b><small>Seu negócio em evidência</small></span></div><div className="art-caption">UBERLÂNDIA <span>•</span> MINAS GERAIS</div></div>
      </section>

      <section className="category-section" id="categorias"><div className="section-heading"><div><span className="eyebrow muted">EXPLORE POR SEGMENTO</span><h2>O que você procura hoje?</h2></div><span className="section-side-note">Encontre seu próximo lugar favorito.</span></div><div className="category-strip">{categories.map(({ id, label, icon: Icon }) => <button key={id} className={category === id ? 'category-chip active' : 'category-chip'} onClick={() => { setCategory(id); document.getElementById('explorar')?.scrollIntoView({ behavior: 'smooth' }) }}><Icon size={18}/><span>{label}</span></button>)}</div></section>

      <section className="explore-section" id="explorar"><div className="explore-heading"><div><span className="eyebrow muted">RADAR LOCAL</span><h2>Encontre no mapa<span className="heading-period">.</span></h2><p>Explore estabelecimentos e serviços pela região.</p></div><div className="map-actions"><button className="btn btn-outline" onClick={locateMe}><LocateFixed size={16}/> Perto de mim</button><button className="btn btn-outline filter-button" onClick={() => { setCategory('todos'); setQuery('') }}><SlidersHorizontal size={16}/> Limpar filtros</button></div></div>
        <div className="radar-layout"><div className="map-frame"><div className="map-top-label"><span className="map-live-dot"/><span>RADAR DE UBERLÂNDIA</span><span className="map-label-divider"/> <span>{visible.length} {visible.length === 1 ? 'resultado' : 'resultados'}</span></div><MapView businesses={visible} selected={selected} onSelect={setSelectedId} userPosition={userPosition}/><div className="map-credit">Mapa © OpenStreetMap</div></div>
          <aside className="results-panel"><div className="results-title"><div><h3>Na sua região</h3><span>{visible.length} estabelecimentos encontrados</span></div><button className="icon-button" title="Limpar busca" onClick={() => { setQuery(''); setCategory('todos') }}><SlidersHorizontal size={17}/></button></div>
            {visible.length ? <div className="business-list">{visible.map(b => <button key={b.id} className={selectedId === b.id ? 'business-card selected' : 'business-card'} onClick={() => setSelectedId(b.id)}><span className="business-avatar"><Store size={20}/></span><span className="business-info"><b>{b.name}</b><small>{b.categoryLabel}</small><small className="business-address"><MapPin size={12}/>{b.address}</small></span><ArrowUpRight size={17} className="business-arrow"/></button>)}</div> : <div className="empty-results"><div className="empty-icon"><MapPinned size={24}/></div><h4>Seu próximo achado começa aqui.</h4><p>Ainda não há empresas cadastradas nesta busca. Conhece um comércio da região? Ajude a colocar esse negócio no radar.</p><button className="btn btn-primary full" onClick={() => setShowForm(true)}><Plus size={16}/> Cadastrar primeira empresa</button></div>}
            <div className="results-foot"><ShieldCheck size={14}/> Empresas cadastradas pela comunidade</div>
          </aside>
        </div>
      </section>

      <section className="business-cta" id="sobre"><div className="cta-icon"><Flame size={25} fill="currentColor"/></div><div><span className="eyebrow">VOCÊ TEM UM NEGÓCIO?</span><h2>Coloque sua empresa no radar.</h2><p>Apresente seu trabalho para quem está procurando por você em Uberlândia.</p></div><button className="btn btn-light" onClick={() => setShowForm(true)}>Quero divulgar minha empresa <ArrowUpRight size={17}/></button></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-symbol"><Flame size={19} fill="currentColor"/></span><span>onda<span className="brand-hot">quente</span><small>SEU COMÉRCIO NO RADAR</small></span></a><span>Feito para aproximar Uberlândia de quem faz a cidade acontecer.</span><span>© {new Date().getFullYear()} Onda Quente</span></footer>

    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Fechar aviso"><X size={15}/></button></div>}
    {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><section className="business-modal" role="dialog" aria-modal="true" aria-labelledby="form-title" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowForm(false)} aria-label="Fechar"><X/></button><span className="eyebrow">CADASTRO DE ESTABELECIMENTO</span><h2 id="form-title">Coloque seu negócio no radar.</h2><p className="modal-intro">Preencha os dados para visualizar como sua empresa aparece na plataforma.</p><form onSubmit={submitBusiness}><label>Nome da empresa<input required maxLength="80" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Ex.: Nome do seu negócio"/></label><label>Categoria<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>{categories.filter(c => c.id !== 'todos').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label>Endereço<input required maxLength="140" value={form.address} onChange={e => setForm({...form, address:e.target.value})} placeholder="Rua, número, bairro"/></label><label>WhatsApp ou telefone<input value={form.phone} maxLength="24" onChange={e => setForm({...form, phone:e.target.value})} placeholder="(34) 99999-9999"/></label><label>Descrição<textarea maxLength="240" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Conte brevemente o que sua empresa oferece."/></label><div className="form-note"><ShieldCheck size={15}/> Protótipo: o cadastro fica salvo apenas neste navegador, ainda não é publicado para outros usuários.</div><button className="btn btn-primary full" type="submit">Salvar cadastro <ArrowUpRight size={17}/></button></form></section></div>}
  </div>
}
export default App