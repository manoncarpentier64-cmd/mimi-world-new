
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import {
  Gamepad2, Monitor, Users, Plus, RefreshCw,
  CalendarDays, ArrowLeft, Sparkles
} from 'lucide-react'
import { Link } from 'react-router-dom'

const discordUrl = 'https://discord.gg/S8d9zG5ZK'

export default function CommunityParties() {
  const [user, setUser] = useState(null)
  const [parties, setParties] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    title: '',
    platform: 'Console',
    party_date: '',
    description: '',
    max_players: 5
  })

  useEffect(() => {
    loadParties()
  }, [])

  async function loadParties() {
    setLoading(true)

    const { data: auth } = await supabase.auth.getUser()
    setUser(auth?.user || null)

    const { data, error } = await supabase
      .from('community_parties')
      .select('*')
      .order('party_date', { ascending: true })

    if (error) {
      setMessage('La liste des parties est indisponible pour le moment.')
    } else {
      setParties(data || [])
    }

    setLoading(false)
  }

  async function createParty(e) {
    e.preventDefault()

    if (!user) {
      setMessage('Connecte-toi pour proposer une partie.')
      return
    }

    setCreating(true)
    setMessage('')

    const { error } = await supabase
      .from('community_parties')
      .insert({
        user_id: user.id,
        title: form.title.trim(),
        platform: form.platform,
        party_date: new Date(form.party_date).toISOString(),
        description: form.description.trim(),
        max_players: Number(form.max_players)
      })

    if (error) {
      setMessage('Erreur : ' + error.message)
    } else {
      setMessage('Ta partie a bien été créée !')

      setForm({
        title: '',
        platform: 'Console',
        party_date: '',
        description: '',
        max_players: 5
      })

      await loadParties()
    }

    setCreating(false)
  }

  return (
    <main className="cp-page">
      <style>{`
        .cp-page {
          --cp-bg: #08060D;
          --cp-deep: #100B18;
          --cp-panel: #171020;
          --cp-panel-light: #21152E;
          --cp-purple: #A855F7;
          --cp-pink: #E879F9;
          --cp-text: #F7F0FF;
          --cp-muted: #B9A9C9;
          --cp-border: rgba(168,85,247,.22);

          min-height: 100vh;
          padding: 125px 7% 80px;
          color: var(--cp-text);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 42%),
            radial-gradient(ellipse at bottom right, rgba(232,121,249,.07), transparent 35%),
            #08060D;
        }

        .cp-wrap {
          max-width: 1050px;
          margin: auto;
        }

        .cp-back {
          display: inline-flex;
          gap: 9px;
          align-items: center;
          color: var(--cp-pink);
          text-decoration: none;
          margin-bottom: 30px;
          transition: .25s;
        }

        .cp-back:hover {
          color: var(--cp-text);
          transform: translateX(-4px);
        }

        .cp-hero {
          position: relative;
          overflow: hidden;
          padding: 45px;
          border: 1px solid var(--cp-border);
          border-radius: 24px;
          background:
            radial-gradient(circle at 90% 10%, rgba(232,121,249,.12), transparent 35%),
            linear-gradient(125deg, #21152E, #100B18 75%);
          box-shadow: 0 15px 45px rgba(0,0,0,.25);
        }

        .cp-hero::after {
          content: '✦';
          position: absolute;
          right: 38px;
          top: 20px;
          font-size: 85px;
          color: rgba(232,121,249,.08);
          pointer-events: none;
        }

        .cp-hero small {
          color: var(--cp-pink);
          letter-spacing: 3px;
          font-weight: 800;
        }

        .cp-hero h1 {
          font-size: clamp(32px, 5vw, 48px);
          margin: 15px 0;
          color: var(--cp-text);
        }

        .cp-hero p {
          color: var(--cp-muted);
          line-height: 1.8;
          max-width: 650px;
        }

        .cp-section {
          margin-top: 40px;
        }

        .cp-section > h2 {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--cp-text);
          margin-bottom: 18px;
        }

        .cp-section > h2 svg {
          color: var(--cp-purple);
        }

        .cp-card {
          padding: 28px;
          border-radius: 20px;
          background: linear-gradient(145deg, rgba(33,21,46,.95), rgba(23,16,32,.98));
          border: 1px solid var(--cp-border);
          box-shadow: 0 12px 35px rgba(0,0,0,.2);
        }

        .cp-form {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-top: 20px;
        }

        .cp-form input,
        .cp-form select,
        .cp-form textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          color: var(--cp-text);
          background: #100B18;
          border: 1px solid var(--cp-border);
          border-radius: 11px;
          font: inherit;
          outline: none;
          transition: .25s;
          color-scheme: dark;
        }

        .cp-form input:focus,
        .cp-form select:focus,
        .cp-form textarea:focus {
          border-color: var(--cp-purple);
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
        }

        .cp-form input::placeholder,
        .cp-form textarea::placeholder {
          color: #9483A6;
        }

        .cp-form textarea {
          min-height: 100px;
          resize: vertical;
        }

        .cp-full {
          grid-column: 1 / -1;
        }

        .cp-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 19px;
          border: 1px solid rgba(232,121,249,.35);
          border-radius: 11px;
          background: linear-gradient(110deg, #A855F7, #7E36C9);
          color: white;
          font-weight: 800;
          cursor: pointer;
          text-decoration: none;
          font: inherit;
          transition: .25s;
        }

        .cp-button:hover {
          background: linear-gradient(110deg, #C084FC, #E879F9);
          color: #100B18;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(168,85,247,.2);
        }

        .cp-button:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .cp-party-list {
          display: grid;
          gap: 15px;
          margin-top: 20px;
        }

        .cp-party {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          align-items: center;
          padding: 23px;
          background:
            radial-gradient(circle at 100% 0%, rgba(232,121,249,.08), transparent 40%),
            linear-gradient(145deg, #21152E, #171020);
          border: 1px solid var(--cp-border);
          border-radius: 17px;
          transition: .25s;
        }

        .cp-party:hover {
          border-color: rgba(168,85,247,.55);
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,.25);
        }

        .cp-party h3 {
          margin: 0 0 8px;
          color: var(--cp-text);
        }

        .cp-party p {
          color: var(--cp-muted);
          margin: 0;
          line-height: 1.6;
        }

        .cp-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 13px;
          color: var(--cp-pink);
          font-size: 13px;
        }

        .cp-meta span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .cp-empty {
          padding: 35px;
          text-align: center;
          color: var(--cp-muted);
          border: 1px dashed rgba(168,85,247,.35);
          border-radius: 17px;
          background: rgba(23,16,32,.65);
          margin-top: 20px;
        }

        .cp-empty svg {
          color: var(--cp-pink);
        }

        .cp-empty h3 {
          color: var(--cp-text);
        }

        .cp-message {
          margin-top: 16px;
          padding: 12px 15px;
          border-radius: 10px;
          color: var(--cp-pink);
          background: rgba(168,85,247,.09);
          border: 1px solid var(--cp-border);
          font-size: 14px;
        }

        @media(max-width: 650px) {
          .cp-page {
            padding: 105px 5% 60px;
          }

          .cp-hero {
            padding: 28px;
          }

          .cp-form {
            grid-template-columns: 1fr;
          }

          .cp-full {
            grid-column: auto;
          }

          .cp-party {
            align-items: flex-start;
            flex-direction: column;
          }

          .cp-party .cp-button {
            width: 100%;
          }

          .cp-meta {
            flex-direction: column;
            gap: 9px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .cp-page *,
          .cp-page *::before,
          .cp-page *::after {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="cp-wrap">
        <Link to="/community" className="cp-back">
          <ArrowLeft size={17} /> Retour à la communauté
        </Link>

        <section className="cp-hero">
          <small>MIMI WORLD · VALORANT · COMMUNITY</small>
          <h1>Parties personnalisées</h1>
          <p>
            Retrouve les joueurs de Mimi World, forme ton équipe et organise
            tes propres parties Valorant sur console ou PC.
          </p>
        </section>

        <section className="cp-section cp-card">
          <h2><Plus size={20} /> Proposer une partie</h2>

          {user ? (
            <form className="cp-form" onSubmit={createParty}>
              <input
                placeholder="Nom de la partie"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
              />

              <select
                value={form.platform}
                onChange={e => setForm({ ...form, platform: e.target.value })}
              >
                <option>Console</option>
                <option>PC</option>
              </select>

              <input
                type="datetime-local"
                value={form.party_date}
                onChange={e => setForm({ ...form, party_date: e.target.value })}
                required
              />

              <select
                value={form.max_players}
                onChange={e => setForm({ ...form, max_players: e.target.value })}
              >
                {[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <option value={n} key={n}>{n} joueurs maximum</option>
                ))}
              </select>

              <textarea
                className="cp-full"
                placeholder="Décris ta partie, le mode de jeu, les conditions..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />

              <button className="cp-button cp-full" disabled={creating}>
                <Plus size={17} />
                {creating ? 'Création...' : 'Créer ma partie'}
              </button>
            </form>
          ) : (
            <p>Connecte-toi pour pouvoir proposer une partie.</p>
          )}

          {message && <div className="cp-message">{message}</div>}
        </section>

        <section className="cp-section">
          <h2><Users size={21} /> Parties proposées</h2>

          <button className="cp-button" onClick={loadParties}>
            <RefreshCw size={16} /> Actualiser
          </button>

          {loading ? (
            <div className="cp-empty">
              <Sparkles size={25} />
              <p>Chargement des parties...</p>
            </div>
          ) : parties.length === 0 ? (
            <div className="cp-empty">
              <Gamepad2 size={30} />
              <h3>Aucune partie pour le moment</h3>
              <p>Sois le premier à proposer une partie à la communauté !</p>
            </div>
          ) : (
            <div className="cp-party-list">
              {parties.map(party => (
                <article className="cp-party" key={party.id}>
                  <div>
                    <h3>{party.title}</h3>
                    <p>
                      {party.description || 'Une partie organisée par la communauté.'}
                    </p>

                    <div className="cp-meta">
                      <span><Monitor size={14} /> {party.platform}</span>
                      <span>
                        <CalendarDays size={14} />
                        {new Date(party.party_date).toLocaleString('fr-FR')}
                      </span>
                      <span>
                        <Users size={14} /> {party.max_players} joueurs max.
                      </span>
                    </div>
                  </div>

                  <a
                    className="cp-button"
                    href={discordUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Users size={16} /> Rejoindre le Discord
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
