
import { useState } from 'react'
import { supabase } from './supabase'
import {
  Snowflake,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  LogIn,
  UserPlus,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setMessage('')
    setPassword('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (mode === 'signup') {
        const cleanUsername = username.trim()

        if (cleanUsername.length < 3 || cleanUsername.length > 24) {
          throw new Error(
            'Ton pseudo doit contenir entre 3 et 24 caractères.'
          )
        }

        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              username: cleanUsername,
            },
          },
        })

        if (error) throw error

        setMessage(
          'Ton compte a été créé ! Vérifie ton e-mail si une confirmation est demandée.'
        )

        setMode('login')
        setPassword('')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) throw error

        window.location.href = '/'
      }
    } catch (err) {
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <>
      <style>{`
        .mw-auth {
          --auth-blue: #83d6ff;
          --auth-ice: #c9efff;
          --auth-text: #f0f9ff;
          --auth-muted: #9eb6ca;

          position: relative;
          min-height: 85vh;
          padding: 75px 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: hidden;
          color: var(--auth-text);
          background:
            radial-gradient(ellipse at 12% 15%, rgba(52,141,192,.16), transparent 35%),
            radial-gradient(ellipse at 90% 85%, rgba(45,122,178,.15), transparent 35%),
            linear-gradient(145deg,#071525,#0c2943 55%,#071525);
        }

        .mw-auth * {
          box-sizing: border-box;
        }

        .mw-auth::before,
        .mw-auth::after {
          content: "";
          position: absolute;
          width: 400px;
          height: 400px;
          border: 1px solid rgba(173,226,255,.09);
          border-radius: 50%;
          pointer-events: none;
        }

        .mw-auth::before {
          top: -230px;
          left: -150px;
          box-shadow: 0 0 80px rgba(90,185,235,.08);
        }

        .mw-auth::after {
          right: -200px;
          bottom: -240px;
          box-shadow: 0 0 80px rgba(90,185,235,.08);
        }

        /* CARTE PRINCIPALE */

        .mw-auth-card {
          position: relative;
          z-index: 1;
          width: min(460px,100%);
          padding: 38px;
          overflow: hidden;
          border: 1px solid rgba(158,220,255,.21);
          border-radius: 18px;
          background:
            radial-gradient(ellipse at 90% 0%,rgba(91,178,228,.12),transparent 40%),
            linear-gradient(145deg,rgba(17,47,73,.97),rgba(7,24,41,.98));
          box-shadow:
            0 25px 70px rgba(0,0,0,.25),
            0 0 45px rgba(87,180,230,.06);
        }

        .mw-auth-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 12%;
          right: 12%;
          height: 1px;
          background: linear-gradient(90deg,transparent,#9fe2ff,transparent);
          opacity: .7;
        }

        /* LOGO */

        .mw-auth-logo {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 11px;
          margin-bottom: 36px;
          color: #effaff;
          font-size: 19px;
          font-weight: 950;
          letter-spacing: 2px;
        }

        .mw-auth-logo > span:last-child {
          color: #83d6ff;
        }

        .mw-auth-logo-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          color: #bdeaff;
          border: 1px solid rgba(158,220,255,.28);
          border-radius: 11px;
          background: rgba(112,193,237,.1);
          box-shadow: 0 0 22px rgba(105,197,244,.08);
        }

        .mw-auth-logo-icon svg {
          width: 23px;
          height: 23px;
          stroke-width: 1.6;
        }

        /* TITRE */

        .mw-auth-heading {
          text-align: center;
          margin-bottom: 27px;
        }

        .mw-auth-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #83d6ff;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2.2px;
        }

        .mw-auth-kicker svg {
          width: 14px;
          height: 14px;
        }

        .mw-auth-heading h1 {
          color: #f1faff;
          font-size: 34px;
          font-weight: 950;
          letter-spacing: -1.3px;
          margin: 13px 0 9px;
        }

        .mw-auth-heading p {
          color: #9eb6ca;
          font-size: 12px;
          line-height: 1.8;
          margin: 0;
        }

        /* SWITCH */

        .mw-auth-switch {
          display: grid;
          grid-template-columns: repeat(2,1fr);
          gap: 7px;
          padding: 6px;
          margin-bottom: 26px;
          border: 1px solid rgba(158,220,255,.14);
          border-radius: 9px;
          background: rgba(5,22,38,.65);
        }

        .mw-auth-switch button {
          min-height: 41px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #92aec2;
          border: 1px solid transparent;
          border-radius: 6px;
          background: transparent;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .mw-auth-switch button svg {
          width: 15px;
          height: 15px;
        }

        .mw-auth-switch button:hover {
          color: #e8f8ff;
          background: rgba(112,193,237,.07);
        }

        .mw-auth-switch button.active {
          color: #e9f8ff;
          border-color: rgba(135,211,255,.21);
          background: linear-gradient(120deg,rgba(91,178,224,.22),rgba(61,132,180,.12));
          box-shadow: inset 0 0 15px rgba(104,198,246,.05);
        }

        .mw-auth-switch button.active svg {
          color: #83d6ff;
        }

        /* FORMULAIRE */

        .mw-auth-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .mw-auth-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .mw-auth-field label {
          color: #c8dce9;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .5px;
        }

        .mw-auth-input-wrapper {
          min-height: 48px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 13px;
          border: 1px solid rgba(158,220,255,.17);
          border-radius: 8px;
          background: rgba(5,22,38,.72);
          transition: .2s ease;
        }

        .mw-auth-input-wrapper:focus-within {
          border-color: rgba(131,214,255,.72);
          box-shadow: 0 0 0 3px rgba(113,197,243,.09);
          background: rgba(7,28,47,.95);
        }

        .mw-auth-input-wrapper > svg {
          width: 17px;
          height: 17px;
          flex: 0 0 17px;
          color: #80c9ed;
          stroke-width: 1.7;
        }

        .mw-auth-input-wrapper input {
          width: 100%;
          min-width: 0;
          height: 46px;
          padding: 0;
          color: #effaff;
          border: 0;
          outline: 0;
          background: transparent;
          font-size: 12px;
        }

        .mw-auth-input-wrapper input::placeholder {
          color: #6f899e;
        }

        .mw-auth-password-toggle {
          width: 30px;
          height: 30px;
          flex: 0 0 30px;
          display: grid;
          place-items: center;
          color: #87acc3;
          border: 0;
          border-radius: 5px;
          background: transparent;
          cursor: pointer;
        }

        .mw-auth-password-toggle:hover {
          color: #d7f3ff;
          background: rgba(112,193,237,.1);
        }

        .mw-auth-password-toggle svg {
          width: 17px;
          height: 17px;
        }

        /* MESSAGES */

        .mw-auth-message {
          padding: 12px;
          display: flex;
          align-items: flex-start;
          gap: 9px;
          border-radius: 8px;
          font-size: 10px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .mw-auth-message svg {
          width: 16px;
          height: 16px;
          flex: 0 0 16px;
          margin-top: 1px;
        }

        .mw-auth-error {
          color: #ffd8df;
          border: 1px solid rgba(255,129,154,.25);
          background: rgba(105,36,55,.2);
        }

        .mw-auth-success {
          color: #c9f4e3;
          border: 1px solid rgba(110,218,170,.24);
          background: rgba(42,121,91,.16);
        }

        /* BOUTON */

        .mw-auth-submit {
          min-height: 49px;
          width: 100%;
          margin-top: 3px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          color: #071d30;
          border: 1px solid rgba(174,230,255,.4);
          border-radius: 8px;
          background: linear-gradient(120deg,#c0edff,#76cafa);
          box-shadow: 0 7px 22px rgba(92,189,241,.12);
          font-size: 11px;
          font-weight: 950;
          cursor: pointer;
          transition: .25s ease;
        }

        .mw-auth-submit:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 10px 28px rgba(92,189,241,.25);
        }

        .mw-auth-submit:disabled {
          opacity: .6;
          cursor: wait;
        }

        .mw-auth-submit svg {
          width: 17px;
          height: 17px;
        }

        /* FOOTER */

        .mw-auth-divider {
          height: 1px;
          margin: 27px 0 19px;
          background: linear-gradient(90deg,transparent,rgba(158,220,255,.2),transparent);
        }

        .mw-auth-footer {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          gap: 8px;
          color: #819db1;
          font-size: 10px;
          line-height: 1.8;
          text-align: center;
        }

        .mw-auth-footer svg {
          width: 15px;
          height: 15px;
          flex: 0 0 15px;
          color: #83cbed;
        }

        .mw-auth-decoration {
          position: absolute;
          color: rgba(169,226,255,.42);
          pointer-events: none;
        }

        .mw-auth-decoration.one {
          top: 13%;
          left: 13%;
          animation: authTwinkle 3s ease-in-out infinite;
        }

        .mw-auth-decoration.two {
          right: 12%;
          bottom: 14%;
          animation: authTwinkle 3s ease-in-out infinite 1.3s;
        }

        @keyframes authTwinkle {
          0%,100% {
            opacity: .35;
            transform: scale(.85);
          }
          50% {
            opacity: 1;
            transform: scale(1.15);
          }
        }

        @media (max-width: 520px) {
          .mw-auth {
            min-height: 80vh;
            padding: 45px 14px;
          }

          .mw-auth-card {
            padding: 27px 20px;
          }

          .mw-auth-heading h1 {
            font-size: 29px;
          }

          .mw-auth-logo {
            margin-bottom: 28px;
          }

          .mw-auth-decoration.one {
            left: 5%;
          }

          .mw-auth-decoration.two {
            right: 5%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mw-auth *,
          .mw-auth *::before,
          .mw-auth *::after {
            animation: none !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <main className="mw-auth">

        <Sparkles
          className="mw-auth-decoration one"
          size={27}
        />

        <Snowflake
          className="mw-auth-decoration two"
          size={31}
        />

        <section className="mw-auth-card">

          {/* LOGO */}
          <div className="mw-auth-logo">
            <span className="mw-auth-logo-icon">
              <Snowflake />
            </span>

            MIMI <span>WORLD</span>
          </div>

          {/* TITRE */}
          <div className="mw-auth-heading">
            <span className="mw-auth-kicker">
              <Sparkles />
              MIMI WORLD COMMUNITY
            </span>

            <h1>
              {isLogin ? 'Bon retour !' : 'Rejoins-nous.'}
            </h1>

            <p>
              {isLogin
                ? 'Connecte-toi pour retrouver ton univers.'
                : 'Crée ton compte et entre dans Mimi World.'}
            </p>
          </div>

          {/* CHOIX DU MODE */}
          <div className="mw-auth-switch">
            <button
              type="button"
              className={isLogin ? 'active' : ''}
              onClick={() => changeMode('login')}
            >
              <LogIn />
              Connexion
            </button>

            <button
              type="button"
              className={!isLogin ? 'active' : ''}
              onClick={() => changeMode('signup')}
            >
              <UserPlus />
              Inscription
            </button>
          </div>

          {/* FORMULAIRE */}
          <form
            className="mw-auth-form"
            onSubmit={handleSubmit}
          >

            {mode === 'signup' && (
              <div className="mw-auth-field">
                <label htmlFor="auth-username">
                  Ton pseudo
                </label>

                <div className="mw-auth-input-wrapper">
                  <UserRound />

                  <input
                    id="auth-username"
                    type="text"
                    placeholder="Ex : Mimi"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    minLength={3}
                    maxLength={24}
                    autoComplete="nickname"
                    required
                  />
                </div>
              </div>
            )}

            <div className="mw-auth-field">
              <label htmlFor="auth-email">
                Adresse e-mail
              </label>

              <div className="mw-auth-input-wrapper">
                <Mail />

                <input
                  id="auth-email"
                  type="email"
                  placeholder="exemple@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="mw-auth-field">
              <label htmlFor="auth-password">
                Mot de passe
              </label>

              <div className="mw-auth-input-wrapper">
                <LockKeyhole />

                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Ton mot de passe"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  autoComplete={
                    isLogin ? 'current-password' : 'new-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="mw-auth-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={
                    showPassword
                      ? 'Masquer le mot de passe'
                      : 'Afficher le mot de passe'
                  }
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mw-auth-message mw-auth-error" role="alert">
                <AlertCircle />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="mw-auth-message mw-auth-success" role="status">
                <CheckCircle2 />
                <span>{message}</span>
              </div>
            )}

            <button
              className="mw-auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                'Chargement...'
              ) : (
                <>
                  {isLogin ? 'Se connecter' : 'Créer mon compte'}
                  <ArrowUpRight />
                </>
              )}
            </button>

          </form>

          <div className="mw-auth-divider" />

          <div className="mw-auth-footer">
            <ShieldCheck />

            <span>
              En rejoignant Mimi World, tu acceptes de respecter
              les règles de la communauté.
            </span>
          </div>

        </section>
      </main>
    </>
  )
}
