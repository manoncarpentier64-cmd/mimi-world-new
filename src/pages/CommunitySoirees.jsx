
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, CalendarDays, Clapperboard, Clock,
  Headphones, MessageCircle, RefreshCw, Sparkles
} from 'lucide-react'

const discordUrl = 'https://discord.gg/xgNwcyFWp'

export default function CommunitySoirees() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEvents()
  }, [])

  async function loadEvents() {
    setLoading(true)

    const { data } = await supabase
      .from('community_events')
      .select('*')
      .eq('is_published', true)
      .order('event_date', { ascending: true })

    setEvents((data || []).filter(event =>
      /soir|cinéma|cinema|film|watch|communaut/i.test(
        `${event.category || ''} ${event.title || ''} ${event.description || ''}`
      )
    ))

    setLoading(false)
  }

  function formatDate(date) {
    return new Date(date).toLocaleString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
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
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 43%),
            radial-gradient(ellipse at bottom right, rgba(232,121,249,.07), transparent 35%),
            #08060D;
        }

        .mw-subpage * {
          box-sizing: border-box;
        }

        .sub-container {
          max-width: 1100px;
          margin: auto;
        }

        .sub-back {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--sub-pink);
          text-decoration: none;
          margin-bottom: 30px;
          transition: .25s;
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
            radial-gradient(circle at 90% 10%, rgba(232,121,249,.13), transparent 35%),
            linear-gradient(125deg, #21152E, #100B18 75%);
          box-shadow: 0 15px 45px rgba(0,0,0,.25);
        }

        .sub-hero::after {
          content: '✦';
          position: absolute;
          right: 35px;
          top: 20px;
          font-size: 100px;
          color: rgba(232,121,249,.08);
          pointer-events: none;
        }

        .sub-kicker {
          color: var(--sub-pink);
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .sub-hero h1 {
          font-size: clamp(34px, 6vw, 58px);
          margin: 18px 0;
          color: var(--sub-text);
        }

        .sub-hero h1 span {
          color: var(--sub-pink) !important;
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
          margin-top: 22px;
          padding: 13px 19px;
          background: linear-gradient(110deg, #A855F7, #7E36C9);
          color: white;
          border: 1px solid rgba(232,121,249,.35);
          border-radius: 11px;
          text-decoration: none;
          font-weight: 800;
          transition: .25s;
        }

        .sub-button:hover {
          background: linear-gradient(110deg, #C084FC, #E879F9);
          color: #100B18;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(168,85,247,.2);
        }

        .sub-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 30px;
        }

        .sub-card {
          position: relative;
          overflow: hidden;
          padding: 27px;
          border: 1px solid var(--sub-border);
          background:
            radial-gradient(circle at 100% 0%, rgba(232,121,249,.08), transparent 40%),
            linear-gradient(145deg, #21152E, #171020);
          border-radius: 19px;
          transition: .3s;
        }

        .sub-card:hover {
          transform: translateY(-5px);
          border-color: rgba(168,85,247,.55);
          box-shadow: 0 14px 35px rgba(0,0,0,.25);
        }

        .sub-card svg {
          color: var(--sub-pink);
          width: 28px;
          height: 28px;
        }

        .sub-card h3 {
          margin: 15px 0 8px;
          color: var(--sub-text);
        }

        .sub-card p {
          color: var(--sub-muted);
          line-height: 1.7;
          font-size: 14px;
          margin: 0;
        }

        .sub-events {
          margin-top: 55px;
        }

        .sub-events h2 {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 30px;
          color: var(--sub-text);
        }

        .sub-events h2::before {
          content: '';
          width: 4px;
          height: 30px;
          border-radius: 5px;
          background: var(--sub-purple);
        }

        .sub-event {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px;
          margin-top: 13px;
          background: linear-gradient(110deg, rgba(126,54,201,.28), rgba(23,16,32,.96));
          border: 1px solid var(--sub-border);
          border-radius: 16px;
          transition: .25s;
        }

        .sub-event:hover {
          border-color: rgba(168,85,247,.55);
          transform: translateX(4px);
          box-shadow: 0 8px 25px rgba(0,0,0,.2);
        }

        .sub-event > svg {
          color: var(--sub-pink);
          flex-shrink: 0;
        }

        .sub-event div {
          flex: 1;
          min-width: 0;
        }

        .sub-event h3 {
          color: var(--sub-text);
          margin: 0 0 7px;
        }

        .sub-event p {
          color: var(--sub-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .sub-date {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--sub-pink);
          font-size: 12px;
        }

        .sub-empty {
          padding: 35px;
          margin-top: 20px;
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
            padding: 30px 23px;
          }

          .sub-grid {
            grid-template-columns: 1fr;
          }

          .sub-event {
            align-items: flex-start;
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
            MIMI WORLD · ENSEMBLE · COMMUNITY
          </div>

          <h1>
            Soirées <span>communautaires</span>
          </h1>

          <p>
            Des moments pour se retrouver, discuter, jouer et partager
            de bons souvenirs. Les soirées Mimi World sont ouvertes
            aux membres de la communauté.
          </p>

          <a
            className="sub-button"
            href={discordUrl}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} />
            Rejoindre le Discord
          </a>
        </section>

        <section className="sub-grid">
          <article className="sub-card">
            <Clapperboard size={27} />
            <h3>Soirées cinéma</h3>
            <p>
              Retrouve la communauté pour des soirées films et des moments de découverte.
            </p>
          </article>

          <article className="sub-card">
            <Headphones size={27} />
            <h3>Rendez-vous vocal</h3>
            <p>
              Viens discuter, faire connaissance et passer du temps avec les autres membres.
            </p>
          </article>

          <article className="sub-card">
            <Sparkles size={27} />
            <h3>Animations spéciales</h3>
            <p>
              Des activités ponctuelles et des surprises organisées sur le serveur.
            </p>
          </article>

          <article className="sub-card">
            <MessageCircle size={27} />
            <h3>Moments communautaires</h3>
            <p>
              Des occasions de se retrouver, même en dehors des parties de Valorant.
            </p>
          </article>
        </section>

        <section className="sub-events">
          <h2>Prochaines soirées</h2>

          {loading ? (
            <div className="sub-empty">
              <RefreshCw size={20} />
              <p>Chargement...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="sub-empty">
              <CalendarDays size={30} />
              <h3>Aucune soirée annoncée pour le moment</h3>
              <p>
                Les prochains rendez-vous apparaîtront ici lorsqu'ils seront publiés.
              </p>
            </div>
          ) : events.map(event => (
            <article className="sub-event" key={event.id}>
              <CalendarDays size={25} />

              <div>
                <h3>{event.title}</h3>
                <p>
                  {event.description || 'Un rendez-vous avec Mimi World.'}
                </p>
                <span className="sub-date">
                  <Clock size={13} />
                  {formatDate(event.event_date)}
                </span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
