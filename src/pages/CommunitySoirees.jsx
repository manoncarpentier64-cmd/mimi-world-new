
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, CalendarDays, Clapperboard, Clock,
  Headphones, MessageCircle, RefreshCw, Sparkles,
  Snowflake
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
          --sub-night: #101B32;
          --sub-deep: #091426;
          --sub-red: #A52D3A;
          --sub-red-dark: #76212D;
          --sub-gold: #D6AD59;
          --sub-ivory: #F4EFE4;
          --sub-muted: #C0B9AE;

          min-height: 100vh;
          padding: 125px 7% 90px;
          color: var(--sub-ivory);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(165,45,58,.2), transparent 43%),
            radial-gradient(ellipse at bottom right, rgba(214,173,89,.07), transparent 35%),
            linear-gradient(145deg, #101B32, #091426 75%);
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
          color: var(--sub-gold);
          text-decoration: none;
          margin-bottom: 30px;
          transition: .25s;
        }

        .sub-back:hover {
          color: var(--sub-ivory);
          transform: translateX(-4px);
        }

        .sub-hero {
          position: relative;
          overflow: hidden;
          padding: 48px;
          border-radius: 26px;
          border: 1px solid rgba(214,173,89,.4);
          background:
            radial-gradient(circle at 90% 10%, rgba(214,173,89,.15), transparent 35%),
            linear-gradient(125deg, #512A35, #291C2B 75%);
          box-shadow: 0 15px 45px rgba(0,0,0,.2);
        }

        .sub-hero::after {
          content: '❄';
          position: absolute;
          right: 35px;
          top: 20px;
          font-size: 100px;
          color: rgba(244,239,228,.07);
          pointer-events: none;
        }

        .sub-kicker {
          color: var(--sub-gold);
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .sub-hero h1 {
          font-size: clamp(34px, 6vw, 58px);
          margin: 18px 0;
          color: var(--sub-ivory);
        }

        .sub-hero h1 span {
          color: var(--sub-gold) !important;
        }

        .sub-hero p {
          color: #E8E1D5;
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
          background: linear-gradient(110deg, #BD3545, #76212D);
          color: var(--sub-ivory);
          border: 1px solid var(--sub-gold);
          border-radius: 11px;
          text-decoration: none;
          font-weight: 800;
          transition: .25s;
        }

        .sub-button:hover {
          background: linear-gradient(110deg, #E8C879, #D6AD59);
          color: #291C2B;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(165,45,58,.25);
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
          border: 1px solid rgba(214,173,89,.3);
          background:
            radial-gradient(circle at 100% 0%, rgba(214,173,89,.1), transparent 40%),
            linear-gradient(145deg, #512A35, #291C2B);
          border-radius: 19px;
          transition: .3s;
        }

        .sub-card:hover {
          transform: translateY(-5px);
          border-color: var(--sub-gold);
          box-shadow: 0 14px 35px rgba(0,0,0,.22);
        }

        .sub-card svg {
          color: var(--sub-gold);
          width: 28px;
          height: 28px;
        }

        .sub-card h3 {
          margin: 15px 0 8px;
          color: var(--sub-ivory);
        }

        .sub-card p {
          color: #D1C5BA;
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
          color: var(--sub-ivory);
        }

        .sub-events h2::before {
          content: '';
          width: 4px;
          height: 30px;
          border-radius: 5px;
          background: var(--sub-gold);
        }

        .sub-event {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px;
          margin-top: 13px;
          background: linear-gradient(110deg, rgba(118,33,45,.65), rgba(41,28,43,.96));
          border: 1px solid rgba(214,173,89,.3);
          border-radius: 16px;
          transition: .25s;
        }

        .sub-event:hover {
          border-color: var(--sub-gold);
          transform: translateX(4px);
          box-shadow: 0 8px 25px rgba(0,0,0,.18);
        }

        .sub-event > svg {
          color: var(--sub-gold);
          flex-shrink: 0;
        }

        .sub-event div {
          flex: 1;
          min-width: 0;
        }

        .sub-event h3 {
          color: var(--sub-ivory);
          margin: 0 0 7px;
        }

        .sub-event p {
          color: #D1C5BA;
          font-size: 13px;
          line-height: 1.6;
        }

        .sub-date {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--sub-gold);
          font-size: 12px;
        }

        .sub-empty {
          padding: 35px;
          margin-top: 20px;
          border: 1px dashed rgba(214,173,89,.45);
          border-radius: 17px;
          text-align: center;
          color: var(--sub-muted);
          background: rgba(81,42,53,.3);
        }

        .sub-empty svg {
          color: var(--sub-gold);
        }

        .sub-empty h3 {
          color: var(--sub-ivory);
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
            MIMI WORLD · ENSEMBLE · WINTER EDITION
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
