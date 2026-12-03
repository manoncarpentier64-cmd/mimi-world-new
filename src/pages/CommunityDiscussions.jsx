
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, MessageCircle, Send, RefreshCw,
  Users, Trash2, MessagesSquare, Sparkles
} from 'lucide-react'

const discordUrl = 'https://discord.gg/xgNwcyFWp'

export default function CommunityDiscussions() {
  const [posts, setPosts] = useState([])
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('Membre')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    initialize()
  }, [])

  async function initialize() {
    const { data: authData } = await supabase.auth.getUser()
    const currentUser = authData?.user || null
    setUser(currentUser)

    if (currentUser) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', currentUser.id)
        .maybeSingle()

      if (profile?.username) setUsername(profile.username)
    }

    await loadPosts()
  }

  async function loadPosts() {
    setLoading(true)

    const { data, error: loadError } = await supabase
      .from('community_messages')
      .select('id, user_id, message, created_at')
      .order('created_at', { ascending: false })
      .limit(100)

    if (loadError) {
      setError('Impossible de charger les messages. Vérifie que la table SQL a bien été créée.')
      setPosts([])
      setLoading(false)
      return
    }

    const messages = data || []
    const userIds = [...new Set(messages.map(item => item.user_id).filter(Boolean))]

    let profiles = []

    if (userIds.length) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', userIds)

      profiles = profileData || []
    }

    setPosts(messages.map(item => ({
      ...item,
      username: profiles.find(profile => profile.id === item.user_id)?.username || 'Membre'
    })))

    setLoading(false)
  }

  async function sendMessage(event) {
    event.preventDefault()
    setError('')

    if (!user) {
      setError('Connecte-toi pour publier un message.')
      return
    }

    const cleanMessage = message.trim()
    if (!cleanMessage) return

    if (cleanMessage.length > 500) {
      setError('Ton message ne peut pas dépasser 500 caractères.')
      return
    }

    setSending(true)

    const { error: insertError } = await supabase
      .from('community_messages')
      .insert({
        user_id: user.id,
        message: cleanMessage
      })

    if (insertError) {
      setError("Ton message n'a pas pu être publié.")
    } else {
      setMessage('')
      await loadPosts()
    }

    setSending(false)
  }

  async function deleteMessage(id) {
    if (!user) return

    const { error: deleteError } = await supabase
      .from('community_messages')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (!deleteError) await loadPosts()
  }

  function formatDate(date) {
    return new Date(date).toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <main className="mw-subpage">
      <style>{`
        .mw-subpage {
          --sub-bg: #08060D;
          --sub-deep: #100B18;
          --sub-panel: #171020;
          --sub-panel-light: #21152E;
          --sub-purple: #A855F7;
          --sub-pink: #E879F9;
          --sub-text: #F7F0FF;
          --sub-muted: #B9A9C9;
          --sub-border: rgba(168,85,247,.22);

          min-height: 100vh;
          padding: 125px 7% 90px;
          color: var(--sub-text);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 42%),
            radial-gradient(ellipse at 100% 80%, rgba(232,121,249,.07), transparent 35%),
            #08060D;
        }

        .mw-subpage * {
          box-sizing: border-box;
        }

        .sub-container {
          max-width: 1000px;
          margin: auto;
        }

        .sub-back {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--sub-pink);
          text-decoration: none;
          margin-bottom: 30px;
          transition: .2s;
        }

        .sub-back:hover {
          color: var(--sub-text);
          transform: translateX(-4px);
        }

        .sub-hero {
          position: relative;
          overflow: hidden;
          padding: 48px;
          border-radius: 26px;
          border: 1px solid var(--sub-border);
          background:
            radial-gradient(circle at 90% 10%, rgba(232,121,249,.12), transparent 35%),
            linear-gradient(125deg, #21152E, #171020 65%, #100B18);
          box-shadow: 0 20px 55px rgba(0,0,0,.25);
        }

        .sub-hero::after {
          content: '✦';
          position: absolute;
          right: 45px;
          top: 28px;
          font-size: 85px;
          color: rgba(232,121,249,.12);
          pointer-events: none;
        }

        .sub-kicker {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--sub-pink);
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 900;
        }

        .sub-hero h1 {
          font-size: clamp(34px, 6vw, 58px);
          margin: 18px 0;
          letter-spacing: -1.5px;
          color: var(--sub-text);
        }

        .sub-hero h1 span {
          color: var(--sub-pink);
        }

        .sub-hero p {
          color: var(--sub-muted);
          line-height: 1.8;
          max-width: 650px;
        }

        .sub-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 18px;
          padding: 13px 20px;
          background: linear-gradient(135deg, var(--sub-purple), #7E36C9);
          color: white;
          border: 1px solid rgba(232,121,249,.35);
          border-radius: 11px;
          text-decoration: none;
          font-weight: 800;
          transition: .2s;
          box-shadow: 0 6px 20px rgba(168,85,247,.15);
        }

        .sub-button:hover {
          transform: translateY(-3px);
          background: linear-gradient(135deg, #C084FC, var(--sub-pink));
          color: #100B18;
          box-shadow: 0 10px 25px rgba(168,85,247,.25);
        }

        .sub-panel {
          margin-top: 28px;
          padding: 28px;
          border: 1px solid var(--sub-border);
          background: linear-gradient(145deg, #21152E, #171020);
          border-radius: 19px;
          box-shadow: 0 12px 35px rgba(0,0,0,.2);
        }

        .sub-panel h2,
        .sub-posts h2 {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 20px;
          color: var(--sub-text);
        }

        .sub-panel h2 svg,
        .sub-posts h2 svg {
          color: var(--sub-purple);
        }

        .sub-form {
          display: grid;
          gap: 12px;
        }

        .sub-form textarea {
          width: 100%;
          min-height: 115px;
          resize: vertical;
          padding: 16px;
          color: var(--sub-text);
          background: #100B18;
          border: 1px solid var(--sub-border);
          border-radius: 12px;
          font: inherit;
          outline: none;
          transition: .2s;
        }

        .sub-form textarea::placeholder {
          color: #9483A6;
        }

        .sub-form textarea:focus {
          border-color: var(--sub-purple);
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
        }

        .sub-form button {
          justify-self: start;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 20px;
          border: 1px solid rgba(232,121,249,.35);
          border-radius: 10px;
          background: linear-gradient(135deg, var(--sub-purple), #7E36C9);
          color: white;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .sub-form button:hover:not(:disabled) {
          transform: translateY(-2px);
          background: linear-gradient(135deg, #C084FC, var(--sub-pink));
          color: #100B18;
        }

        .sub-form button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .sub-hint {
          color: var(--sub-muted);
          font-size: 12px;
        }

        .sub-error {
          color: #F0A0B5;
          font-size: 13px;
        }

        .sub-posts {
          margin-top: 38px;
        }

        .sub-post {
          padding: 22px;
          margin-top: 14px;
          background: linear-gradient(145deg, #21152E, #171020);
          border: 1px solid var(--sub-border);
          border-radius: 16px;
          transition: .2s;
        }

        .sub-post:hover {
          border-color: rgba(168,85,247,.5);
          transform: translateY(-2px);
        }

        .sub-post-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .sub-post-name {
          font-weight: 900;
          color: var(--sub-pink);
        }

        .sub-post-date {
          font-size: 12px;
          color: var(--sub-muted);
        }

        .sub-post p {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          line-height: 1.7;
          color: var(--sub-text);
          margin: 15px 0 0;
        }

        .sub-delete {
          display: flex;
          align-items: center;
          gap: 6px;
          border: 0;
          background: transparent;
          color: #E99AAA;
          cursor: pointer;
          transition: .2s;
        }

        .sub-delete:hover {
          color: #FFB6D2;
        }

        .sub-empty {
          padding: 32px;
          margin-top: 18px;
          border: 1px dashed rgba(168,85,247,.35);
          border-radius: 17px;
          text-align: center;
          color: var(--sub-muted);
          background: rgba(23,16,32,.65);
        }

        .sub-empty svg {
          color: var(--sub-pink);
        }

        .sub-empty h3 {
          color: var(--sub-text);
        }

        @media(max-width:700px) {
          .mw-subpage {
            padding: 105px 5% 60px;
          }

          .sub-hero {
            padding: 32px 23px;
          }

          .sub-hero::after {
            right: 15px;
            font-size: 55px;
          }

          .sub-post-top {
            align-items: flex-start;
            flex-direction: column;
          }

          .sub-panel {
            padding: 22px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .mw-subpage *,
          .mw-subpage *::before,
          .mw-subpage *::after {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="sub-container">

        <Link className="sub-back" to="/community">
          <ArrowLeft size={18} />
          Retour à la communauté
        </Link>

        <section className="sub-hero">
          <div className="sub-kicker">
            <MessagesSquare size={15} />
            MIMI WORLD · LE COIN PAPOTE
            <Sparkles size={15} />
          </div>

          <h1>
            Les <span>discussions</span>
          </h1>

          <p>
            Un espace pour partager tes moments gaming, parler de tes jeux
            préférés, poser des questions et faire connaissance avec les membres.
            Bienvenue dans le coin papote de Mimi World !
          </p>

          <a
            className="sub-button"
            href={discordUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Users size={18} />
            Rejoindre le Discord
          </a>
        </section>

        <section className="sub-panel">
          <h2>
            <MessagesSquare size={22} />
            Publier un message
          </h2>

          {user ? (
            <form className="sub-form" onSubmit={sendMessage}>
              <textarea
                value={message}
                onChange={event => setMessage(event.target.value)}
                maxLength={500}
                placeholder={`Quoi de neuf ${username} ?`}
              />

              <div className="sub-hint">
                {message.length}/500 caractères · Reste respectueux envers les autres membres.
              </div>

              {error && <div className="sub-error">{error}</div>}

              <button type="submit" disabled={sending || !message.trim()}>
                <Send size={17} />
                {sending ? 'Publication...' : 'Publier'}
              </button>
            </form>
          ) : (
            <>
              <p style={{ color: '#B9A9C9', lineHeight: 1.7 }}>
                Connecte-toi pour écrire un message et participer aux discussions.
              </p>

              <Link className="sub-button" to="/login">
                Se connecter
              </Link>
            </>
          )}
        </section>

        <section className="sub-posts">
          <h2>
            <MessageCircle size={23} />
            Les derniers messages
          </h2>

          {loading ? (
            <div className="sub-empty">
              <RefreshCw size={20} />
              <p>Chargement des messages...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="sub-empty">
              <MessageCircle size={30} />
              <h3>La discussion commence ici</h3>
              <p>Sois le premier à publier un message dans Mimi World !</p>
            </div>
          ) : (
            posts.map(post => (
              <article className="sub-post" key={post.id}>
                <div className="sub-post-top">
                  <div>
                    <span className="sub-post-name">{post.username}</span>
                    <span className="sub-post-date">
                      {' '}· {formatDate(post.created_at)}
                    </span>
                  </div>

                  {user?.id === post.user_id && (
                    <button
                      className="sub-delete"
                      onClick={() => deleteMessage(post.id)}
                    >
                      <Trash2 size={15} />
                      Supprimer
                    </button>
                  )}
                </div>

                <p>{post.message}</p>
              </article>
            ))
          )}

          {error && !user && <p className="sub-error">{error}</p>}
        </section>

      </div>
    </main>
  )
}
