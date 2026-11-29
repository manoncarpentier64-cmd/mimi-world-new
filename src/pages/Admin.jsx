
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ShieldCheck,
  Users,
  CalendarDays,
  Trophy,
  RefreshCw,
  Plus,
  Trash2,
  Gamepad2,
  ExternalLink,
  Settings
} from 'lucide-react'

export default function Admin() {
  const [user, setUser] = useState(null)
  const [members, setMembers] = useState(0)
  const [events, setEvents] = useState([])
  const [scores, setScores] = useState(0)
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [category, setCategory] = useState('Communauté')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function loadAdmin() {
    setLoading(true)
    setMessage('')

    const { data: authData } = await supabase.auth.getUser()
    const currentUser = authData.user

    if (!currentUser) {
      setUser(null)
      setAuthorized(false)
      setLoading(false)
      return
    }

    setUser(currentUser)

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .maybeSingle()

    if (profile?.role !== 'admin') {
      setAuthorized(false)
      setLoading(false)
      return
    }

    setAuthorized(true)

    const [membersResult, eventsResult, scoresResult] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('community_events')
        .select('*')
        .order('event_date', { ascending: true }),
      supabase.from('arcade_scores').select('id', { count: 'exact', head: true })
    ])

    setMembers(membersResult.count || 0)
    setEvents(eventsResult.data || [])
    setScores(scoresResult.count || 0)

    setLoading(false)
  }

  useEffect(() => {
    loadAdmin()
  }, [])

  async function createEvent(e) {
    e.preventDefault()
    setMessage('')

    if (!title.trim() || !date) {
      setMessage('Ajoute un titre et une date.')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('community_events')
      .insert({
        title: title.trim(),
        description: description.trim(),
        category,
        event_date: new Date(date).toISOString(),
        is_published: true
      })

    if (error) {
      setMessage('Erreur : ' + error.message)
    } else {
      setTitle('')
      setDescription('')
      setDate('')
      setMessage('Événement publié avec succès !')
      await loadAdmin()
    }

    setSaving(false)
  }

  async function deleteEvent(id) {
    const confirmed = window.confirm('Supprimer cet événement ?')
    if (!confirmed) return

    const { error } = await supabase
      .from('community_events')
      .delete()
      .eq('id', id)

    if (error) {
      setMessage('Impossible de supprimer cet événement.')
    } else {
      setEvents(previous => previous.filter(event => event.id !== id))
      setMessage('Événement supprimé.')
    }
  }

  if (loading) {
    return (
      <main className="admin-page">
        <div className="admin-state">
          <RefreshCw className="admin-spin" size={28} />
          Chargement de l'administration...
        </div>
      </main>
    )
  }

  if (!user || !authorized) {
    return (
      <main className="admin-page">
        <div className="admin-state">
          <ShieldCheck size={42} />
          <h1>Accès réservé</h1>
          <p>Cette page est accessible uniquement aux administrateurs.</p>
          <Link to="/login">Se connecter</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <section className="admin-hero">
        <div className="admin-hero-glow" />

        <div className="admin-hero-content">
          <span className="admin-eyebrow">
            <ShieldCheck size={16} /> MIMI WORLD CONTROL CENTER
          </span>

          <h1>
            ADMIN
            <span> PANEL</span>
          </h1>

          <p>
            Bienvenue dans ton espace de gestion.
            Administre la communauté et les événements de Mimi World.
          </p>
        </div>

        <div className="admin-hero-icon">
          <Settings size={100} strokeWidth={0.8} />
        </div>
      </section>

      <section className="admin-stats">
        <article className="admin-stat">
          <Users size={25} />
          <strong>{members}</strong>
          <span>Membres inscrits</span>
        </article>

        <article className="admin-stat">
          <CalendarDays size={25} />
          <strong>{events.length}</strong>
          <span>Événements</span>
        </article>

        <article className="admin-stat">
          <Trophy size={25} />
          <strong>{scores}</strong>
          <span>Scores enregistrés</span>
        </article>
      </section>

      <section className="admin-section">
        <div className="admin-heading">
          <div>
            <span className="admin-small-title">COMMUNITY MANAGEMENT</span>
            <h2>Créer un événement</h2>
            <p>Publie une soirée ou une activité pour les membres.</p>
          </div>
        </div>

        <form className="admin-form" onSubmit={createEvent}>
          <label>
            Titre de l'événement
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ex : Soirée Valorant communautaire"
              maxLength={100}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Décris ton événement..."
              rows={4}
              maxLength={1000}
            />
          </label>

          <div className="admin-form-row">
            <label>
              Catégorie
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option>Communauté</option>
                <option>Valorant</option>
                <option>Soirée</option>
                <option>Tournoi</option>
                <option>Arcade</option>
                <option>Spécial</option>
              </select>
            </label>

            <label>
              Date et heure
              <input
                type="datetime-local"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </label>
          </div>

          {message && <p className="admin-message">{message}</p>}

          <button type="submit" disabled={saving}>
            <Plus size={18} />
            {saving ? 'Publication...' : 'Publier l’événement'}
          </button>
        </form>
      </section>

      <section className="admin-section">
        <div className="admin-heading">
          <div>
            <span className="admin-small-title">EVENT MANAGER</span>
            <h2>Gérer les événements</h2>
            <p>Retrouve et supprime les événements publiés.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadAdmin}
            disabled={loading}
          >
            <RefreshCw size={16} /> Actualiser
          </button>
        </div>

        {events.length === 0 ? (
          <div className="admin-empty">
            Aucun événement pour le moment.
          </div>
        ) : (
          <div className="admin-event-list">
            {events.map(event => (
              <article className="admin-event" key={event.id}>
                <div className="admin-event-icon">
                  <CalendarDays size={22} />
                </div>

                <div className="admin-event-info">
                  <strong>{event.title}</strong>
                  <span>
                    {event.category || 'Communauté'} · {' '}
                    {new Date(event.event_date).toLocaleString('fr-FR')}
                  </span>
                </div>

                <button
                  className="admin-delete"
                  onClick={() => deleteEvent(event.id)}
                  aria-label={`Supprimer ${event.title}`}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="admin-heading">
          <div>
            <span className="admin-small-title">QUICK ACCESS</span>
            <h2>Accès rapides</h2>
          </div>
        </div>

        <div className="admin-links">
          <Link to="/members">
            <Users size={21} />
            Membres
            <ExternalLink size={16} />
          </Link>

          <Link to="/leaderboard">
            <Trophy size={21} />
            Classement
            <ExternalLink size={16} />
          </Link>

          <Link to="/arcade">
            <Gamepad2 size={21} />
            Arcades
            <ExternalLink size={16} />
          </Link>

          <Link to="/community">
            <CalendarDays size={21} />
            Communauté
            <ExternalLink size={16} />
          </Link>
        </div>
      </section>

      <style>{`
        .admin-page {
          min-height: 100vh;
          padding: 45px 7% 100px;
          color: #eaf5ff;
        }

        .admin-hero {
          position: relative;
          min-height: 320px;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 45px;
          border: 1px solid rgba(112,190,255,.2);
          border-radius: 25px;
          background: linear-gradient(120deg,#153858,#09182c);
        }

        .admin-hero-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          right: 7%;
          background: rgba(57,155,255,.16);
          filter: blur(95px);
          border-radius: 50%;
        }

        .admin-hero-content {
          position: relative;
          z-index: 1;
          max-width: 650px;
        }

        .admin-eyebrow,
        .admin-small-title {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #83caff;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .admin-hero h1 {
          margin: 20px 0;
          font-size: clamp(43px,7vw,72px);
          line-height: .98;
          font-weight: 900;
          letter-spacing: -3px;
        }

        .admin-hero h1 span {
          display: block;
          color: #78bdff;
        }

        .admin-hero p,
        .admin-heading p {
          color: #a7bfd7;
          line-height: 1.7;
        }

        .admin-hero-icon {
          position: absolute;
          right: 10%;
          color: rgba(119,190,255,.13);
        }

        .admin-stats {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 18px;
          margin-top: 30px;
        }

        .admin-stat {
          display: flex;
          flex-direction: column;
          gap: 9px;
          padding: 24px;
          border: 1px solid rgba(112,190,255,.16);
          border-radius: 17px;
          background: rgba(12,35,59,.8);
        }

        .admin-stat svg {
          color: #8bcaff;
        }

        .admin-stat strong {
          font-size: 29px;
        }

        .admin-stat span {
          color: #91aac2;
          font-size: 13px;
        }

        .admin-section {
          margin-top: 65px;
        }

        .admin-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }

        .admin-heading h2 {
          margin: 10px 0;
          font-size: 29px;
        }

        .admin-form {
          display: flex;
          flex-direction: column;
          gap: 19px;
          padding: 28px;
          border: 1px solid rgba(112,190,255,.16);
          border-radius: 18px;
          background: rgba(12,35,59,.8);
        }

        .admin-form label {
          display: flex;
          flex-direction: column;
          gap: 9px;
          color: #cce5fa;
          font-size: 13px;
          font-weight: 700;
        }

        .admin-form input,
        .admin-form textarea,
        .admin-form select {
          width: 100%;
          box-sizing: border-box;
          padding: 14px;
          border: 1px solid rgba(112,190,255,.2);
          border-radius: 11px;
          outline: none;
          color: #eaf5ff;
          background: #102b46;
          font: inherit;
        }

        .admin-form input:focus,
        .admin-form textarea:focus,
        .admin-form select:focus {
          border-color: #83caff;
        }

        .admin-form input::placeholder,
        .admin-form textarea::placeholder {
          color: #7894af;
        }

        .admin-form input[type="datetime-local"] {
          color-scheme: dark;
        }

        .admin-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 17px;
        }

        .admin-form button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          align-self: flex-start;
          padding: 14px 19px;
          border: none;
          border-radius: 11px;
          color: #07182b;
          background: #8bcaff;
          font-weight: 800;
          cursor: pointer;
        }

        .admin-form button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .admin-message {
          color: #a8d7ff;
          font-size: 13px;
        }

        .admin-refresh {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          border: 1px solid rgba(112,190,255,.2);
          border-radius: 11px;
          color: #cce8ff;
          background: rgba(20,54,85,.8);
          cursor: pointer;
        }

        .admin-event-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .admin-event {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 17px;
          border: 1px solid rgba(112,190,255,.14);
          border-radius: 14px;
          background: rgba(12,35,59,.75);
        }

        .admin-event-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 12px;
          color: #8bcaff;
          background: rgba(90,166,235,.13);
        }

        .admin-event-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .admin-event-info strong {
          overflow-wrap: anywhere;
        }

        .admin-event-info span {
          color: #91aac2;
          font-size: 12px;
        }

        .admin-delete {
          display: grid;
          place-items: center;
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          border: 1px solid rgba(255,130,130,.2);
          border-radius: 10px;
          color: #ffaaaa;
          background: rgba(255,100,100,.08);
          cursor: pointer;
        }

        .admin-empty,
        .admin-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          min-height: 200px;
          padding: 25px;
          border: 1px solid rgba(112,190,255,.15);
          border-radius: 18px;
          color: #9bcfff;
          background: rgba(12,35,59,.65);
          text-align: center;
        }

        .admin-state a {
          padding: 12px 17px;
          border-radius: 10px;
          color: #07182b;
          background: #8bcaff;
          text-decoration: none;
          font-weight: 800;
        }

        .admin-spin {
          animation: admin-rotate 1s linear infinite;
        }

        @keyframes admin-rotate {
          to { transform: rotate(360deg); }
        }

        .admin-links {
          display: grid;
          grid-template-columns: repeat(2,1fr);
          gap: 13px;
        }

        .admin-links a {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 19px;
          border: 1px solid rgba(112,190,255,.15);
          border-radius: 14px;
          color: #cce8ff;
          background: rgba(12,35,59,.75);
          text-decoration: none;
          font-weight: 700;
          transition: .2s;
        }

        .admin-links a:hover {
          transform: translateY(-3px);
          border-color: rgba(139,202,255,.45);
        }

        .admin-links a svg:first-child {
          color: #8bcaff;
        }

        .admin-links a svg:last-child {
          margin-left: auto;
          color: #7894af;
        }

        @media(max-width:650px) {
          .admin-page {
            padding: 25px 5% 70px;
          }

          .admin-hero {
            padding: 30px 22px;
          }

          .admin-hero-icon {
            right: -25px;
            bottom: 10px;
          }

          .admin-stats {
            grid-template-columns: 1fr;
          }

          .admin-form-row,
          .admin-links {
            grid-template-columns: 1fr;
          }

          .admin-heading {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  )
}
