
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

  function getCardForTrade(cardId) {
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
            <button
              className="trade-reject"
              onClick={() => respondTrade(trade.id, false)}
            >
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
      <style>{styles}</style>

      <div className="trades-container">
        <Link to="/collection" className="trades-back">
          <ArrowLeft size={17} /> Retour à la collection
        </Link>

        <header className="trades-hero">
          <div className="hero-icon">
            <Repeat size={29} />
          </div>

          <span>
            <Sparkles size={14} /> MIMI WORLD COMMUNITY
          </span>

          <h1>ÉCHANGES <b>DE CARTES</b></h1>
          <p>
            Échange tes cartes VALORANT avec les membres de Mimi World.
          </p>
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
                  <p>Choisis les cartes que tu souhaites échanger.</p>
                </div>
                <div className="heading-icon">
                  <Send size={23} />
                </div>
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
                      {memberCards
                        .filter(card => card.user_id === selectedMember)
                        .map(card => (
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
                <Sparkles size={16} />
                {message}
              </div>
            )}

            <section className="trade-list-section">
              <div className="list-heading">
                <div>
                  <span>ESPACE COMMUNAUTAIRE</span>
                  <h2>Mes échanges</h2>
                </div>
                <Repeat size={25} />
              </div>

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
    </main>
  )
}

const styles = `
.card-trades-page {
  --purple: #A855F7;
  --pink: #E879F9;
  --deep: #08060D;
  --panel: #171020;
  --panel-light: #21152E;
  --text: #F7F0FF;
  --muted: #A99BB8;
  --border: rgba(168,85,247,.22);

  min-height: 100vh;
  padding: 35px 20px 90px;
  color: var(--text);
  background:
    radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.13),transparent 48%),
    #08060D;
}

.card-trades-page * {
  box-sizing: border-box;
}

.trades-container {
  width: 100%;
  max-width: 1050px;
  margin: auto;
}

.trades-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #C78BFA;
  text-decoration: none;
  font-size: 13px;
  font-weight: 750;
  margin-bottom: 25px;
  transition: .2s;
}

.trades-back:hover {
  color: var(--pink);
  transform: translateX(-3px);
}

.trades-hero {
  position: relative;
  overflow: hidden;
  padding: 42px 25px;
  border: 1px solid rgba(168,85,247,.3);
  border-radius: 23px;
  text-align: center;
  background:
    radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.2),transparent 65%),
    linear-gradient(145deg,#21142F,#130D1D);
  box-shadow: 0 15px 45px rgba(0,0,0,.2);
}

.hero-icon {
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  margin: 0 auto 18px;
  border: 1px solid rgba(232,121,249,.3);
  border-radius: 19px;
  color: var(--pink);
  background: rgba(168,85,247,.13);
}

.trades-hero > span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #D7A5FF;
  font-size: 10px;
  font-weight: 950;
  letter-spacing: 2px;
}

.trades-hero h1 {
  margin: 16px 0 10px;
  font-size: clamp(29px,6vw,49px);
  font-weight: 950;
  letter-spacing: -1.5px;
}

.trades-hero h1 b {
  color: var(--pink);
}

.trades-hero p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

/* FORMULAIRE */

.trade-create {
  margin-top: 25px;
  padding: 25px;
  border: 1px solid var(--border);
  border-radius: 19px;
  background: linear-gradient(145deg,#1D1428,#110C19);
  box-shadow: 0 12px 35px rgba(0,0,0,.16);
}

.trades-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 25px;
}

.trades-heading span,
.list-heading span {
  color: #C78BFA;
  font-size: 10px;
  font-weight: 950;
  letter-spacing: 2px;
}

.trades-heading h2,
.list-heading h2 {
  margin: 7px 0;
  color: var(--text);
  font-size: 23px;
}

.trades-heading p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.heading-icon {
  display: grid;
  place-items: center;
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  border-radius: 15px;
  color: var(--pink);
  background: rgba(168,85,247,.13);
}

.trade-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trade-form label {
  color: #D7A5FF;
  font-size: 11px;
  font-weight: 900;
}

.trade-search {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 13px;
  border: 1px solid #39264C;
  border-radius: 10px;
  color: #B89BCB;
  background: #0D0914;
  transition: .2s;
}

.trade-search:focus-within {
  border-color: var(--purple);
  box-shadow: 0 0 0 3px rgba(168,85,247,.1);
}

.trade-search input {
  width: 100%;
  padding: 13px 0;
  border: 0;
  outline: 0;
  color: var(--text);
  background: transparent;
}

.trade-search input::placeholder {
  color: #82718F;
}

.trade-form select {
  width: 100%;
  min-width: 0;
  padding: 13px;
  border: 1px solid #39264C;
  border-radius: 10px;
  outline: none;
  color: var(--text);
  background: #0D0914;
  font-size: 12px;
}

.trade-form select:focus {
  border-color: var(--purple);
}

.trade-form select:disabled {
  opacity: .45;
  cursor: not-allowed;
}

.trade-form select option {
  color: white;
  background: #171020;
}

.trade-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-top: 10px;
}

.trade-form-grid > div {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.trade-submit {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  margin-top: 12px;
  padding: 15px;
  border: 1px solid rgba(232,121,249,.3);
  border-radius: 11px;
  color: white;
  background: linear-gradient(135deg,#9333EA,#C026D3);
  font-size: 13px;
  font-weight: 950;
  cursor: pointer;
  box-shadow: 0 7px 20px rgba(168,85,247,.18);
  transition: .2s;
}

.trade-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(168,85,247,.3);
}

.trade-submit:disabled {
  opacity: .5;
  cursor: not-allowed;
}

/* MESSAGE */

.trade-message {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 18px;
  padding: 14px;
  border: 1px solid rgba(168,85,247,.25);
  border-radius: 11px;
  color: #D7A5FF;
  background: rgba(168,85,247,.08);
  font-size: 12px;
  overflow-wrap: anywhere;
}

/* LISTE DES ÉCHANGES */

.trade-list-section {
  margin-top: 40px;
}

.list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  color: var(--pink);
}

.list-heading h2 {
  margin-bottom: 0;
}

.trade-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  overflow-x: auto;
  border-bottom: 1px solid #352442;
}

.trade-tabs button {
  padding: 13px 16px;
  border: 0;
  border-bottom: 2px solid transparent;
  color: var(--muted);
  background: transparent;
  font-size: 12px;
  font-weight: 850;
  white-space: nowrap;
  cursor: pointer;
  transition: .2s;
}

.trade-tabs button:hover {
  color: var(--text);
}

.trade-tabs button.active {
  border-bottom-color: var(--pink);
  color: var(--pink);
}

.trade-list {
  display: grid;
  gap: 14px;
}

.trade-card {
  padding: 19px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: linear-gradient(145deg,#1C1426,#110C19);
  transition: .2s;
}

.trade-card:hover {
  border-color: rgba(168,85,247,.4);
}

.trade-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.trade-member {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text);
  font-size: 12px;
}

.trade-member svg {
  color: var(--pink);
}

.trade-status {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 9px;
  border: 1px solid rgba(232,121,249,.18);
  border-radius: 20px;
  color: #D7A5FF;
  background: rgba(168,85,247,.09);
  font-size: 10px;
}

.trade-exchange {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 30px;
  margin: 25px 0;
}

.trade-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 125px;
  text-align: center;
}

.trade-item img {
  width: 90px;
  height: 110px;
  object-fit: cover;
  border: 1px solid rgba(168,85,247,.35);
  border-radius: 11px;
  background: #171020;
  box-shadow: 0 5px 20px rgba(0,0,0,.2);
}

.trade-item > span {
  color: #B89BCB;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.trade-item strong {
  color: var(--text);
  font-size: 12px;
}

.trade-arrow {
  color: var(--pink);
}

.trade-actions {
  display: flex;
  gap: 10px;
}

.trade-actions button,
.trade-cancel {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  flex: 1;
  padding: 12px;
  border: 1px solid rgba(168,85,247,.2);
  border-radius: 10px;
  color: white;
  background: linear-gradient(135deg,#7E22CE,#9333EA);
  font-size: 11px;
  font-weight: 900;
  cursor: pointer;
  transition: .2s;
}

.trade-actions button:hover,
.trade-cancel:hover {
  filter: brightness(1.15);
  transform: translateY(-1px);
}

.trade-actions .trade-reject {
  border-color: rgba(244,114,182,.2);
  background: rgba(190,24,93,.2);
  color: #F9A8D4;
}

.trade-cancel {
  width: 100%;
  background: rgba(168,85,247,.1);
  color: #D7A5FF;
}

.trade-history {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #171020;
  font-size: 12px;
}

.trade-history strong {
  color: #D7A5FF;
}

.trade-history span {
  color: var(--muted);
}

/* ÉTATS VIDES */

.trades-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 190px;
  padding: 25px;
  border: 1px dashed rgba(168,85,247,.3);
  border-radius: 16px;
  color: var(--pink);
  text-align: center;
  background: rgba(23,16,32,.8);
}

.trades-empty h2 {
  margin: 0;
  color: var(--text);
}

.trades-empty p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.trades-empty a {
  color: #D7A5FF;
  font-weight: 800;
}

.trades-spin {
  animation: tradeSpin 1s linear infinite;
}

@keyframes tradeSpin {
  to { transform: rotate(360deg); }
}

.trades-footer {
  margin-top: 35px;
  text-align: center;
}

.trades-footer a {
  color: #C78BFA;
  font-size: 12px;
  font-weight: 750;
  text-decoration: none;
}

.trades-footer a:hover {
  color: var(--pink);
}

/* MOBILE */

@media(max-width:600px) {
  .card-trades-page {
    padding: 20px 13px 60px;
  }

  .trades-hero {
    padding: 32px 16px;
  }

  .trade-create {
    padding: 19px;
  }

  .trade-form-grid {
    grid-template-columns: 1fr;
  }

  .trade-tabs button {
    padding: 12px 10px;
  }

  .trade-exchange {
    gap: 12px;
  }

  .trade-item {
    width: 110px;
  }

  .trade-item img {
    width: 80px;
    height: 95px;
  }

  .trade-actions {
    flex-direction: column;
  }

  .trade-history {
    flex-direction: column;
  }
}
`
