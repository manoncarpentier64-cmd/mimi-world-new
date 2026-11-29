
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, Repeat, RefreshCw, Send, Check,
  X, Search, Package, Clock, UserRound, Sparkles
} from 'lucide-react'

const rarityColors = {
  common: '#A8B1C2',
  rare: '#55A9F5',
  epic: '#B47BFA',
  legendary: '#E8B94F',
  secret: '#F078A8'
}

export default function CardTrades() {
  const [user, setUser] = useState(null)
  const [members, setMembers] = useState([])
  const [myCards, setMyCards] = useState([])
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedMember, setSelectedMember] = useState('')
  const [offeredCard, setOfferedCard] = useState('')
  const [requestedCard, setRequestedCard] = useState('')
  const [memberCards, setMemberCards] = useState([])
  const [message, setMessage] = useState('')
  const [tab, setTab] = useState('received')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    setMessage('')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError

      const currentUser = authData?.user

      if (!currentUser) {
        setUser(null)
        setLoading(false)
        return
      }

      setUser(currentUser)

      const [
        { data: cards, error: cardsError },
        { data: tradeData, error: tradeError },
        { data: profiles, error: profilesError }
      ] = await Promise.all([
        supabase
          .from('user_cards')
          .select('id, card_id, obtained_at, card_catalog(id, agent_name, image_url, rarity)')
          .eq('user_id', currentUser.id),

        supabase
          .from('card_trades')
          .select('*')
          .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
          .order('created_at', { ascending: false }),

        supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .neq('id', currentUser.id)
      ])

      if (cardsError) throw cardsError
      if (tradeError) throw tradeError
      if (profilesError) throw profilesError

      setMyCards(cards || [])
      setTrades(tradeData || [])
      setMembers(profiles || [])

      const otherUserIds = [...new Set(
        (tradeData || []).flatMap(t => [t.sender_id, t.receiver_id])
          .filter(id => id !== currentUser.id)
      )]

      if (otherUserIds.length) {
        const { data: otherCards, error: otherCardsError } =
          await supabase
            .from('user_cards')
            .select('id, card_id, user_id, card_catalog(id, agent_name, image_url, rarity)')
            .in('user_id', otherUserIds)

        if (otherCardsError) throw otherCardsError

        setMemberCards(otherCards || [])
      } else {
        setMemberCards([])
      }
    } catch (err) {
      console.error(err)
      setMessage(err.message || 'Impossible de charger les échanges.')
    } finally {
      setLoading(false)
    }
  }

  async function loadRequestedCards(memberId) {
    setSelectedMember(memberId)
    setRequestedCard('')

    if (!memberId) {
      setMemberCards([])
      return
    }

    const { data, error } = await supabase
      .from('user_cards')
      .select('id, card_id, user_id, card_catalog(id, agent_name, image_url, rarity)')
      .eq('user_id', memberId)

    if (error) {
      setMessage(error.message)
      return
    }

    setMemberCards(data || [])
  }

  async function sendTrade() {
    if (!selectedMember || !offeredCard || !requestedCard) {
      setMessage('Choisis un membre et les deux cartes.')
      return
    }

    setSending(true)
    setMessage('')

    try {
      const { error } = await supabase.rpc('propose_card_trade', {
        p_receiver_id: selectedMember,
        p_offered_card: offeredCard,
        p_requested_card: requestedCard
      })

      if (error) throw error

      setMessage('Proposition envoyée avec succès !')
      setSelectedMember('')
      setOfferedCard('')
      setRequestedCard('')
      setMemberCards([])

      await loadData()
    } catch (err) {
      setMessage(err.message || 'Impossible d’envoyer la proposition.')
    } finally {
      setSending(false)
    }
  }

  async function respondTrade(tradeId, accept) {
    try {
      const { error } = await supabase.rpc('respond_card_trade', {
        p_trade_id: tradeId,
        p_accept: accept
      })

      if (error) throw error

      setMessage(accept ? 'Échange accepté !' : 'Proposition refusée.')
      await loadData()
    } catch (err) {
      setMessage(err.message || 'Impossible de traiter cet échange.')
    }
  }

  async function cancelTrade(tradeId) {
    const { error } = await supabase
      .from('card_trades')
      .delete()
      .eq('id', tradeId)
      .eq('sender_id', user.id)
      .eq('status', 'pending')

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage('Proposition annulée.')
    await loadData()
  }

  function getMemberName(id) {
    return members.find(member => member.id === id)?.username || 'Membre'
  }

  function getCardForTrade(cardId, isMine) {
    const own = myCards.find(card => card.id === cardId)
    if (own) return own.card_catalog

    const other = memberCards.find(card => card.id === cardId)
    if (other) return other.card_catalog

    return null
  }

  const received = trades.filter(
    trade => trade.receiver_id === user?.id && trade.status === 'pending'
  )

  const sent = trades.filter(
    trade => trade.sender_id === user?.id && trade.status === 'pending'
  )

  const history = trades.filter(trade => trade.status !== 'pending')

  const availableMembers = members.filter(member =>
    (member.username || '').toLowerCase().includes(search.toLowerCase())
  )

  function renderTradeCard(trade, incoming) {
    const offered = getCardForTrade(trade.offered_card)
    const requested = getCardForTrade(trade.requested_card)

    return (
      <article className="trade-card" key={trade.id}>
        <div className="trade-card-top">
          <div className="trade-member">
            <UserRound size={17} />
            <strong>
              {incoming
                ? getMemberName(trade.sender_id)
                : getMemberName(trade.receiver_id)}
            </strong>
          </div>

          <span className="trade-status">
            <Clock size={12} /> En attente
          </span>
        </div>

        <div className="trade-exchange">
          <div className="trade-item">
            {offered?.image_url ? (
              <img src={offered.image_url} alt={offered.agent_name} />
            ) : <Package size={35} />}
            <span>Proposée</span>
            <strong>{offered?.agent_name || 'Carte'}</strong>
          </div>

          <Repeat size={22} className="trade-arrow" />

          <div className="trade-item">
            {requested?.image_url ? (
              <img src={requested.image_url} alt={requested.agent_name} />
            ) : <Package size={35} />}
            <span>Demandée</span>
            <strong>{requested?.agent_name || 'Carte'}</strong>
          </div>
        </div>

        {incoming ? (
          <div className="trade-actions">
            <button onClick={() => respondTrade(trade.id, true)}>
              <Check size={15} /> Accepter
            </button>
            <button className="trade-reject" onClick={() => respondTrade(trade.id, false)}>
              <X size={15} /> Refuser
            </button>
          </div>
        ) : (
          <button
            className="trade-cancel"
            onClick={() => cancelTrade(trade.id)}
          >
            Annuler la proposition
          </button>
        )}
      </article>
    )
  }

  return (
    <main className="card-trades-page">
      <div className="trades-container">
        <Link to="/collection" className="trades-back">
          <ArrowLeft size={17} /> Retour à la collection
        </Link>

        <header className="trades-hero">
          <span><Sparkles size={14} /> MIMI WORLD COMMUNITY</span>
          <h1>ÉCHANGES <b>DE CARTES</b></h1>
          <p>Échange tes cartes VALORANT avec les membres de Mimi World.</p>
        </header>

        {!user && !loading ? (
          <div className="trades-empty">
            <UserRound size={35} />
            <h2>Connecte-toi</h2>
            <p>Tu dois être connecté pour échanger des cartes.</p>
            <Link to="/login">Se connecter</Link>
          </div>
        ) : (
          <>
            <section className="trade-create">
              <div className="trades-heading">
                <div>
                  <span>PROPOSER UN ÉCHANGE</span>
                  <h2>Créer une proposition</h2>
                </div>
                <Send size={25} />
              </div>

              <div className="trade-form">
                <label>1. Choisir un membre</label>
                <div className="trade-search">
                  <Search size={16} />
                  <input
                    placeholder="Rechercher un pseudo..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={selectedMember}
                  onChange={e => loadRequestedCards(e.target.value)}
                >
                  <option value="">Sélectionner un membre</option>
                  {availableMembers.map(member => (
                    <option value={member.id} key={member.id}>
                      {member.username || 'Membre'}
                    </option>
                  ))}
                </select>

                <div className="trade-form-grid">
                  <div>
                    <label>2. Ta carte à proposer</label>
                    <select
                      value={offeredCard}
                      onChange={e => setOfferedCard(e.target.value)}
                    >
                      <option value="">Choisir ta carte</option>
                      {myCards.map(card => (
                        <option value={card.id} key={card.id}>
                          {card.card_catalog?.agent_name || 'Carte'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label>3. Carte à demander</label>
                    <select
                      value={requestedCard}
                      onChange={e => setRequestedCard(e.target.value)}
                      disabled={!selectedMember}
                    >
                      <option value="">Choisir une carte</option>
                      {memberCards.map(card => (
                        <option value={card.id} key={card.id}>
                          {card.card_catalog?.agent_name || 'Carte'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  className="trade-submit"
                  onClick={sendTrade}
                  disabled={sending || loading}
                >
                  <Send size={16} />
                  {sending ? 'Envoi...' : 'Envoyer la proposition'}
                </button>
              </div>
            </section>

            {message && (
              <div className="trade-message">
                <Sparkles size={16} /> {message}
              </div>
            )}

            <section className="trade-list-section">
              <div className="trade-tabs">
                <button
                  className={tab === 'received' ? 'active' : ''}
                  onClick={() => setTab('received')}
                >
                  Reçues ({received.length})
                </button>
                <button
                  className={tab === 'sent' ? 'active' : ''}
                  onClick={() => setTab('sent')}
                >
                  Envoyées ({sent.length})
                </button>
                <button
                  className={tab === 'history' ? 'active' : ''}
                  onClick={() => setTab('history')}
                >
                  Historique ({history.length})
                </button>
              </div>

              {loading ? (
                <div className="trades-empty">
                  <RefreshCw className="trades-spin" size={28} />
                  <p>Chargement des échanges...</p>
                </div>
              ) : (
                <div className="trade-list">
                  {tab === 'received' && (
                    received.length
                      ? received.map(trade => renderTradeCard(trade, true))
                      : <div className="trades-empty"><Package size={30} /><p>Aucune proposition reçue.</p></div>
                  )}

                  {tab === 'sent' && (
                    sent.length
                      ? sent.map(trade => renderTradeCard(trade, false))
                      : <div className="trades-empty"><Send size={30} /><p>Aucune proposition envoyée.</p></div>
                  )}

                  {tab === 'history' && (
                    history.length
                      ? history.map(trade => (
                        <article className="trade-history" key={trade.id}>
                          <strong>
                            {trade.status === 'accepted'
                              ? 'Échange accepté'
                              : 'Échange refusé'}
                          </strong>
                          <span>
                            {new Date(trade.created_at).toLocaleDateString('fr-FR')}
                          </span>
                        </article>
                      ))
                      : <div className="trades-empty"><Clock size={30} /><p>Aucun échange terminé.</p></div>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        <div className="trades-footer">
          <Link to="/collection">Voir ma collection VALORANT</Link>
        </div>
      </div>

      <style>{`
        .card-trades-page {
          min-height:100vh;
          padding:35px 20px 90px;
          color:#F4EFE4;
          background:
            radial-gradient(ellipse at 50% 0%,rgba(165,45,58,.15),transparent 45%),
            #091426;
        }

        .trades-container { max-width:1000px; margin:auto; }

        .trades-back {
          display:inline-flex;
          align-items:center;
          gap:8px;
          color:#C0B9AE;
          text-decoration:none;
          font-size:13px;
          margin-bottom:25px;
        }

        .trades-hero {
          padding:45px 25px;
          border:1px solid rgba(214,173,89,.3);
          border-radius:22px;
          text-align:center;
          background:linear-gradient(145deg,#172641,#101B32);
        }

        .trades-hero > span {
          display:inline-flex;
          align-items:center;
          gap:7px;
          color:#D6AD59;
          font-size:10px;
          font-weight:950;
          letter-spacing:2px;
        }

        .trades-hero h1 {
          margin:17px 0 10px;
          font-size:clamp(30px,6vw,52px);
          font-weight:1000;
        }

        .trades-hero h1 b { color:#D6AD59; }

        .trades-hero p {
          margin:0;
          color:#AEB9C9;
          font-size:13px;
        }

        .trade-create {
          margin-top:28px;
          padding:25px;
          border:1px solid rgba(214,173,89,.22);
          border-radius:17px;
          background:#101B32;
        }

        .trades-heading {
          display:flex;
          align-items:center;
          justify-content:space-between;
          margin-bottom:25px;
          color:#D6AD59;
        }

        .trades-heading span {
          font-size:9px;
          font-weight:950;
          letter-spacing:2px;
        }

        .trades-heading h2 {
          margin:7px 0 0;
          color:#F4EFE4;
          font-size:22px;
        }

        .trade-form {
          display:flex;
          flex-direction:column;
          gap:12px;
        }

        .trade-form label {
          color:#D6AD59;
          font-size:11px;
          font-weight:900;
        }

        .trade-search {
          display:flex;
          align-items:center;
          gap:10px;
          padding:0 13px;
          border:1px solid #293B56;
          border-radius:9px;
          color:#AEB9C9;
          background:#091426;
        }

        .trade-search input {
          width:100%;
          padding:13px 0;
          border:0;
          outline:0;
          color:#F4EFE4;
          background:transparent;
        }

        .trade-form select {
          width:100%;
          min-width:0;
          padding:13px;
          border:1px solid #293B56;
          border-radius:9px;
          color:#F4EFE4;
          background:#091426;
        }

        .trade-form-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:15px;
          margin-top:10px;
        }

        .trade-form-grid > div {
          display:flex;
          flex-direction:column;
          gap:10px;
        }

        .trade-submit {
          display:flex;
          justify-content:center;
          align-items:center;
          gap:9px;
          margin-top:12px;
          padding:14px;
          border:0;
          border-radius:9px;
          color:white;
          background:linear-gradient(135deg,#A52D3A,#76212D);
          font-weight:950;
          cursor:pointer;
        }

        .trade-submit:disabled { opacity:.5; cursor:not-allowed; }

        .trade-message {
          display:flex;
          align-items:center;
          gap:9px;
          margin-top:18px;
          padding:14px;
          border:1px solid rgba(214,173,89,.25);
          border-radius:10px;
          color:#D6AD59;
          background:#14223A;
          font-size:12px;
          overflow-wrap:anywhere;
        }

        .trade-list-section { margin-top:40px; }

        .trade-tabs {
          display:flex;
          gap:8px;
          margin-bottom:20px;
          border-bottom:1px solid #293B56;
        }

        .trade-tabs button {
          padding:13px 16px;
          border:0;
          border-bottom:2px solid transparent;
          color:#AEB9C9;
          background:transparent;
          font-size:12px;
          font-weight:850;
          cursor:pointer;
        }

        .trade-tabs button.active {
          border-bottom-color:#D6AD59;
          color:#D6AD59;
        }

        .trade-list {
          display:grid;
          gap:14px;
        }

        .trade-card {
          padding:18px;
          border:1px solid #293B56;
          border-radius:14px;
          background:#101B32;
        }

        .trade-card-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:10px;
        }

        .trade-member {
          display:flex;
          align-items:center;
          gap:8px;
          font-size:12px;
        }

        .trade-member svg { color:#D6AD59; }

        .trade-status {
          display:flex;
          align-items:center;
          gap:5px;
          color:#D6AD59;
          font-size:10px;
        }

        .trade-exchange {
          display:flex;
          justify-content:center;
          align-items:center;
          gap:30px;
          margin:22px 0;
        }

        .trade-item {
          display:flex;
          flex-direction:column;
          align-items:center;
          gap:7px;
          width:125px;
          text-align:center;
        }

        .trade-item img {
          width:90px;
          height:110px;
          object-fit:cover;
          border:1px solid rgba(214,173,89,.35);
          border-radius:9px;
          background:#172641;
        }

        .trade-item > span {
          color:#AEB9C9;
          font-size:9px;
          text-transform:uppercase;
          letter-spacing:1px;
        }

        .trade-item strong { font-size:12px; }

        .trade-arrow { color:#D6AD59; }

        .trade-actions {
          display:flex;
          gap:10px;
        }

        .trade-actions button,
        .trade-cancel {
          display:flex;
          justify-content:center;
          align-items:center;
          gap:7px;
          flex:1;
          padding:11px;
          border:0;
          border-radius:8px;
          color:white;
          background:#287B54;
          font-size:11px;
          font-weight:900;
          cursor:pointer;
        }

        .trade-actions .trade-reject {
          background:#762D38;
        }

        .trade-cancel {
          background:#263650;
        }

        .trade-history {
          display:flex;
          justify-content:space-between;
          gap:12px;
          padding:18px;
          border:1px solid #293B56;
          border-radius:10px;
          background:#101B32;
          font-size:12px;
        }

        .trade-history strong { color:#D6AD59; }
        .trade-history span { color:#AEB9C9; }

        .trades-empty {
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:12px;
          min-height:180px;
          padding:25px;
          border:1px dashed rgba(214,173,89,.3);
          border-radius:14px;
          color:#D6AD59;
          text-align:center;
          background:#101B32;
        }

        .trades-empty h2 {
          margin:0;
          color:#F4EFE4;
        }

        .trades-empty p {
          margin:0;
          color:#AEB9C9;
          font-size:12px;
        }

        .trades-empty a {
          color:#D6AD59;
        }

        .trades-spin { animation:tradeSpin 1s linear infinite; }

        @keyframes tradeSpin {
          to { transform:rotate(360deg); }
        }

        .trades-footer {
          margin-top:35px;
          text-align:center;
        }

        .trades-footer a {
          color:#D6AD59;
          font-size:12px;
          text-decoration:none;
        }

        @media(max-width:600px) {
          .card-trades-page { padding:20px 13px 60px; }
          .trade-form-grid { grid-template-columns:1fr; }
          .trade-tabs { overflow-x:auto; }
          .trade-tabs button { white-space:nowrap; padding:12px 10px; }
          .trade-exchange { gap:12px; }
          .trade-item { width:110px; }
          .trade-item img { width:80px; height:95px; }
        }
      `}</style>
    </main>
  )
}
