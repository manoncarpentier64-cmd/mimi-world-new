
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import {
  Gamepad2, Monitor, Users, Plus, RefreshCw,
  CalendarDays, ArrowLeft, Snowflake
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
          --cp-night: #101B32;
          --cp-deep: #091426;
          --cp-red: #A52D3A;
          --cp-red-dark: #76212D;
          --cp-gold: #D6AD59;
          --cp-ivory: #F4EFE4;
          --cp-muted: #C0B9AE;

          min-height: 100vh;
          padding: 125px 7% 80px;
          color: var(--cp-ivory);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(165,45,58,.19), transparent 42%),
            radial-gradient(ellipse at bottom right, rgba(214,173,89,.07), transparent 35%),
            linear-gradient(145deg, #101B32, #091426 75%);
        }

        .cp-wrap {
          max-width: 1050px;
          margin: auto;
        }

        .cp-back {
          display: inline-flex;
          gap: 9px;
          align-items: center;
          color: var(--cp-gold);
          text-decoration: none;
          margin-bottom: 30px;
          transition: .25s;
        }

        .cp-back:hover {
          color: var(--cp-ivory);
          transform: translateX(-4px);
        }

        .cp-hero {
          position: relative;
          overflow: hidden;
          padding: 45px;
          border: 1px solid rgba(214,173,89,.35);
          border-radius: 24px;
          background:
            radial-gradient(circle at 90% 10%, rgba(214,173,89,.13), transparent 35%),
            linear-gradient(125deg, #512A35, #291C2B 70%);
          box-shadow: 0 15px 45px rgba(0,0,0,.2);
        }

        .cp-hero::after {
          content: '❄';
          position: absolute;
          right: 35px;
          top: 20px;
          font-size: 85px;
          color: rgba(244,239,228,.07);
          pointer-events: none;
        }

        .cp-hero small {
          color: var(--cp-gold);
          letter-spacing: 3px;
          font-weight: 800;
        }

        .cp-hero h1 {
          font-size: clamp(32px, 5vw, 48px);
          margin: 15px 0;
          color: var(--cp-ivory);
        }

        .cp-hero p {
          color: #E8E1D5;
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
          color: var(--cp-ivory);
          margin-bottom: 18px;
        }

        .cp-section > h2 svg {
          color: var(--cp-gold);
        }

        .cp-card {
          padding: 28px;
          border-radius: 20px;
          background: linear-gradient(145deg, rgba(81,42,53,.85), rgba(41,28,43,.95));
          border: 1px solid rgba(214,173,89,.3);
          box-shadow: 0 12px 35px rgba(0,0,0,.16);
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
          padding: 14px;
          color: var(--cp-ivory);
          background: #101B32;
          border: 1px solid rgba(214,173,89,.3);
          border-radius: 11px;
          font: inherit;
          outline: none;
          transition: .25s;
          color-scheme: dark;
        }

        .cp-form input:focus,
        .cp-form select:focus,
        .cp-form textarea:focus {
          border-color: var(--cp-gold);
          box-shadow: 0 0 0 3px rgba(214,173,89,.1);
        }

        .cp-form input::placeholder,
        .cp-form textarea::placeholder {
          color: #B5AA9C;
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
          border: 1px solid var(--cp-gold);
          border-radius: 11px;
          background: linear-gradient(110deg, #BD3545, #76212D);
          color: var(--cp-ivory);
          font-weight: 800;
          cursor: pointer;
          text-decoration: none;
          font: inherit;
          transition: .25s;
        }

        .cp-button:hover {
          background: linear-gradient(110deg, #E8C879, #D6AD59);
          color: #291C2B;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(165,45,58,.2);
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
            radial-gradient(circle at 100% 0%, rgba(214,173,89,.09), transparent 40%),
            linear-gradient(145deg, #512A35, #291C2B);
          border: 1px solid rgba(214,173,89,.3);
          border-radius: 17px;
          transition: .25s;
        }

        .cp-party:hover {
          border-color: var(--cp-gold);
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(0,0,0,.2);
        }

        .cp-party h3 {
          margin: 0 0 8px;
          color: var(--cp-ivory);
        }

        .cp-party p {
          color: #E0D5C9;
          margin: 0;
          line-height: 1.6;
        }

        .cp-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 13px;
          color: var(--cp-gold);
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
          border: 1px dashed rgba(214,173,89,.45);
          border-radius: 17px;
          background: rgba(81,42,53,.35);
          margin-top: 20px;
        }

        .cp-empty svg {
          color: var(--cp-gold);
        }

        .cp-empty h3 {
          color: var(--cp-ivory);
        }

        .cp-message {
          margin-top: 16px;
          padding: 12px 15px;
          border-radius: 10px;
          color: var(--cp-gold);
          background: rgba(214,173,89,.08);
          border: 1px solid rgba(214,173,89,.2);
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
          <small>MIMI WORLD · VALORANT · WINTER EDITION</small>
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
              <Snowflake size={25} />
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
