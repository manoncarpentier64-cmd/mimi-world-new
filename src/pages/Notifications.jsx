
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Bell, BellRing, Check, CheckCheck, Trash2,
  Gift, CalendarDays, Trophy, Info, RefreshCw,
  Inbox, Snowflake, Repeat
} from 'lucide-react'
import './Notifications.css'

const icons = {
  gift: Gift,
  event: CalendarDays,
  trophy: Trophy,
  info: Info,
  trade: Repeat
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)

  async function loadNotifications() {
    setLoading(true)
    setError('')

    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData?.user) {
      setUser(null)
      setNotifications([])
      setLoading(false)
      return
    }

    setUser(authData.user)

    const { data, error: queryError } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', authData.user.id)
      .order('created_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
    } else {
      setNotifications(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  async function markAsRead(id) {
    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('id', id)

    if (!error) {
      setNotifications(prev =>
        prev.map(item =>
          item.id === id ? { ...item, is_read: true } : item
        )
      )
    }
  }

  async function markAllAsRead() {
    if (!user) return

    const { error } = await supabase
      .from('user_notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)

    if (!error) {
      setNotifications(prev =>
        prev.map(item => ({ ...item, is_read: true }))
      )
    }
  }

  async function deleteNotification(id) {
    const { error } = await supabase
      .from('user_notifications')
      .delete()
      .eq('id', id)

    if (!error) {
      setNotifications(prev =>
        prev.filter(item => item.id !== id)
      )
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  const filteredNotifications = notifications.filter(item => {
    if (filter === 'unread') return !item.is_read
    if (filter === 'read') return item.is_read
    return true
  })

  function formatDate(date) {
    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <main className="notifications-page">

      <style>{`
        .notifications-page {
          --n-night: #091426;
          --n-blue: #101B32;
          --n-panel: #172641;
          --n-red: #A52D3A;
          --n-red-dark: #76212D;
          --n-gold: #D6AD59;
          --n-ivory: #F4EFE4;
          --n-muted: #C0B9AE;

          min-height: 100vh;
          padding: 45px 6% 80px;
          color: var(--n-ivory);
          background:
            radial-gradient(circle at 85% 5%, rgba(165,45,58,.17), transparent 30%),
            linear-gradient(135deg, var(--n-night), var(--n-blue));
        }

        .notifications-page * { box-sizing: border-box; }

        .notifications-hero {
          position: relative;
          max-width: 1200px;
          margin: 0 auto 45px;
          padding: 55px 6%;
          border-radius: 25px;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 30px;
          border: 1px solid rgba(214,173,89,.3);
          background:
            linear-gradient(110deg, rgba(9,20,38,.98), rgba(26,41,66,.94)),
            var(--n-panel);
          box-shadow: 0 20px 60px rgba(0,0,0,.2);
        }

        .notifications-hero-content {
          position: relative;
          z-index: 2;
          max-width: 700px;
        }

        .notifications-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--n-gold);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .notifications-hero h1 {
          font-size: clamp(32px,5vw,55px);
          line-height: 1.1;
          margin: 18px 0;
          font-weight: 950;
          letter-spacing: -1.5px;
        }

        .notifications-hero h1 span { color: var(--n-gold); }

        .notifications-hero p {
          color: var(--n-muted);
          line-height: 1.7;
          font-size: 14px;
        }

        .notifications-stats {
          display: flex;
          gap: 35px;
          margin-top: 30px;
        }

        .notifications-stats div {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .notifications-stats strong {
          font-size: 27px;
          color: var(--n-gold);
        }

        .notifications-stats span {
          font-size: 11px;
          color: var(--n-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .notifications-hero-icon {
          color: var(--n-gold);
          opacity: .8;
          padding: 25px;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 50%;
          background: rgba(214,173,89,.07);
        }

        .notifications-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          background: rgba(165,45,58,.10);
          filter: blur(2px);
        }

        .orb-one {
          width: 220px;
          height: 220px;
          right: 12%;
          top: -130px;
        }

        .orb-two {
          width: 150px;
          height: 150px;
          right: 35%;
          bottom: -120px;
        }

        .notifications-content {
          max-width: 1200px;
          margin: auto;
        }

        .notifications-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .notifications-toolbar h2 {
          margin: 0 0 7px;
          font-size: 23px;
        }

        .notifications-toolbar p {
          margin: 0;
          color: var(--n-muted);
          font-size: 13px;
        }

        .notifications-refresh {
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid rgba(214,173,89,.35);
          border-radius: 10px;
          padding: 11px 16px;
          color: var(--n-gold);
          background: rgba(214,173,89,.07);
          cursor: pointer;
          transition: .2s;
        }

        .notifications-refresh:hover {
          background: rgba(214,173,89,.16);
        }

        .notifications-refresh:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .notifications-filters {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .notifications-filters button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 10px;
          padding: 10px 15px;
          background: rgba(23,38,65,.75);
          color: var(--n-muted);
          font-size: 12px;
          cursor: pointer;
          transition: .2s;
        }

        .notifications-filters button.selected {
          color: var(--n-ivory);
          border-color: var(--n-gold);
          background: rgba(214,173,89,.13);
        }

        .notifications-filters button span {
          color: var(--n-gold);
          font-weight: 900;
        }

        .notifications-filters .notifications-mark-all {
          margin-left: auto;
          color: var(--n-gold);
          border-color: rgba(214,173,89,.3);
        }

        .notifications-state {
          min-height: 270px;
          padding: 45px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 20px;
          background: rgba(23,38,65,.7);
        }

        .notifications-state > svg {
          color: var(--n-gold);
          margin-bottom: 15px;
        }

        .notifications-state h3 {
          margin: 5px 0;
          font-size: 19px;
        }

        .notifications-state p {
          color: var(--n-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .notifications-state a,
        .notifications-state button {
          display: inline-block;
          margin-top: 12px;
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid var(--n-gold);
          background: rgba(214,173,89,.12);
          color: var(--n-gold);
          text-decoration: none;
          cursor: pointer;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .notification-card {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 20px;
          border-radius: 16px;
          border: 1px solid rgba(214,173,89,.16);
          background: rgba(23,38,65,.8);
          transition: .2s;
        }

        .notification-card:hover {
          border-color: rgba(214,173,89,.4);
          transform: translateY(-2px);
        }

        .notification-card.unread {
          border-left: 4px solid var(--n-red);
          background: linear-gradient(100deg,rgba(165,45,58,.12),rgba(23,38,65,.9));
        }

        .notification-icon {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          color: var(--n-gold);
          background: rgba(214,173,89,.10);
          border: 1px solid rgba(214,173,89,.18);
        }

        .notification-icon.gift {
          color: #E8B4BA;
          background: rgba(165,45,58,.15);
        }

        .notification-icon.event { color: var(--n-gold); }
        .notification-icon.trophy { color: #F0CC78; }

        .notification-icon.trade {
          color: #F0CC78;
          background: rgba(165,45,58,.17);
          border-color: rgba(214,173,89,.35);
        }

        .notification-info {
          flex: 1;
          min-width: 0;
        }

        .notification-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .notification-heading h3 {
          margin: 0;
          font-size: 15px;
          overflow-wrap: anywhere;
        }

        .notification-new {
          padding: 4px 8px;
          border-radius: 20px;
          color: #F4EFE4;
          background: var(--n-red);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .notification-info p {
          margin: 7px 0;
          color: var(--n-muted);
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .notification-info time {
          color: #9299A8;
          font-size: 11px;
        }

        .notification-trade-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
          padding: 9px 13px;
          border-radius: 9px;
          background: rgba(165,45,58,.2);
          border: 1px solid rgba(214,173,89,.4);
          color: #D6AD59;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          transition: .2s;
        }

        .notification-trade-link:hover {
          background: rgba(165,45,58,.35);
          border-color: #D6AD59;
        }

        .notification-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }

        .notification-actions button {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          border: 1px solid rgba(214,173,89,.2);
          color: var(--n-muted);
          background: rgba(9,20,38,.6);
          cursor: pointer;
          transition: .2s;
        }

        .notification-actions button:hover {
          color: var(--n-gold);
          border-color: var(--n-gold);
        }

        .notifications-loader {
          animation: notification-spin 1s linear infinite;
        }

        @keyframes notification-spin {
          to { transform: rotate(360deg); }
        }

        @media(max-width:650px) {
          .notifications-page { padding: 25px 15px 55px; }

          .notifications-hero {
            padding: 35px 22px;
            border-radius: 18px;
          }

          .notifications-hero-icon { display: none; }
          .notifications-stats { gap: 25px; }
          .notifications-filters { gap: 7px; }

          .notifications-filters button { padding: 9px 11px; }
          .notifications-filters .notifications-mark-all { margin-left: 0; }

          .notification-card {
            padding: 14px 11px;
            gap: 11px;
            align-items: flex-start;
          }

          .notification-icon {
            width: 39px;
            height: 39px;
          }

          .notification-heading h3 { font-size: 13px; }
          .notification-info p { font-size: 12px; }

          .notification-actions { flex-direction: column; }

          .notification-actions button {
            width: 31px;
            height: 31px;
          }
        }
      `}</style>

      <section className="notifications-hero">
        <div className="notifications-orb orb-one" />
        <div className="notifications-orb orb-two" />

        <div className="notifications-hero-content">
          <div className="notifications-eyebrow">
            <Snowflake size={15} />
            MIMI WORLD CHRISTMAS
          </div>

          <h1>
            Centre des <span>notifications</span>
          </h1>

          <p>
            Toutes les nouveautés de ton univers Mimi World,
            réunies au même endroit.
          </p>

          <div className="notifications-stats">
            <div>
              <strong>{notifications.length}</strong>
              <span>Notifications</span>
            </div>

            <div>
              <strong>{unreadCount}</strong>
              <span>Non lues</span>
            </div>
          </div>
        </div>

        <div className="notifications-hero-icon">
          <BellRing size={76} strokeWidth={1.1} />
        </div>
      </section>

      <section className="notifications-content">
        <div className="notifications-toolbar">
          <div>
            <h2>Ta boîte de réception</h2>
            <p>Reste au courant de tout ce qui se passe.</p>
          </div>

          <button
            className="notifications-refresh"
            onClick={loadNotifications}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>
        </div>

        <div className="notifications-filters">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'unread', label: 'Non lues' },
            { id: 'read', label: 'Lues' }
          ].map(item => (
            <button
              key={item.id}
              className={filter === item.id ? 'selected' : ''}
              onClick={() => setFilter(item.id)}
            >
              {item.label}

              {item.id === 'unread' && unreadCount > 0 && (
                <span>{unreadCount}</span>
              )}
            </button>
          ))}

          {unreadCount > 0 && (
            <button
              className="notifications-mark-all"
              onClick={markAllAsRead}
            >
              <CheckCheck size={15} />
              Tout marquer comme lu
            </button>
          )}
        </div>

        {loading ? (
          <div className="notifications-state">
            <RefreshCw className="notifications-loader" size={30} />
            <p>Chargement de tes notifications...</p>
          </div>
        ) : !user ? (
          <div className="notifications-state">
            <Bell size={38} />
            <h3>Connecte-toi pour continuer</h3>
            <p>Ton espace personnel est disponible après connexion.</p>
            <Link to="/login">Se connecter</Link>
          </div>
        ) : error ? (
          <div className="notifications-state">
            <Info size={35} />
            <h3>Impossible de charger les notifications</h3>
            <p>{error}</p>
            <button onClick={loadNotifications}>Réessayer</button>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-state">
            <Inbox size={42} />

            <h3>
              {filter === 'unread'
                ? 'Tout est à jour !'
                : filter === 'read'
                  ? 'Aucune notification lue'
                  : 'Ta boîte est vide'}
            </h3>

            <p>
              {filter === 'unread'
                ? 'Tu as consulté toutes tes notifications.'
                : 'Les prochaines actualités apparaîtront ici.'}
            </p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map(item => {
              const Icon = icons[item.type] || Bell

              return (
                <article
                  key={item.id}
                  className={`notification-card ${!item.is_read ? 'unread' : ''}`}
                >
                  <div className={`notification-icon ${item.type}`}>
                    <Icon size={21} />
                  </div>

                  <div className="notification-info">
                    <div className="notification-heading">
                      <h3>{item.title}</h3>

                      {!item.is_read && (
                        <span className="notification-new">
                          NOUVEAU
                        </span>
                      )}
                    </div>

                    <p>
                      {item.message || 'Une nouvelle actualité est disponible.'}
                    </p>

                    <time>{formatDate(item.created_at)}</time>

                    {item.type === 'trade' && (
                      <Link
                        to="/card-trades"
                        className="notification-trade-link"
                        onClick={() => markAsRead(item.id)}
                      >
                        <Repeat size={14} />
                        Voir la proposition
                      </Link>
                    )}
                  </div>

                  <div className="notification-actions">
                    {!item.is_read && (
                      <button
                        title="Marquer comme lu"
                        aria-label="Marquer comme lu"
                        onClick={() => markAsRead(item.id)}
                      >
                        <Check size={17} />
                      </button>
                    )}

                    <button
                      title="Supprimer"
                      aria-label="Supprimer la notification"
                      onClick={() => deleteNotification(item.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
