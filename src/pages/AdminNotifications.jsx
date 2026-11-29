
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import {
  Bell, Send, Users, UserRound, Gift,
  CalendarDays, Trophy, Info, RefreshCw,
  ShieldCheck, CheckCircle2, AlertCircle
} from 'lucide-react'
import './AdminNotifications.css'

const notificationTypes = [
  { value: 'info', label: 'Information', icon: Info },
  { value: 'event', label: 'Événement', icon: CalendarDays },
  { value: 'gift', label: 'Récompense', icon: Gift },
  { value: 'trophy', label: 'Classement', icon: Trophy }
]

export default function AdminNotifications() {
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [members, setMembers] = useState([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState('info')
  const [recipient, setRecipient] = useState('all')
  const [status, setStatus] = useState(null)
  const [sentHistory, setSentHistory] = useState([])

  useEffect(() => {
    checkAdmin()
  }, [])

  async function checkAdmin() {
    setLoading(true)
    setStatus(null)

    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData?.user) {
      setIsAdmin(false)
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .maybeSingle()

    if (profileError || profile?.role !== 'admin') {
      setIsAdmin(false)
      setLoading(false)
      return
    }

    setIsAdmin(true)

    const { data: profiles, error: membersError } = await supabase
      .from('profiles')
      .select('id, username')
      .order('username', { ascending: true })

    if (!membersError) {
      setMembers(profiles || [])
    } else {
      setStatus({
        type: 'error',
        text: 'Impossible de charger la liste des membres : ' + membersError.message
      })
    }

    setLoading(false)
  }

  async function sendNotification(event) {
    event.preventDefault()
    setStatus(null)

    if (!title.trim()) {
      setStatus({ type: 'error', text: 'Ajoute un titre à ta notification.' })
      return
    }

    if (recipient !== 'all' && !recipient) {
      setStatus({ type: 'error', text: 'Choisis un membre.' })
      return
    }

    setSending(true)

    const { data, error } = await supabase.rpc(
      'send_world_notification',
      {
        p_title: title.trim(),
        p_message: message.trim(),
        p_type: type,
        p_user_id: recipient === 'all' ? null : recipient
      }
    )

    if (error) {
      setStatus({
        type: 'error',
        text: 'Envoi impossible : ' + error.message
      })
      setSending(false)
      return
    }

    const count = Number(data) || 0
    const recipientName = recipient === 'all'
      ? 'Tous les membres'
      : members.find(member => member.id === recipient)?.username || 'Un membre'

    setSentHistory(prev => [
      {
        id: `${Date.now()}`,
        title: title.trim(),
        message: message.trim(),
        type,
        recipientName,
        count,
        date: new Date().toLocaleString('fr-FR')
      },
      ...prev
    ])

    setStatus({
      type: 'success',
      text: `Notification envoyée à ${count} membre${count > 1 ? 's' : ''} !`
    })

    setTitle('')
    setMessage('')
    setType('info')
    setRecipient('all')
    setSending(false)
  }

  if (loading) {
    return (
      <main className="admin-notifications-page">
        <div className="admin-notifications-state">
          <RefreshCw className="admin-notifications-spin" size={30} />
          <p>Vérification des autorisations...</p>
        </div>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="admin-notifications-page">
        <div className="admin-notifications-state">
          <ShieldCheck size={42} />
          <h1>Accès réservé</h1>
          <p>Tu dois être connecté avec un compte administrateur pour accéder à cette page.</p>
          <a href="/login">Se connecter</a>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-notifications-page">
      <section className="admin-notifications-hero">
        <div className="admin-notifications-hero-icon">
          <Bell size={46} />
        </div>

        <div>
          <span className="admin-notifications-eyebrow">
            <ShieldCheck size={14} /> ESPACE ADMINISTRATION
          </span>
          <h1>Centre <span>de diffusion</span></h1>
          <p>Envoie des annonces et des informations à la communauté Mimi World.</p>
        </div>
      </section>

      <div className="admin-notifications-layout">
        <section className="admin-notifications-panel">
          <div className="admin-notifications-panel-title">
            <div className="admin-notifications-title-icon">
              <Send size={19} />
            </div>
            <div>
              <h2>Nouvelle notification</h2>
              <p>Rédige ton message avant de l'envoyer.</p>
            </div>
          </div>

          <form onSubmit={sendNotification}>
            <label htmlFor="notification-title">Titre</label>
            <input
              id="notification-title"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="Ex : Nouvelle soirée communautaire !"
              maxLength={100}
              required
            />

            <label htmlFor="notification-message">Message</label>
            <textarea
              id="notification-message"
              value={message}
              onChange={event => setMessage(event.target.value)}
              placeholder="Écris ton annonce ici..."
              rows={5}
              maxLength={1000}
            />

            <div className="admin-notifications-char-count">
              {message.length}/1000 caractères
            </div>

            <label>Type de notification</label>
            <div className="admin-notifications-types">
              {notificationTypes.map(item => {
                const Icon = item.icon

                return (
                  <button
                    key={item.value}
                    type="button"
                    className={type === item.value ? 'chosen' : ''}
                    onClick={() => setType(item.value)}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                )
              })}
            </div>

            <label htmlFor="notification-recipient">Destinataire</label>
            <div className="admin-notifications-recipient">
              <Users size={18} />
              <select
                id="notification-recipient"
                value={recipient}
                onChange={event => setRecipient(event.target.value)}
              >
                <option value="all">Tous les membres</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>
                    {member.username || 'Membre sans pseudo'}
                  </option>
                ))}
              </select>
            </div>

            {status && (
              <div className={`admin-notifications-status ${status.type}`}>
                {status.type === 'success'
                  ? <CheckCircle2 size={18} />
                  : <AlertCircle size={18} />}
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="admin-notifications-submit"
              disabled={sending}
            >
              {sending
                ? <RefreshCw className="admin-notifications-spin" size={17} />
                : <Send size={17} />}
              {sending ? 'Envoi en cours...' : 'Envoyer la notification'}
            </button>
          </form>
        </section>

        <aside className="admin-notifications-side">
          <div className="admin-notifications-info-card">
            <ShieldCheck size={25} />
            <h3>Envoi sécurisé</h3>
            <p>
              Seuls les comptes ayant le rôle administrateur peuvent envoyer
              des notifications avec cette fonctionnalité.
            </p>
          </div>

          <div className="admin-notifications-info-card">
            <UserRound size={25} />
            <h3>Communauté</h3>
            <strong>{members.length}</strong>
            <p>Profils chargés depuis Mimi World.</p>
          </div>

          <div className="admin-notifications-info-card">
            <Bell size={25} />
            <h3>Conseil</h3>
            <p>
              Utilise un titre court et un message clair pour que les membres
              comprennent rapidement ton annonce.
            </p>
          </div>
        </aside>
      </div>

      <section className="admin-notifications-history">
        <div className="admin-notifications-panel-title">
          <div className="admin-notifications-title-icon">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <h2>Envois de cette session</h2>
            <p>Historique local des notifications envoyées depuis cette page.</p>
          </div>
        </div>

        {sentHistory.length === 0 ? (
          <div className="admin-notifications-empty">
            <Bell size={30} />
            <p>Aucun envoi effectué pendant cette session.</p>
          </div>
        ) : (
          <div className="admin-notifications-history-list">
            {sentHistory.map(item => (
              <article key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.message || 'Aucun message complémentaire.'}</p>
                  <span>{item.recipientName} · {item.date}</span>
                </div>
                <span className="admin-notifications-count">
                  {item.count} envoyé(s)
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
