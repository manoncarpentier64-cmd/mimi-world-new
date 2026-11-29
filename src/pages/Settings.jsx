
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Settings as SettingsIcon,
  UserRound,
  Mail,
  Save,
  ShieldCheck,
  ArrowLeft,
  Snowflake,
  Sparkles
} from 'lucide-react'

export default function Settings() {
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [role, setRole] = useState('member')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadProfile() {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        setLoading(false)
        return
      }

      setUser(data.user)

      const { data: profile } = await supabase
        .from('profiles')
        .select('username, role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profile) {
        setUsername(profile.username || '')
        setRole(profile.role || 'member')
      }

      setLoading(false)
    }

    loadProfile()
  }, [])

  async function saveProfile(e) {
    e.preventDefault()
    setMessage('')

    const cleanUsername = username.trim()

    if (cleanUsername.length < 3 || cleanUsername.length > 20) {
      setMessage('Le pseudo doit contenir entre 3 et 20 caractères.')
      return
    }

    setSaving(true)

    const { error } = await supabase
      .from('profiles')
      .update({ username: cleanUsername })
      .eq('id', user.id)

    if (error) {
      setMessage('Erreur : ' + error.message)
    } else {
      setUsername(cleanUsername)
      setMessage('Ton profil a bien été mis à jour !')
    }

    setSaving(false)
  }

  if (loading) {
    return (
      <main className="settings-page">
        <style>{settingsStyles}</style>
        <div className="settings-loading">
          <Snowflake className="settings-spin" size={25} />
          Chargement de tes paramètres...
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="settings-page">
        <style>{settingsStyles}</style>
        <div className="settings-card settings-login">
          <div className="settings-icon-box">
            <SettingsIcon size={35} />
          </div>
          <span className="settings-eyebrow">MIMI WORLD</span>
          <h1>Connexion nécessaire</h1>
          <p>Connecte-toi pour accéder aux paramètres de ton compte.</p>
          <Link to="/login">Se connecter</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="settings-page">
      <style>{settingsStyles}</style>

      <div className="settings-snow">
        <Snowflake size={18} />
        <Sparkles size={16} />
        <Snowflake size={13} />
      </div>

      <Link to="/profile" className="settings-back">
        <ArrowLeft size={17} />
        Retour au profil
      </Link>

      <header className="settings-hero">
        <div className="settings-banner">
          <div className="settings-banner-content">
            <Snowflake size={25} />
            <span>WINTER SETTINGS</span>
            <Sparkles size={20} />
          </div>
          <div className="settings-banner-decoration">❄</div>
        </div>

        <div className="settings-hero-content">
          <span className="settings-eyebrow">
            <SettingsIcon size={16} />
            PERSONAL SETTINGS
          </span>
          <h1>Mes paramètres</h1>
          <p>Personnalise les informations de ton compte Mimi World.</p>
        </div>
      </header>

      <section className="settings-card">
        <div className="settings-card-title">
          <div className="settings-icon-box">
            <UserRound size={23} />
          </div>
          <div>
            <h2>Informations personnelles</h2>
            <p>Modifie les informations visibles sur ton profil.</p>
          </div>
        </div>

        <form onSubmit={saveProfile}>
          <label>
            Pseudo
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Ton pseudo"
              minLength={3}
              maxLength={20}
              required
            />
            <span className="settings-hint">
              Entre 3 et 20 caractères.
            </span>
          </label>

          <label>
            Adresse e-mail
            <div className="settings-readonly">
              <Mail size={17} />
              {user.email}
              <span className="settings-locked">Vérifié</span>
            </div>
          </label>

          <label>
            Rôle sur Mimi World
            <div className="settings-readonly">
              <ShieldCheck size={17} />
              {role === 'admin' ? 'Administrateur' :
               role === 'moderator' ? 'Modérateur' : 'Membre'}
            </div>
          </label>

          {message && (
            <p className={`settings-message ${message.startsWith('Erreur') ? 'error' : 'success'}`}>
              {message}
            </p>
          )}

          <button type="submit" disabled={saving}>
            <Save size={17} />
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </form>
      </section>

      <section className="settings-card settings-info">
        <div className="settings-info-icon">
          <ShieldCheck size={25} />
        </div>
        <div>
          <span className="settings-eyebrow">ESPACE SÉCURISÉ</span>
          <h2>Ton compte Mimi World</h2>
          <p>
            Tes informations sont associées à ton compte.
            Pour toute demande concernant ton accès, contacte l'équipe Mimi World.
          </p>
        </div>
      </section>

      <div className="settings-footer">
        <Snowflake size={14} />
        <span>MIMI WORLD · CHRISTMAS EDITION</span>
        <Snowflake size={14} />
      </div>
    </main>
  )
}

const settingsStyles = `
  .settings-page {
    --s-night: #091426;
    --s-blue: #101B32;
    --s-panel: #172641;
    --s-red: #A52D3A;
    --s-red-dark: #76212D;
    --s-gold: #D6AD59;
    --s-ivory: #F4EFE4;
    --s-muted: #C0B9AE;

    position: relative;
    min-height: 100vh;
    max-width: 950px;
    margin: auto;
    padding: 45px 6% 100px;
    color: var(--s-ivory);
  }

  .settings-page * {
    box-sizing: border-box;
  }

  .settings-snow {
    display: flex;
    justify-content: flex-end;
    gap: 14px;
    margin-bottom: 15px;
    color: var(--s-gold);
    opacity: .7;
  }

  .settings-back {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: var(--s-gold);
    text-decoration: none;
    margin-bottom: 25px;
    font-size: 13px;
    transition: .2s;
  }

  .settings-back:hover {
    color: var(--s-ivory);
    transform: translateX(-3px);
  }

  .settings-hero {
    overflow: hidden;
    margin-bottom: 30px;
    border: 1px solid rgba(214,173,89,.2);
    border-radius: 20px;
    background: var(--s-panel);
  }

  .settings-banner {
    position: relative;
    height: 125px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background:
      radial-gradient(circle at 20% 30%,rgba(214,173,89,.17),transparent 30%),
      radial-gradient(circle at 80% 80%,rgba(165,45,58,.28),transparent 35%),
      linear-gradient(120deg,#1A2942,#101B32,#091426);
  }

  .settings-banner-content {
    display: flex;
    align-items: center;
    gap: 13px;
    color: var(--s-gold);
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 3px;
  }

  .settings-banner-decoration {
    position: absolute;
    right: 8%;
    bottom: -30px;
    color: rgba(214,173,89,.12);
    font-size: 130px;
    pointer-events: none;
  }

  .settings-hero-content {
    padding: 27px 30px 30px;
  }

  .settings-eyebrow {
    display: flex;
    align-items: center;
    gap: 9px;
    color: var(--s-gold);
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 2px;
  }

  .settings-hero h1 {
    margin: 13px 0 8px;
    font-size: clamp(35px,6vw,48px);
    font-weight: 900;
  }

  .settings-hero p,
  .settings-card p {
    color: var(--s-muted);
    line-height: 1.7;
  }

  .settings-hero p {
    margin: 0;
    font-size: 14px;
  }

  .settings-card {
    padding: 28px;
    margin-bottom: 20px;
    border: 1px solid rgba(214,173,89,.18);
    border-radius: 19px;
    background: rgba(23,38,65,.88);
    box-shadow: 0 12px 30px rgba(0,0,0,.12);
  }

  .settings-card-title {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 28px;
  }

  .settings-icon-box {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border: 1px solid rgba(214,173,89,.25);
    border-radius: 13px;
    color: var(--s-gold);
    background: rgba(214,173,89,.08);
  }

  .settings-card-title h2,
  .settings-info h2 {
    margin: 0 0 5px;
    color: var(--s-ivory);
    font-size: 19px;
  }

  .settings-card-title p {
    margin: 0;
    font-size: 13px;
  }

  .settings-card form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .settings-card label {
    display: flex;
    flex-direction: column;
    gap: 9px;
    color: var(--s-ivory);
    font-size: 13px;
    font-weight: 700;
  }

  .settings-card input,
  .settings-readonly {
    width: 100%;
    padding: 14px;
    border: 1px solid rgba(214,173,89,.2);
    border-radius: 11px;
    color: var(--s-ivory);
    background: #101B32;
    font: inherit;
    transition: .2s;
  }

  .settings-card input::placeholder {
    color: #8d8a85;
  }

  .settings-card input:focus {
    outline: none;
    border-color: var(--s-gold);
    box-shadow: 0 0 0 3px rgba(214,173,89,.09);
  }

  .settings-hint {
    color: var(--s-muted);
    font-size: 11px;
    font-weight: 400;
  }

  .settings-readonly {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--s-muted);
    overflow-wrap: anywhere;
    font-weight: 400;
  }

  .settings-readonly svg {
    flex-shrink: 0;
    color: var(--s-gold);
  }

  .settings-locked {
    margin-left: auto;
    padding: 5px 9px;
    border-radius: 20px;
    color: var(--s-gold);
    background: rgba(214,173,89,.1);
    font-size: 10px;
    white-space: nowrap;
  }

  .settings-card form button,
  .settings-login a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    align-self: flex-start;
    padding: 14px 19px;
    border: 1px solid rgba(214,173,89,.3);
    border-radius: 11px;
    color: var(--s-ivory);
    background: linear-gradient(120deg,var(--s-red),var(--s-red-dark));
    font-weight: 800;
    cursor: pointer;
    text-decoration: none;
    transition: .2s;
  }

  .settings-card form button:hover,
  .settings-login a:hover {
    transform: translateY(-2px);
    box-shadow: 0 7px 20px rgba(165,45,58,.25);
  }

  .settings-card form button:disabled {
    opacity: .6;
    cursor: wait;
    transform: none;
  }

  .settings-message {
    margin: 0;
    padding: 12px 14px;
    border-radius: 10px;
    font-size: 13px;
  }

  .settings-message.success {
    color: var(--s-gold) !important;
    background: rgba(214,173,89,.09);
    border: 1px solid rgba(214,173,89,.2);
  }

  .settings-message.error {
    color: #ffb6b6 !important;
    background: rgba(165,45,58,.12);
    border: 1px solid rgba(165,45,58,.3);
  }

  .settings-info {
    display: flex;
    align-items: flex-start;
    gap: 17px;
  }

  .settings-info-icon {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 13px;
    color: var(--s-gold);
    background: rgba(214,173,89,.08);
  }

  .settings-info h2 {
    margin-top: 9px;
  }

  .settings-info p {
    margin-bottom: 0;
    font-size: 13px;
  }

  .settings-loading {
    min-height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--s-gold);
  }

  .settings-spin {
    animation: settings-rotate 1s linear infinite;
  }

  .settings-login {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 13px;
    max-width: 500px;
    margin: 70px auto;
  }

  .settings-login h1 {
    margin: 0;
  }

  .settings-login p {
    margin: 0 0 10px;
  }

  .settings-login a {
    align-self: center;
  }

  .settings-footer {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-top: 35px;
    color: var(--s-gold);
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 2px;
    opacity: .65;
  }

  @keyframes settings-rotate {
    to { transform: rotate(360deg); }
  }

  @media(max-width:600px) {
    .settings-page {
      padding: 30px 5% 70px;
    }

    .settings-card {
      padding: 20px;
    }

    .settings-hero-content {
      padding: 23px 20px;
    }

    .settings-card form button {
      width: 100%;
    }

    .settings-banner {
      height: 100px;
    }

    .settings-info {
      gap: 12px;
    }
  }
`
