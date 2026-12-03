
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import {
  Gift, Sparkles, Crown, Star, RefreshCw, Layers,
  Trophy, Lock, CheckCircle, Package, X, Search,
  Snowflake, ChevronDown
} from 'lucide-react'

const API_URL = 'https://valorant-api.com/v1/agents?isPlayableCharacter=true'

const rarityInfo = {
  common: { label: 'Commune', color: '#A1A1AA' },
  rare: { label: 'Rare', color: '#38BDF8' },
  epic: { label: 'Épique', color: '#C084FC' },
  legendary: { label: 'Légendaire', color: '#FBBF24' },
  secret: { label: 'Secrète', color: '#FB7185' },
  mythic: { label: 'Mythique', color: '#E879F9' }
}

const rarityForIndex = index => {
  if (index === 0) return 'secret'
  if (index < 4) return 'legendary'
  if (index < 10) return 'epic'
  if (index < 18) return 'rare'
  return 'common'
}

export default function Collection() {
  const [user, setUser] = useState(null)
  const [agents, setAgents] = useState([])
  const [ownedCards, setOwnedCards] = useState([])
  const [balance, setBalance] = useState(0)
  const [dailyAvailable, setDailyAvailable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [revealedCards, setRevealedCards] = useState([])
  const [showReveal, setShowReveal] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('name')

  const loadAgents = useCallback(async () => {
    const response = await fetch(API_URL)
    if (!response.ok) throw new Error('Impossible de charger les agents VALORANT.')

    const json = await response.json()
    const list = (json.data || [])
      .filter(agent => agent.isPlayableCharacter && agent.displayIcon)
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'fr'))
      .map((agent, index) => ({
        id: agent.uuid,
        agent_name: agent.displayName,
        image_url: agent.displayIcon,
        rarity: agent.displayName.toLowerCase() === 'sage'
          ? 'mythic'
          : rarityForIndex(index),
        collection_name: 'VALORANT'
      }))

    setAgents(list)
    return list
  }, [])

  const loadCollection = useCallback(async currentUser => {
    if (!currentUser) return

    const [cardsResult, walletResult, openingsResult] = await Promise.all([
      supabase.from('user_cards').select('card_id').eq('user_id', currentUser.id),
      supabase.from('member_wallets').select('balance').eq('user_id', currentUser.id).maybeSingle(),
      supabase.from('card_pack_openings').select('opened_at, pack_type').eq('user_id', currentUser.id).order('opened_at', { ascending: false })
    ])

    if (cardsResult.error) throw cardsResult.error
    if (walletResult.error) throw walletResult.error
    if (openingsResult.error) throw openingsResult.error

    const userRows = cardsResult.data || []
    const ids = [...new Set(userRows.map(card => card.card_id).filter(Boolean))]
    let catalog = []

    if (ids.length) {
      const result = await supabase
        .from('card_catalog')
        .select('id, agent_name, image_url, rarity')
        .in('id', ids)

      if (result.error) throw result.error
      catalog = result.data || []
    }

    const catalogMap = new Map(catalog.map(card => [card.id, card]))
    setOwnedCards(userRows.map(row => ({
      ...row,
      card: catalogMap.get(row.card_id) || null
    })))

    setBalance(walletResult.data?.balance ?? 0)

    const lastDaily = (openingsResult.data || [])
      .filter(item => item.pack_type === 'daily')
      .map(item => new Date(item.opened_at).getTime())
      .sort((a, b) => b - a)[0]

    setDailyAvailable(!lastDaily || Date.now() - lastDaily >= 86400000)
  }, [])

  const refreshAll = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError

      const currentUser = data?.user || null
      setUser(currentUser)
      await loadAgents()

      if (currentUser) {
        await loadCollection(currentUser)
      } else {
        setOwnedCards([])
        setBalance(0)
        setDailyAvailable(false)
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }, [loadAgents, loadCollection])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const openPack = async packType => {
    if (!user || opening) return

    setOpening(true)
    setError('')
    setMessage('')
    setRevealedCards([])

    try {
      if (!agents.length) throw new Error('Le catalogue VALORANT est encore en chargement.')
      if (packType === 'daily' && !dailyAvailable) throw new Error('Ton booster quotidien est déjà récupéré.')
      if (packType === 'paid' && balance < 100) throw new Error('Il te faut 100 Flocons pour ce booster.')

      const catalog = agents.map(agent => ({
        id: agent.id,
        agent_name: agent.agent_name,
        image_url: agent.image_url,
        rarity: agent.rarity
      }))

      const { data, error: rpcError } = await supabase.rpc('open_valorant_pack', {
        p_pack_type: packType,
        p_cards: catalog
      })

      if (rpcError) throw rpcError

      const rows = Array.isArray(data) ? data : data ? [data] : []
      if (!rows.length) throw new Error('Aucune carte reçue du serveur.')
      if (rows[0].success === false) throw new Error(rows[0].message || 'Impossible d’ouvrir le booster.')

      const cards = rows.filter(row => row.card_id).map(row => ({
        id: row.card_id,
        agent_name: row.card_name,
        image_url: row.card_image,
        rarity: row.card_rarity
      }))

      if (!cards.length) throw new Error('Aucune carte renvoyée par le serveur.')

      setRevealedCards(cards)
      setShowReveal(true)
      setMessage(rows[0].message || 'Booster ouvert !')
      await loadCollection(user)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Erreur pendant l’ouverture du booster.')
    } finally {
      setOpening(false)
    }
  }

  const ownedCounts = useMemo(() => {
    const counts = {}
    ownedCards.forEach(row => {
      if (row.card_id) counts[row.card_id] = (counts[row.card_id] || 0) + 1
    })
    return counts
  }, [ownedCards])

  const uniqueCount = Object.keys(ownedCounts).length
  const totalCount = agents.length
  const missingCount = Math.max(0, totalCount - uniqueCount)
  const duplicateCount = Math.max(0, ownedCards.length - uniqueCount)
  const progress = totalCount ? Math.round(uniqueCount / totalCount * 100) : 0

  const rarityCounts = useMemo(() => {
    const counts = { common: 0, rare: 0, epic: 0, legendary: 0, secret: 0, mythic: 0 }
    ownedCards.forEach(row => {
      const rarity = row.card?.rarity
      if (rarity && counts[rarity] !== undefined) counts[rarity]++
    })
    return counts
  }, [ownedCards])

  const filteredAgents = useMemo(() => {
    let list = agents.filter(agent => {
      const count = ownedCounts[agent.id] || 0
      const matchesFilter =
        filter === 'all' ||
        (filter === 'owned' && count > 0) ||
        (filter === 'missing' && count === 0) ||
        agent.rarity === filter

      return matchesFilter && agent.agent_name.toLowerCase().includes(search.toLowerCase())
    })

    if (sort === 'rarity') {
      const order = ['mythic', 'secret', 'legendary', 'epic', 'rare', 'common']
      list = [...list].sort((a, b) => order.indexOf(a.rarity) - order.indexOf(b.rarity))
    } else if (sort === 'owned') {
      list = [...list].sort((a, b) => (ownedCounts[b.id] || 0) - (ownedCounts[a.id] || 0))
    }

    return list
  }, [agents, filter, search, sort, ownedCounts])

  const hasMythic = revealedCards.some(card =>
    card.agent_name?.toLowerCase() === 'sage' || card.rarity === 'mythic'
  )

  const styles = `
    .collection-page {
      --purple:#A855F7;
      --pink:#E879F9;
      --text:#F7F0FF;
      --muted:#B9A9C9;
      min-height:100vh;
      padding:clamp(20px,3vw,42px);
      color:var(--text);
      background:
        radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.16),transparent 45%),
        #08060D;
    }
    .collection-page * { box-sizing:border-box; }
    .collection-wrap { width:100%; max-width:1600px; margin:auto; }
    .collection-header {
      display:flex; justify-content:space-between; align-items:flex-end;
      flex-wrap:wrap; gap:20px; margin-bottom:28px;
    }
    .collection-eyebrow {
      display:inline-flex; align-items:center; gap:8px;
      color:#C084FC; font-size:10px; font-weight:900; letter-spacing:2px;
    }
    .collection-title {
      color:#F7F0FF; font-size:clamp(30px,4vw,48px);
      font-weight:950; letter-spacing:-1.5px; margin:12px 0 8px;
    }
    .collection-subtitle { color:var(--muted); margin:0; line-height:1.7; font-size:13px; }
    .collection-refresh {
      display:flex; align-items:center; gap:8px; padding:12px 16px;
      border:1px solid rgba(168,85,247,.3); border-radius:9px;
      background:rgba(168,85,247,.1); color:#E9D5FF;
      font-weight:800; cursor:pointer;
    }
    .collection-stats {
      display:grid; grid-template-columns:repeat(5,minmax(0,1fr));
      gap:13px; margin:22px 0;
    }
    .collection-stat,.collection-panel {
      min-width:0; padding:19px;
      background:linear-gradient(145deg,rgba(33,20,45,.92),rgba(12,8,19,.96));
      border:1px solid rgba(168,85,247,.2); border-radius:13px;
    }
    .collection-stat small {
      display:flex; align-items:center; gap:7px; color:var(--muted);
      font-size:11px; margin-bottom:10px;
    }
    .collection-stat strong { display:block; font-size:clamp(20px,2vw,29px); color:#F7F0FF; font-weight:950; }
    .collection-progress-heading { display:flex; justify-content:space-between; gap:10px; }
    .collection-progress-heading strong { color:#F7F0FF; font-size:13px; }
    .collection-progress {
      height:10px; margin-top:15px; border-radius:20px;
      background:#30243F; overflow:hidden;
    }
    .collection-progress span {
      display:block; height:100%; border-radius:20px;
      background:linear-gradient(90deg,#9333EA,#E879F9);
      transition:width .4s ease;
    }
    .collection-muted { color:var(--muted); font-size:12px; line-height:1.7; }
    .collection-section-title {
      display:flex; align-items:center; gap:10px;
      color:#F7F0FF; font-size:clamp(20px,2.5vw,25px);
      font-weight:900; margin:40px 0 17px;
    }
    .collection-boosters {
      display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px;
    }
    .collection-booster {
      min-width:0; padding:25px; border:1px solid rgba(168,85,247,.25);
      border-radius:15px;
      background:radial-gradient(ellipse at 100% 0%,rgba(168,85,247,.16),transparent 50%),#171020;
    }
    .collection-booster h3 { margin:13px 0 7px; font-size:19px; color:#F7F0FF; }
    .collection-btn {
      display:flex; align-items:center; justify-content:center; gap:9px;
      width:100%; min-height:44px; margin-top:17px; padding:12px 16px;
      border:1px solid rgba(192,132,252,.4); border-radius:9px;
      background:linear-gradient(100deg,#9333EA,#6B21A8);
      color:white; font-weight:850; cursor:pointer;
    }
    .collection-btn:disabled { opacity:.45; cursor:not-allowed; }
    .collection-filters {
      display:flex; flex-wrap:wrap; gap:8px; margin:17px 0;
    }
    .collection-filter {
      padding:9px 13px; border-radius:8px;
      border:1px solid rgba(168,85,247,.25);
      color:#D8B4FE; background:#171020; cursor:pointer;
      font-size:11px; font-weight:800;
    }
    .collection-filter.active {
      background:#7E22CE; border-color:#C084FC; color:white;
    }
    .collection-tools {
      display:flex; align-items:center; justify-content:space-between;
      flex-wrap:wrap; gap:12px; margin:25px 0 15px;
    }
    .collection-search {
      display:flex; align-items:center; gap:9px; flex:1;
      min-width:220px; max-width:420px; padding:11px 13px;
      border:1px solid rgba(168,85,247,.25); border-radius:9px;
      background:#171020; color:#C084FC;
    }
    .collection-search input {
      width:100%; min-width:0; border:0; outline:0;
      background:transparent; color:#F7F0FF; font-size:12px;
    }
    .collection-search input::placeholder { color:#887995; }
    .collection-sort {
      padding:11px 13px; border:1px solid rgba(168,85,247,.25);
      border-radius:9px; background:#171020; color:#E9D5FF;
      font-size:12px; outline:none;
    }
    .collection-grid {
      display:grid;
      grid-template-columns:repeat(auto-fill,minmax(190px,1fr));
      gap:17px;
      align-items:stretch;
    }
    .collection-card {
      --rarity-color:#A1A1AA;
      position:relative; isolation:isolate; overflow:hidden;
      min-width:0; min-height:250px; padding:15px;
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      border:1px solid rgba(168,85,247,.2); border-radius:14px;
      background:linear-gradient(150deg,rgba(33,20,45,.95),rgba(12,8,19,.98));
      text-align:center; transition:transform .25s,border-color .25s,box-shadow .25s;
    }
    .collection-card:hover {
      transform:translateY(-5px);
      border-color:var(--rarity-color);
      box-shadow:0 12px 28px rgba(0,0,0,.3),0 0 18px color-mix(in srgb,var(--rarity-color) 20%,transparent);
    }
    .collection-card img {
      display:block; position:relative; z-index:2;
      width:100%; height:155px; object-fit:contain;
      filter:drop-shadow(0 7px 12px rgba(0,0,0,.3));
      transition:transform .3s;
    }
    .collection-card:hover img { transform:scale(1.06); }
    .collection-card strong {
      position:relative; z-index:2; display:block;
      width:100%; margin-top:10px; color:#F7F0FF;
      font-size:15px; font-weight:900; overflow-wrap:anywhere;
    }
    .collection-card small {
      position:relative; z-index:2; display:flex;
      align-items:center; justify-content:center; gap:5px;
      margin-top:7px; font-size:10px;
    }
    .collection-card.missing img { opacity:.38; filter:grayscale(1); }
    .collection-card.missing { border-style:dashed; }
    .collection-card.rarity-rare { border-color:rgba(56,189,248,.5); }
    .collection-card.rarity-epic { border-color:rgba(192,132,252,.55); }
    .collection-card.rarity-legendary { border-color:rgba(251,191,36,.55); }
    .collection-card.rarity-secret { border-color:rgba(251,113,133,.6); }
    .collection-card.mythic {
      border:2px solid #E879F9;
      background:linear-gradient(145deg,rgba(232,121,249,.18),rgba(126,34,206,.2),#171020);
      box-shadow:0 0 17px rgba(232,121,249,.2),inset 0 0 16px rgba(232,121,249,.08);
    }
    .collection-card.mythic strong { color:#F0ABFC; text-shadow:0 0 10px rgba(232,121,249,.5); }
    .collection-count {
      position:absolute; z-index:4; top:10px; right:10px;
      padding:5px 9px; border-radius:20px;
      background:#7E22CE; color:white; font-size:11px; font-weight:900;
    }
    .collection-alert,.collection-success {
      padding:13px 15px; border-radius:10px; margin:15px 0;
      font-size:12px; line-height:1.7;
    }
    .collection-alert { background:rgba(248,113,113,.1); border:1px solid rgba(248,113,113,.3); color:#FECACA; }
    .collection-success { background:rgba(34,197,94,.1); color:#BBF7D0; }
    .collection-empty {
      grid-column:1/-1; padding:45px 20px; text-align:center;
      color:var(--muted); border:1px dashed rgba(168,85,247,.3);
      border-radius:13px; background:rgba(168,85,247,.04);
    }
    .collection-modal,.collection-opening-overlay {
      position:fixed; inset:0; z-index:9999;
      display:flex; align-items:center; justify-content:center;
      padding:20px; background:rgba(5,3,10,.94); backdrop-filter:blur(12px);
    }
    .collection-opening-overlay { z-index:10000; flex-direction:column; gap:18px; text-align:center; }
    .collection-opening-gift { font-size:85px; animation:giftShake .6s ease-in-out infinite; }
    .collection-opening-title { color:#F0ABFC; font-size:clamp(20px,4vw,28px); font-weight:950; }
    .collection-modal { overflow-y:auto; }
    .collection-modal-content {
      position:relative; width:100%; max-width:1000px; max-height:90vh;
      overflow-y:auto; padding:clamp(18px,3vw,30px);
      border:1px solid rgba(168,85,247,.5); border-radius:17px;
      background:#171020; box-shadow:0 20px 70px rgba(0,0,0,.5);
    }
    .collection-close {
      position:absolute; top:15px; right:15px; z-index:5;
      display:grid; place-items:center; width:36px; height:36px;
      border:1px solid rgba(168,85,247,.3); border-radius:8px;
      background:#21142D; color:white; cursor:pointer;
    }
    .collection-modal-grid {
      display:grid; grid-template-columns:repeat(auto-fit,minmax(155px,1fr));
      gap:13px; margin:25px 0;
    }
    .collection-modal-grid .collection-card { min-height:210px; animation:cardReveal .55s ease both; }
    .collection-modal-grid .collection-card img { height:125px; }
    .collection-mythic-banner {
      margin:18px 0; padding:17px; border:1px solid #E879F9;
      border-radius:12px; text-align:center; color:#F5D0FE;
      background:rgba(168,85,247,.15); font-weight:950;
    }
    @keyframes giftShake {
      0%,100% { transform:rotate(0) scale(1); }
      25% { transform:rotate(-9deg) scale(1.08); }
      75% { transform:rotate(9deg) scale(1.08); }
    }
    @keyframes cardReveal {
      from { opacity:0; transform:translateY(25px) scale(.9); }
      to { opacity:1; transform:translateY(0) scale(1); }
    }
    @media(max-width:1000px) {
      .collection-stats { grid-template-columns:repeat(3,minmax(0,1fr)); }
      .collection-grid { grid-template-columns:repeat(auto-fill,minmax(165px,1fr)); }
    }
    @media(max-width:650px) {
      .collection-page { padding:20px 13px; }
      .collection-stats { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
      .collection-stat { padding:14px; }
      .collection-boosters { grid-template-columns:1fr; }
      .collection-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
      .collection-card { min-height:205px; padding:10px; }
      .collection-card img { height:120px; }
      .collection-card strong { font-size:13px; }
      .collection-tools { align-items:stretch; }
      .collection-search { max-width:none; }
      .collection-sort { width:100%; }
      .collection-modal-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    }
    @media(prefers-reduced-motion:reduce) {
      .collection-page * { animation:none!important; transition:none!important; }
    }
  `

  if (loading) {
    return (
      <main className="collection-page">
        <style>{styles}</style>
        <div className="collection-wrap">
          <p className="collection-eyebrow"><Sparkles size={14} /> MIMI WORLD · COLLECTION</p>
          <h1 className="collection-title">Ma collection VALORANT</h1>
          <p className="collection-subtitle">Chargement de ta collection...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="collection-page">
      <style>{styles}</style>

      <div className="collection-wrap">
        <header className="collection-header">
          <div>
            <div className="collection-eyebrow"><Sparkles size={14} /> MIMI WORLD · COLLECT & DISCOVER</div>
            <h1 className="collection-title">Ma collection VALORANT</h1>
            <p className="collection-subtitle">Collectionne les agents, découvre les raretés et complète ton album.</p>
          </div>
          <button className="collection-refresh" onClick={refreshAll} disabled={loading}>
            <RefreshCw size={15} /> Actualiser
          </button>
        </header>

        {error && <div className="collection-alert">{error}</div>}
        {message && !showReveal && <div className="collection-success">{message}</div>}

        {!user && (
          <div className="collection-alert">
            Connecte-toi pour récupérer tes cartes et ouvrir les boosters.
          </div>
        )}

        <section className="collection-stats">
          <div className="collection-stat"><small><Layers size={14} /> Cartes possédées</small><strong>{ownedCards.length}</strong></div>
          <div className="collection-stat"><small><Star size={14} /> Cartes uniques</small><strong>{uniqueCount}/{totalCount}</strong></div>
          <div className="collection-stat"><small><Package size={14} /> Doublons</small><strong>{duplicateCount}</strong></div>
          <div className="collection-stat"><small><Lock size={14} /> Manquantes</small><strong>{missingCount}</strong></div>
          <div className="collection-stat"><small><Snowflake size={14} /> Flocons</small><strong>{balance}</strong></div>
        </section>

        <section className="collection-panel">
          <div className="collection-progress-heading">
            <strong>Progression de ta collection</strong>
            <strong>{progress}%</strong>
          </div>
          <div className="collection-progress"><span style={{ width: `${progress}%` }} /></div>
          <p className="collection-muted">{uniqueCount} agent(s) découvert(s) sur {totalCount}.</p>
        </section>

        <h2 className="collection-section-title"><Gift size={21} /> Les boosters</h2>

        <section className="collection-boosters">
          <div className="collection-booster">
            <Gift size={28} color="#C084FC" />
            <h3>Booster quotidien</h3>
            <p className="collection-muted">5 cartes aléatoires offertes toutes les 24 heures.</p>
            <button className="collection-btn" disabled={!user || !dailyAvailable || opening} onClick={() => openPack('daily')}>
              {opening ? 'Ouverture...' : !user ? 'Connecte-toi' : dailyAvailable ? 'Récupérer mon booster gratuit' : 'Déjà récupéré'}
            </button>
          </div>

          <div className="collection-booster">
            <Crown size={28} color="#C084FC" />
            <h3>Booster premium</h3>
            <p className="collection-muted">5 cartes aléatoires contre 100 Flocons.</p>
            <button className="collection-btn" disabled={!user || balance < 100 || opening} onClick={() => openPack('paid')}>
              {opening ? 'Ouverture...' : !user ? 'Connecte-toi' : 'Ouvrir · 100 Flocons'}
            </button>
          </div>
        </section>

        <h2 className="collection-section-title"><Star size={21} /> Mes raretés</h2>

        <section className="collection-stats">
          {Object.entries(rarityInfo).map(([key, rarity]) => (
            <div className="collection-stat" key={key}>
              <small style={{ color: rarity.color }}>{rarity.label}</small>
              <strong>{rarityCounts[key]}</strong>
            </div>
          ))}
        </section>

        <h2 className="collection-section-title"><Layers size={21} /> Album des agents</h2>

        <div className="collection-tools">
          <label className="collection-search">
            <Search size={16} />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher un agent..." />
          </label>
          <select className="collection-sort" value={sort} onChange={event => setSort(event.target.value)}>
            <option value="name">Tri : nom</option>
            <option value="rarity">Tri : rareté</option>
            <option value="owned">Tri : doublons</option>
          </select>
        </div>

        <div className="collection-filters">
          {[
            ['all', 'Tous'],
            ['owned', 'Possédés'],
            ['missing', 'Manquants'],
            ['common', 'Communes'],
            ['rare', 'Rares'],
            ['epic', 'Épiques'],
            ['legendary', 'Légendaires'],
            ['secret', 'Secrètes'],
            ['mythic', 'Mythiques']
          ].map(([value, label]) => (
            <button key={value} className={`collection-filter ${filter === value ? 'active' : ''}`} onClick={() => setFilter(value)}>
              {label}
            </button>
          ))}
        </div>

        <p className="collection-muted">
          {filteredAgents.length} agent(s) affiché(s) sur {totalCount}.
        </p>

        <div className="collection-grid">
          {filteredAgents.length === 0 ? (
            <div className="collection-empty">Aucun agent ne correspond à ta recherche.</div>
          ) : filteredAgents.map(agent => {
            const count = ownedCounts[agent.id] || 0
            const rarity = rarityInfo[agent.rarity] || rarityInfo.common
            const special = ['rare', 'epic', 'legendary', 'secret', 'mythic'].includes(agent.rarity)

            return (
              <article
                className={`collection-card rarity-${agent.rarity} ${!count ? 'missing' : ''} ${special ? 'special' : ''} ${agent.agent_name === 'Sage' ? 'mythic' : ''}`}
                key={agent.id}
                style={{ '--rarity-color': rarity.color }}
              >
                {count > 1 && <span className="collection-count">x{count}</span>}
                <img src={agent.image_url} alt={agent.agent_name} loading="lazy" />
                <strong>{agent.agent_name}</strong>
                <small style={{ color: rarity.color }}>{rarity.label}</small>
                {count > 0 ? (
                  <small style={{ color: '#86EFAC' }}><CheckCircle size={12} /> Dans ta collection</small>
                ) : (
                  <small style={{ color: '#9B8AA9' }}><Lock size={11} /> À découvrir</small>
                )}
              </article>
            )
          })}
        </div>
      </div>

      {opening && (
        <div className="collection-opening-overlay">
          <div className="collection-opening-gift">🎁</div>
          <div className="collection-opening-title">OUVERTURE DU BOOSTER...</div>
          <p className="collection-muted">Les cartes arrivent dans Mimi World !</p>
          <Sparkles color="#C084FC" size={28} />
        </div>
      )}

      {showReveal && (
        <div className="collection-modal" onClick={() => setShowReveal(false)}>
          <div className="collection-modal-content" onClick={event => event.stopPropagation()}>
            <button className="collection-close" onClick={() => setShowReveal(false)} aria-label="Fermer"><X size={21} /></button>
            <div style={{ textAlign: 'center', padding: '5px 35px 0' }}>
              <Sparkles size={30} color="#C084FC" />
              <h2 style={{ color: '#F7F0FF', fontSize: 26, margin: '10px 0' }}>Booster ouvert !</h2>
              <p className="collection-muted">Voici tes nouvelles cartes !</p>
            </div>

            {hasMythic && (
              <div className="collection-mythic-banner">
                ✦ SAGE MYTHIQUE DÉCOUVERTE ! ✦
                <div style={{ fontSize: 12, marginTop: 7 }}>Une carte exceptionnelle rejoint ta collection !</div>
              </div>
            )}

            <div className="collection-modal-grid">
              {revealedCards.map((card, index) => {
                const rarity = rarityInfo[card.rarity] || rarityInfo.common
                const special = ['rare', 'epic', 'legendary', 'secret', 'mythic'].includes(card.rarity)

                return (
                  <article
                    className={`collection-card rarity-${card.rarity} ${special ? 'special' : ''} ${card.agent_name === 'Sage' ? 'mythic' : ''}`}
                    key={`${card.id}-${index}`}
                    style={{ '--rarity-color': rarity.color, animationDelay: `${index * .2}s` }}
                  >
                    <img src={card.image_url} alt={card.agent_name} />
                    <strong>{card.agent_name}</strong>
                    <small style={{ color: rarity.color }}>{rarity.label}</small>
                  </article>
                )
              })}
            </div>

            <button className="collection-btn" onClick={() => setShowReveal(false)}>
              <Trophy size={16} /> Continuer
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
