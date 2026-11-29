
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import {
  Gift, Snowflake, Sparkles, Crown, Star, RefreshCw,
  Layers, Trophy, Lock, CheckCircle, Package, X
} from 'lucide-react'

const API_URL = 'https://valorant-api.com/v1/agents?isPlayableCharacter=true'

const rarityInfo = {
  common: { label: 'Commune', color: '#a1a1aa' },
  rare: { label: 'Rare', color: '#38bdf8' },
  epic: { label: 'Épique', color: '#c084fc' },
  legendary: { label: 'Légendaire', color: '#fbbf24' },
  secret: { label: 'Secrète', color: '#fb7185' },
  mythic: { label: '✦ MYTHIQUE ✦', color: '#e879f9' }
}

const rarityForIndex = (index) => {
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

  const loadAgents = useCallback(async () => {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error('Impossible de charger les agents VALORANT.')
    }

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

  const loadCollection = useCallback(async (currentUser) => {
    if (!currentUser) return

    const [
      cardsResult,
      walletResult,
      openingsResult
    ] = await Promise.all([
      supabase
        .from('user_cards')
        .select('card_id')
        .eq('user_id', currentUser.id),

      supabase
        .from('member_wallets')
        .select('balance')
        .eq('user_id', currentUser.id)
        .maybeSingle(),

      supabase
        .from('card_pack_openings')
        .select('opened_at, pack_type')
        .eq('user_id', currentUser.id)
        .order('opened_at', { ascending: false })
    ])

    if (cardsResult.error) throw cardsResult.error
    if (walletResult.error) throw walletResult.error
    if (openingsResult.error) throw openingsResult.error

    const userRows = cardsResult.data || []
    const ids = [...new Set(
      userRows.map(card => card.card_id).filter(Boolean)
    )]

    let catalog = []

    if (ids.length) {
      const catalogResult = await supabase
        .from('card_catalog')
        .select('id, agent_name, image_url, rarity')
        .in('id', ids)

      if (catalogResult.error) throw catalogResult.error
      catalog = catalogResult.data || []
    }

    const catalogMap = new Map(
      catalog.map(card => [card.id, card])
    )

    const enrichedCards = userRows.map(row => ({
      ...row,
      card: catalogMap.get(row.card_id) || null
    }))

    setOwnedCards(enrichedCards)
    setBalance(walletResult.data?.balance ?? 0)

    const lastDaily = (openingsResult.data || [])
      .filter(item => item.pack_type === 'daily')
      .map(item => new Date(item.opened_at).getTime())
      .sort((a, b) => b - a)[0]

    setDailyAvailable(
      !lastDaily || Date.now() - lastDaily >= 24 * 60 * 60 * 1000
    )
  }, [])

  const refreshAll = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError

      const currentUser = authData?.user || null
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

  const openPack = async (packType) => {
    if (!user || opening) return

    setOpening(true)
    setError('')
    setMessage('')
    setRevealedCards([])

    try {
      if (!agents.length) {
        throw new Error('Le catalogue VALORANT est encore en chargement.')
      }

      if (packType === 'daily' && !dailyAvailable) {
        throw new Error('Ton booster quotidien est déjà récupéré.')
      }

      if (packType === 'paid' && balance < 100) {
        throw new Error('Il te faut 100 Flocons pour ce booster.')
      }

      const catalog = agents.map(agent => ({
        id: agent.id,
        agent_name: agent.agent_name,
        image_url: agent.image_url,
        rarity: agent.rarity
      }))

      const { data, error: rpcError } = await supabase.rpc(
        'open_valorant_pack',
        {
          p_pack_type: packType,
          p_cards: catalog
        }
      )

      if (rpcError) throw rpcError

      const rows = Array.isArray(data) ? data : data ? [data] : []

      if (!rows.length) {
        throw new Error('Aucune carte reçue du serveur.')
      }

      if (rows[0].success === false) {
        throw new Error(
          rows[0].message || 'Impossible d’ouvrir le booster.'
        )
      }

      const cards = rows
        .filter(row => row.card_id)
        .map(row => ({
          id: row.card_id,
          agent_name: row.card_name,
          image_url: row.card_image,
          rarity: row.card_rarity
        }))

      if (!cards.length) {
        throw new Error('Aucune carte renvoyée par le serveur.')
      }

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
      if (row.card_id) {
        counts[row.card_id] = (counts[row.card_id] || 0) + 1
      }
    })

    return counts
  }, [ownedCards])

  const uniqueCount = Object.keys(ownedCounts).length
  const totalCount = agents.length
  const missingCount = Math.max(0, totalCount - uniqueCount)
  const duplicateCount = Math.max(0, ownedCards.length - uniqueCount)

  const progress = totalCount
    ? Math.round((uniqueCount / totalCount) * 100)
    : 0

  const rarityCounts = useMemo(() => {
    const counts = {
      common: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
      secret: 0,
      mythic: 0
    }

    ownedCards.forEach(row => {
      const rarity = row.card?.rarity

      if (rarity && counts[rarity] !== undefined) {
        counts[rarity]++
      }
    })

    return counts
  }, [ownedCards])

  const filteredAgents = agents.filter(agent => {
    if (filter === 'all') return true
    if (filter === 'owned') return !!ownedCounts[agent.id]
    if (filter === 'missing') return !ownedCounts[agent.id]
    return agent.rarity === filter
  })

  const hasMythic = revealedCards.some(
    card => card.agent_name?.toLowerCase() === 'sage' ||
      card.rarity === 'mythic'
  )

  const styles = `
    .collection-page {
      min-height: 100vh;
      padding: 32px 5%;
      color: #f5f3ff;
      background: radial-gradient(ellipse at top, #302052 0%, #151020 48%, #0c0a12 100%);
    }

    .collection-wrap {
      max-width: 1250px;
      margin: auto;
    }

    .collection-title {
      font-size: clamp(28px, 5vw, 42px);
      font-weight: 900;
      margin: 0 0 8px;
    }

    .collection-subtitle {
      color: #b9accb;
      margin: 0 0 28px;
    }

    .collection-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 14px;
      margin: 24px 0;
    }

    .collection-stat, .collection-panel {
      background: rgba(255,255,255,.055);
      border: 1px solid rgba(216,180,254,.15);
      border-radius: 17px;
      padding: 18px;
    }

    .collection-stat small {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #b9accb;
      margin-bottom: 8px;
    }

    .collection-stat strong {
      font-size: 27px;
    }

    .collection-progress {
      height: 10px;
      background: #30243f;
      border-radius: 20px;
      overflow: hidden;
      margin-top: 12px;
    }

    .collection-progress span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg,#a855f7,#ec4899);
      border-radius: 20px;
      transition: width .3s;
    }

    .collection-section-title {
      font-size: 22px;
      font-weight: 800;
      margin: 30px 0 15px;
    }

    .collection-boosters {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(250px,1fr));
      gap: 16px;
    }

    .collection-booster {
      border: 1px solid rgba(216,180,254,.2);
      border-radius: 18px;
      padding: 22px;
      background: linear-gradient(145deg,rgba(168,85,247,.16),rgba(255,255,255,.035));
    }

    .collection-booster h3 {
      margin: 10px 0 7px;
      font-size: 20px;
    }

    .collection-muted {
      color: #b9accb;
      font-size: 14px;
    }

    .collection-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 0;
      border-radius: 11px;
      padding: 12px 16px;
      width: 100%;
      background: linear-gradient(90deg,#9333ea,#c026d3);
      color: white;
      font-weight: 800;
      cursor: pointer;
      margin-top: 17px;
    }

    .collection-btn:disabled {
      opacity: .45;
      cursor: not-allowed;
    }

    .collection-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 18px 0;
    }

    .collection-filter {
      padding: 9px 13px;
      border-radius: 10px;
      border: 1px solid #554267;
      color: #e9d5ff;
      background: #21172d;
      cursor: pointer;
    }

    .collection-filter.active {
      background: #9333ea;
      border-color: #c084fc;
      color: white;
    }

    .collection-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill,minmax(145px,1fr));
      gap: 18px;
      perspective: 1000px;
    }

    /* BASE DES CARTES */

    .collection-card {
      --rarity-color: #a1a1aa;
      position: relative;
      isolation: isolate;
      overflow: hidden;
      border-radius: 15px;
      padding: 12px;
      background: rgba(255,255,255,.055);
      border: 1px solid rgba(255,255,255,.1);
      text-align: center;
      transform-style: preserve-3d;
      transition:
        transform .35s ease,
        box-shadow .35s ease,
        border-color .35s ease;
    }

    .collection-card img {
      position: relative;
      z-index: 2;
      width: 100%;
      height: 125px;
      object-fit: contain;
      transition: transform .4s ease;
      filter: drop-shadow(0 5px 12px rgba(0,0,0,.25));
    }

    .collection-card strong {
      position: relative;
      z-index: 3;
      display: block;
      margin-top: 7px;
    }

    .collection-card small {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      margin-top: 5px;
    }

    .collection-card:hover {
      transform: translateY(-8px) rotateX(3deg) rotateY(-3deg);
      box-shadow: 0 15px 35px rgba(0,0,0,.35);
    }

    .collection-card:hover img {
      transform: scale(1.07);
    }

    /* REFLET HOLOGRAPHIQUE */

    .collection-card.special::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: -80%;
      pointer-events: none;
      opacity: .45;
      background: linear-gradient(
        115deg,
        transparent 35%,
        rgba(255,255,255,.04) 42%,
        rgba(255,255,255,.65) 49%,
        rgba(216,180,254,.25) 53%,
        transparent 62%
      );
      transform: translateX(-65%) rotate(15deg);
      animation: holographicShine 4s ease-in-out infinite;
    }

    .collection-card.special::after {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      pointer-events: none;
      opacity: .25;
      background: linear-gradient(
        135deg,
        rgba(255,0,170,.2),
        transparent 30%,
        rgba(0,220,255,.18) 65%,
        transparent
      );
      background-size: 200% 200%;
      animation: holographicColors 6s ease infinite;
    }

    @keyframes holographicShine {
      0%, 15% {
        transform: translateX(-75%) rotate(15deg);
      }
      65%, 100% {
        transform: translateX(75%) rotate(15deg);
      }
    }

    @keyframes holographicColors {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }

    /* EFFETS DE RARETÉ */

    .collection-card.rarity-rare {
      border: 1px solid #38bdf8;
      box-shadow: 0 0 9px rgba(56,189,248,.15);
    }

    .collection-card.rarity-epic {
      border: 1px solid #c084fc;
      box-shadow: 0 0 12px rgba(192,132,252,.2);
    }

    .collection-card.rarity-legendary {
      border: 1px solid #fbbf24;
      box-shadow: 0 0 14px rgba(251,191,36,.22);
    }

    .collection-card.rarity-secret {
      border: 1px solid #fb7185;
      box-shadow: 0 0 14px rgba(251,113,133,.25);
    }

    /* MYTHIQUE : SAGE */

    .collection-card.mythic {
      border: 2px solid #e879f9 !important;
      background: linear-gradient(
        145deg,
        rgba(232,121,249,.25),
        rgba(126,34,206,.22),
        rgba(255,255,255,.05)
      );
      box-shadow:
        0 0 12px rgba(232,121,249,.4),
        0 0 28px rgba(168,85,247,.2),
        inset 0 0 18px rgba(232,121,249,.15);
      animation: mythicPulse 3s ease-in-out infinite;
    }

    .collection-card.mythic strong {
      color: #f0abfc;
      text-shadow: 0 0 10px rgba(232,121,249,.7);
    }

    .collection-card.mythic img {
      filter:
        drop-shadow(0 0 8px rgba(232,121,249,.65))
        drop-shadow(0 0 18px rgba(168,85,247,.35));
    }

    @keyframes mythicPulse {
      0%, 100% {
        box-shadow:
          0 0 12px rgba(232,121,249,.35),
          0 0 25px rgba(168,85,247,.15),
          inset 0 0 15px rgba(232,121,249,.1);
      }
      50% {
        box-shadow:
          0 0 20px rgba(232,121,249,.65),
          0 0 38px rgba(168,85,247,.3),
          inset 0 0 22px rgba(232,121,249,.2);
      }
    }

    .collection-count {
      position: absolute;
      z-index: 4;
      top: 8px;
      right: 8px;
      border-radius: 20px;
      padding: 4px 8px;
      background: #9333ea;
      font-size: 12px;
      font-weight: 800;
    }

    .collection-rarity {
      font-weight: 800;
      font-size: 12px;
    }

    .collection-alert {
      padding: 13px 15px;
      border-radius: 12px;
      margin: 15px 0;
      background: rgba(239,68,68,.12);
      border: 1px solid rgba(248,113,113,.35);
      color: #fecaca;
    }

    .collection-success {
      padding: 13px 15px;
      border-radius: 12px;
      margin: 15px 0;
      background: rgba(34,197,94,.12);
      color: #bbf7d0;
    }

    /* ANIMATION D'OUVERTURE DU BOOSTER */

    .collection-opening-overlay {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      background: rgba(8,4,18,.94);
      backdrop-filter: blur(12px);
      text-align: center;
      padding: 20px;
    }

    .collection-opening-gift {
      font-size: 90px;
      filter: drop-shadow(0 0 25px #c084fc);
      animation: giftShake .55s ease-in-out infinite;
    }

    .collection-opening-title {
      color: #f0abfc;
      font-size: 25px;
      font-weight: 900;
      animation: titleGlow 1.5s ease-in-out infinite;
    }

    .collection-opening-stars {
      font-size: 25px;
      letter-spacing: 15px;
      animation: starsFloat 1.2s ease-in-out infinite alternate;
    }

    .collection-opening-subtitle {
      color: #c4b5fd;
      font-size: 14px;
    }

    @keyframes giftShake {
      0%, 100% { transform: rotate(0) scale(1); }
      20% { transform: rotate(-12deg) scale(1.08); }
      40% { transform: rotate(12deg) scale(1.12); }
      60% { transform: rotate(-8deg) scale(1.08); }
      80% { transform: rotate(8deg) scale(1.1); }
    }

    @keyframes titleGlow {
      0%, 100% { text-shadow: 0 0 8px #c084fc; }
      50% { text-shadow: 0 0 25px #ec4899, 0 0 40px #9333ea; }
    }

    @keyframes starsFloat {
      from { transform: translateY(0); opacity: .5; }
      to { transform: translateY(-12px); opacity: 1; }
    }

    /* RÉVÉLATION DES CARTES */

    .collection-modal {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: rgba(0,0,0,.85);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      overflow-y: auto;
      animation: modalFade .4s ease;
    }

    @keyframes modalFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .collection-modal-content {
      width: min(900px,100%);
      background: #191224;
      border: 1px solid #70449b;
      border-radius: 20px;
      padding: 24px;
      position: relative;
      animation: modalPop .5s ease;
    }

    @keyframes modalPop {
      from { transform: scale(.88) translateY(20px); opacity: 0; }
      to { transform: scale(1) translateY(0); opacity: 1; }
    }

    .collection-modal-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(130px,1fr));
      gap: 12px;
      margin-top: 20px;
      perspective: 1000px;
    }

    .collection-modal-grid .collection-card {
      opacity: 0;
      animation: cardReveal .75s cubic-bezier(.2,.8,.2,1) forwards;
    }

    @keyframes cardReveal {
      0% {
        opacity: 0;
        transform: translateY(70px) rotateY(90deg) scale(.5);
      }
      65% {
        opacity: 1;
        transform: translateY(-10px) rotateY(-8deg) scale(1.06);
      }
      100% {
        opacity: 1;
        transform: translateY(0) rotateY(0) scale(1);
      }
    }

    /* ANNONCE MYTHIQUE */

    .collection-mythic-banner {
      margin: 18px 0;
      padding: 17px 12px;
      border: 2px solid #e879f9;
      border-radius: 15px;
      text-align: center;
      color: #f5d0fe;
      font-size: clamp(16px,3vw,23px);
      font-weight: 1000;
      letter-spacing: 1px;
      background: linear-gradient(
        110deg,
        rgba(126,34,206,.4),
        rgba(236,72,153,.3),
        rgba(126,34,206,.4)
      );
      background-size: 200% 200%;
      box-shadow: 0 0 20px rgba(232,121,249,.4);
      animation: mythicBanner 1.5s ease-in-out infinite;
    }

    @keyframes mythicBanner {
      0%, 100% {
        background-position: 0% 50%;
        box-shadow: 0 0 15px rgba(232,121,249,.35);
        transform: scale(1);
      }
      50% {
        background-position: 100% 50%;
        box-shadow: 0 0 35px rgba(232,121,249,.75);
        transform: scale(1.02);
      }
    }

    .collection-close {
      position: absolute;
      right: 15px;
      top: 15px;
      background: transparent;
      color: white;
      border: 0;
      cursor: pointer;
    }

    @media(max-width:600px) {
      .collection-page { padding: 22px 4%; }
      .collection-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
      .collection-modal-content { padding: 18px; }
      .collection-modal-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
    }

    @media (prefers-reduced-motion: reduce) {
      .collection-card,
      .collection-card img,
      .collection-card::before,
      .collection-card::after,
      .collection-opening-gift,
      .collection-opening-title,
      .collection-opening-stars,
      .collection-mythic-banner,
      .collection-modal-grid .collection-card {
        animation: none !important;
        transition: none !important;
        opacity: 1 !important;
      }
    }
  `

  if (loading) {
    return (
      <main className="collection-page">
        <style>{styles}</style>
        <div className="collection-wrap">
          <h1 className="collection-title">❄️ Ma collection VALORANT</h1>
          <p className="collection-subtitle">
            Chargement de ta collection...
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="collection-page">
      <style>{styles}</style>

      <div className="collection-wrap">
        <h1 className="collection-title">❄️ Ma collection VALORANT</h1>

        <p className="collection-subtitle">
          Collectionne les agents, découvre les raretés et complète ton album Mimi World.
        </p>

        {error && <div className="collection-alert">{error}</div>}

        {message && !showReveal && (
          <div className="collection-success">{message}</div>
        )}

        {!user && (
          <div className="collection-alert">
            Connecte-toi pour récupérer tes cartes et ouvrir les boosters.
          </div>
        )}

        <section className="collection-stats">
          <div className="collection-stat">
            <small><Layers size={14} /> Cartes possédées</small>
            <strong>{ownedCards.length}</strong>
          </div>

          <div className="collection-stat">
            <small><Star size={14} /> Cartes uniques</small>
            <strong>{uniqueCount}/{totalCount}</strong>
          </div>

          <div className="collection-stat">
            <small><Package size={14} /> Doublons</small>
            <strong>{duplicateCount}</strong>
          </div>

          <div className="collection-stat">
            <small><Lock size={14} /> Cartes manquantes</small>
            <strong>{missingCount}</strong>
          </div>

          <div className="collection-stat">
            <small><Snowflake size={14} /> Flocons</small>
            <strong>{balance}</strong>
          </div>
        </section>

        <section className="collection-panel">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12
          }}>
            <strong>Progression de ta collection</strong>
            <strong>{progress}%</strong>
          </div>

          <div className="collection-progress">
            <span style={{ width: `${progress}%` }} />
          </div>

          <p className="collection-muted">
            {uniqueCount} agent(s) découvert(s) sur {totalCount}.
          </p>
        </section>

        <h2 className="collection-section-title">🎁 Les boosters</h2>

        <section className="collection-boosters">
          <div className="collection-booster">
            <Gift size={28} color="#c084fc" />
            <h3>Booster quotidien</h3>

            <p className="collection-muted">
              5 cartes aléatoires offertes toutes les 24 heures.
            </p>

            <button
              className="collection-btn"
              disabled={!user || !dailyAvailable || opening}
              onClick={() => openPack('daily')}
            >
              {opening
                ? 'Ouverture...'
                : !user
                  ? 'Connecte-toi'
                  : dailyAvailable
                    ? '🎁 Récupérer mon booster gratuit'
                    : 'Déjà récupéré'}
            </button>
          </div>

          <div className="collection-booster">
            <Crown size={28} color="#fbbf24" />
            <h3>Booster premium</h3>

            <p className="collection-muted">
              5 cartes aléatoires contre 100 Flocons.
            </p>

            <button
              className="collection-btn"
              disabled={!user || balance < 100 || opening}
              onClick={() => openPack('paid')}
            >
              {opening
                ? 'Ouverture...'
                : !user
                  ? 'Connecte-toi'
                  : '❄️ Ouvrir · 100 Flocons'}
            </button>
          </div>
        </section>

        <h2 className="collection-section-title">⭐ Mes raretés</h2>

        <section className="collection-stats">
          {Object.entries(rarityInfo).map(([key, rarity]) => (
            <div className="collection-stat" key={key}>
              <small style={{ color: rarity.color }}>
                {rarity.label}
              </small>
              <strong>{rarityCounts[key]}</strong>
            </div>
          ))}
        </section>

        <h2 className="collection-section-title">🃏 Album des agents</h2>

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
            ['mythic', '✦ Mythiques']
          ].map(([value, label]) => (
            <button
              key={value}
              className={`collection-filter ${filter === value ? 'active' : ''}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="collection-grid">
          {filteredAgents.map(agent => {
            const count = ownedCounts[agent.id] || 0
            const rarity = rarityInfo[agent.rarity] || rarityInfo.common
            const isSpecial = ['rare', 'epic', 'legendary', 'secret', 'mythic'].includes(agent.rarity)

            return (
              <article
                className={`collection-card rarity-${agent.rarity} ${isSpecial ? 'special' : ''} ${agent.agent_name === 'Sage' ? 'mythic' : ''}`}
                key={agent.id}
                style={{
                  opacity: count ? 1 : .48,
                  borderColor: count
                    ? rarity.color
                    : 'rgba(255,255,255,.1)',
                  '--rarity-color': rarity.color
                }}
              >
                {count > 1 && (
                  <span className="collection-count">x{count}</span>
                )}

                <img
                  src={agent.image_url}
                  alt={agent.agent_name}
                  loading="lazy"
                />

                <strong>{count ? agent.agent_name : '???'}</strong>

                <small
                  className="collection-rarity"
                  style={{ color: rarity.color }}
                >
                  {count ? rarity.label : 'Non découvert'}
                </small>

                {count > 0 && (
                  <small style={{ color: '#86efac' }}>
                    <CheckCircle size={12} /> Dans ta collection
                  </small>
                )}
              </article>
            )
          })}
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: 28
        }}>
          <button
            className="collection-filter"
            onClick={refreshAll}
            disabled={loading}
          >
            <RefreshCw size={15} /> Actualiser la collection
          </button>
        </div>
      </div>

      {/* ÉCRAN D'OUVERTURE DU BOOSTER */}

      {opening && (
        <div className="collection-opening-overlay">
          <div className="collection-opening-stars">
            ✦ ❄️ ✦
          </div>

          <div className="collection-opening-gift">
            🎁
          </div>

          <div className="collection-opening-title">
            OUVERTURE DU BOOSTER...
          </div>

          <p className="collection-opening-subtitle">
            Les cartes arrivent dans Mimi World !
          </p>

          <div className="collection-opening-stars">
            ✨ 💜 ✨
          </div>
        </div>
      )}

      {/* RÉVÉLATION DES CARTES */}

      {showReveal && (
        <div
          className="collection-modal"
          onClick={() => setShowReveal(false)}
        >
          <div
            className="collection-modal-content"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="collection-close"
              onClick={() => setShowReveal(false)}
              aria-label="Fermer"
            >
              <X size={24} />
            </button>

            <div style={{ textAlign: 'center' }}>
              <Sparkles size={32} color="#c084fc" />

              <h2 style={{ fontSize: 26, margin: '10px 0' }}>
                Booster ouvert !
              </h2>

              <p className="collection-muted">
                Voici tes nouvelles cartes !
              </p>
            </div>

            {hasMythic && (
              <div className="collection-mythic-banner">
                ✦ ✨ SAGE MYTHIQUE DÉCOUVERTE ! ✨ ✦
                <div style={{
                  fontSize: 13,
                  fontWeight: 600,
                  marginTop: 7
                }}>
                  Une carte exceptionnelle rejoint ta collection !
                </div>
              </div>
            )}

            <div className="collection-modal-grid">
              {revealedCards.map((card, index) => {
                const rarity =
                  rarityInfo[card.rarity] || rarityInfo.common

                const isSpecial = [
                  'rare',
                  'epic',
                  'legendary',
                  'secret',
                  'mythic'
                ].includes(card.rarity)

                return (
                  <article
                    className={`collection-card rarity-${card.rarity} ${isSpecial ? 'special' : ''} ${card.agent_name === 'Sage' ? 'mythic' : ''}`}
                    key={`${card.id}-${index}`}
                    style={{
                      borderColor: rarity.color,
                      '--rarity-color': rarity.color,
                      animationDelay: `${index * 0.35}s`
                    }}
                  >
                    <img
                      src={card.image_url}
                      alt={card.agent_name}
                    />

                    <strong>{card.agent_name}</strong>

                    <small
                      className="collection-rarity"
                      style={{ color: rarity.color }}
                    >
                      {rarity.label}
                    </small>
                  </article>
                )
              })}
            </div>

            <button
              className="collection-btn"
              onClick={() => setShowReveal(false)}
            >
              <Trophy size={16} /> Continuer
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
