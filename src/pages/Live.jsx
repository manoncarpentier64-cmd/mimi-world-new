
import {
  Radio,
  ExternalLink,
  Gamepad2,
  Users,
  Clapperboard,
  Headphones,
  ArrowUpRight,
  Snowflake,
  Sparkles,
  Gift
} from 'lucide-react'

const twitchUrl = 'https://twitch.tv/mimiithegoat'
const tiktokUrl = 'https://www.tiktok.com/@mimi_the_goattt'

export default function Live() {
  const twitchParent =
    typeof window !== 'undefined' ? window.location.hostname : 'localhost'

  return (
    <main className="live-page">

      <div className="live-snow live-snow-one"><Snowflake /></div>
      <div className="live-snow live-snow-two"><Snowflake /></div>
      <div className="live-snow live-snow-three"><Snowflake /></div>

      {/* HERO */}
      <section className="live-hero">
        <div className="live-hero-glow" />

        <div className="live-hero-content">
          <span className="live-eyebrow">
            <Snowflake size={16} /> MIMI WORLD CHRISTMAS STREAMING
          </span>

          <h1>
            THE LIVE
            <span> EXPERIENCE</span>
          </h1>

          <p>
            Installe-toi confortablement, prends un chocolat chaud
            et rejoins l'univers des lives Mimi World.
            Gaming, viewers games et bonne humeur au rendez-vous !
          </p>

          <div className="live-hero-buttons">
            <a href={twitchUrl} target="_blank" rel="noreferrer">
              <Radio size={18} />
              Ma chaîne Twitch
              <ArrowUpRight size={17} />
            </a>

            <a
              className="live-secondary"
              href={tiktokUrl}
              target="_blank"
              rel="noreferrer"
            >
              Mon TikTok
              <ExternalLink size={16} />
            </a>
          </div>
        </div>

        <div className="live-hero-decoration">
          <Radio size={125} strokeWidth={0.8} />
          <Sparkles className="live-sparkle sparkle-one" size={24} />
          <Snowflake className="live-sparkle sparkle-two" size={30} />
        </div>

        <div className="live-hero-bottom">
          <span>✦ MIMI WORLD</span>
          <span>CHRISTMAS SEASON</span>
          <span>✦ 2026 ✦</span>
        </div>
      </section>

      {/* TWITCH */}
      <section className="live-stream-section">
        <div className="live-section-heading">
          <div>
            <span className="live-small-title">
              <Snowflake size={13} /> EN DIRECT
            </span>
            <h2>Retrouve le stream</h2>
            <p>Regarde le live directement depuis Mimi World.</p>
          </div>

          <span className="live-platform">
            <span /> TWITCH
          </span>
        </div>

        <div className="live-player">
          <iframe
            src={`https://player.twitch.tv/?channel=mimiithegoat&parent=${encodeURIComponent(twitchParent)}&muted=false`}
            title="Live Twitch mimiithegoat"
            allowFullScreen
          />
        </div>

        <a
          className="live-open-twitch"
          href={twitchUrl}
          target="_blank"
          rel="noreferrer"
        >
          <Radio size={17} />
          Ouvrir Twitch
          <ArrowUpRight size={17} />
        </a>
      </section>

      {/* CONTENU */}
      <section className="live-content-section">
        <div className="live-section-heading">
          <div>
            <span className="live-small-title">
              <Gift size={13} /> AU PROGRAMME
            </span>
            <h2>Qu'est-ce qu'on fait en live ?</h2>
            <p>Il y a toujours quelque chose à partager.</p>
          </div>
        </div>

        <div className="live-content-grid">

          <article className="live-content-card">
            <div className="live-card-icon">
              <Gamepad2 size={25} />
            </div>
            <span>01 / GAMING</span>
            <h3>Valorant</h3>
            <p>
              Des parties, du ranked, des découvertes et des
              moments de jeu sur Valorant.
            </p>
            <div className="live-card-decoration">
              <Snowflake size={20} />
            </div>
          </article>

          <article className="live-content-card">
            <div className="live-card-icon red-icon">
              <Users size={25} />
            </div>
            <span>02 / COMMUNITY</span>
            <h3>Viewer games</h3>
            <p>
              Rejoins les parties personnalisées et joue avec
              les membres de Mimi World.
            </p>
            <div className="live-card-decoration">
              <Snowflake size={20} />
            </div>
          </article>

          <article className="live-content-card">
            <div className="live-card-icon">
              <Clapperboard size={25} />
            </div>
            <span>03 / MOMENTS</span>
            <h3>Best moments</h3>
            <p>
              Des moments drôles, des surprises et des souvenirs
              partagés avec la communauté.
            </p>
            <div className="live-card-decoration">
              <Snowflake size={20} />
            </div>
          </article>

        </div>
      </section>

      {/* RESEAUX */}
      <section className="live-social-section">
        <div className="live-social-icon">
          <Headphones size={30} />
        </div>

        <div className="live-social-text">
          <span className="live-small-title">
            <Sparkles size={13} /> RESTE CONNECTÉ
          </span>
          <h2>Ne rate aucun live</h2>
          <p>
            Retrouve les annonces, les nouveautés et les prochains
            rendez-vous sur les réseaux.
          </p>
        </div>

        <div className="live-social-buttons">
          <a href={twitchUrl} target="_blank" rel="noreferrer">
            Twitch <ArrowUpRight size={16} />
          </a>

          <a href={tiktokUrl} target="_blank" rel="noreferrer">
            TikTok <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <footer className="live-footer">
        <Snowflake size={15} />
        MIMI WORLD — CHRISTMAS EDITION
        <Snowflake size={15} />
      </footer>

      <style>{`
        .live-page {
          --live-night: #101B32;
          --live-deep: #091426;
          --live-red: #A52D3A;
          --live-red-dark: #76212D;
          --live-gold: #D6AD59;
          --live-ivory: #F4EFE4;
          --live-muted: #C0B9AE;
          --live-panel: #172641;
          --live-border: rgba(214,173,89,.22);

          position: relative;
          min-height: 100vh;
          overflow: hidden;
          padding: 45px 7% 60px;
          color: var(--live-ivory);
        }

        .live-snow {
          position: absolute;
          z-index: 0;
          color: rgba(244,239,228,.10);
          pointer-events: none;
        }

        .live-snow svg {
          width: 100%;
          height: 100%;
        }

        .live-snow-one {
          top: 550px;
          left: 2%;
          width: 45px;
          height: 45px;
        }

        .live-snow-two {
          top: 1100px;
          right: 3%;
          width: 60px;
          height: 60px;
        }

        .live-snow-three {
          top: 130px;
          right: 4%;
          width: 30px;
          height: 30px;
        }

        /* HERO */

        .live-hero {
          position: relative;
          min-height: 400px;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 55px;
          border: 1px solid var(--live-border);
          border-radius: 25px;
          background:
            radial-gradient(circle at 85% 30%, rgba(165,45,58,.23), transparent 35%),
            linear-gradient(120deg,#1A2942,#101B32 65%,#091426);
          box-shadow: 0 20px 55px rgba(0,0,0,.2);
        }

        .live-hero::before {
          content: '';
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(244,239,228,.07);
          border-radius: 17px;
          pointer-events: none;
        }

        .live-hero-glow {
          position: absolute;
          width: 380px;
          height: 380px;
          right: 8%;
          top: 0;
          background: rgba(214,173,89,.11);
          filter: blur(100px);
          border-radius: 50%;
        }

        .live-hero-content {
          position: relative;
          z-index: 2;
          max-width: 650px;
        }

        .live-eyebrow,
        .live-small-title {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--live-gold);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .live-hero h1 {
          margin: 22px 0 15px;
          color: var(--live-ivory);
          font-size: clamp(42px,7vw,76px);
          line-height: .98;
          font-weight: 950;
          letter-spacing: -3px;
        }

        .live-hero h1 span {
          display: block;
          color: var(--live-gold);
        }

        .live-hero p,
        .live-section-heading p,
        .live-content-card p,
        .live-social-section p {
          color: var(--live-muted);
          line-height: 1.8;
        }

        .live-hero p {
          max-width: 550px;
        }

        .live-hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 13px;
          margin-top: 28px;
        }

        .live-hero-buttons a,
        .live-open-twitch,
        .live-social-buttons a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 19px;
          border: 1px solid rgba(244,239,228,.12);
          border-radius: 11px;
          color: var(--live-ivory);
          background: linear-gradient(120deg,var(--live-red),var(--live-red-dark));
          text-decoration: none;
          font-weight: 850;
          transition: .2s ease;
        }

        .live-hero-buttons a:hover,
        .live-open-twitch:hover,
        .live-social-buttons a:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(165,45,58,.25);
        }

        .live-hero-buttons .live-secondary {
          color: var(--live-ivory);
          background: rgba(244,239,228,.06);
          border: 1px solid var(--live-border);
        }

        .live-hero-buttons .live-secondary:hover {
          background: rgba(214,173,89,.12);
        }

        .live-hero-decoration {
          position: absolute;
          right: 9%;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(214,173,89,.16);
        }

        .live-sparkle {
          position: absolute;
          color: var(--live-gold);
        }

        .sparkle-one {
          top: -15px;
          right: -15px;
        }

        .sparkle-two {
          bottom: 5px;
          left: -20px;
        }

        .live-hero-bottom {
          position: absolute;
          right: 30px;
          bottom: 20px;
          left: 30px;
          display: flex;
          justify-content: space-between;
          color: rgba(244,239,228,.4);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        /* SECTIONS */

        .live-stream-section,
        .live-content-section {
          position: relative;
          z-index: 1;
          margin-top: 75px;
        }

        .live-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .live-section-heading h2,
        .live-social-section h2 {
          margin: 9px 0;
          color: var(--live-ivory);
          font-size: clamp(25px,4vw,36px);
        }

        .live-section-heading p {
          margin: 0;
        }

        .live-platform {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 15px;
          border: 1px solid var(--live-border);
          border-radius: 30px;
          color: var(--live-ivory);
          background: rgba(23,38,65,.7);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .live-platform span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--live-red);
          box-shadow: 0 0 12px rgba(165,45,58,.8);
        }

        /* TWITCH PLAYER */

        .live-player {
          width: 100%;
          overflow: hidden;
          aspect-ratio: 16 / 9;
          border: 1px solid var(--live-border);
          border-radius: 18px;
          background: #050d18;
          box-shadow: 0 15px 40px rgba(0,0,0,.2);
        }

        .live-player iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
        }

        .live-open-twitch {
          margin-top: 17px;
          font-size: 14px;
        }

        /* CONTENT CARDS */

        .live-content-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 18px;
        }

        .live-content-card {
          position: relative;
          overflow: hidden;
          padding: 27px;
          border: 1px solid rgba(214,173,89,.16);
          border-radius: 18px;
          background: linear-gradient(155deg,#1A2942,#111D33);
          transition: .25s ease;
        }

        .live-content-card:hover {
          transform: translateY(-5px);
          border-color: rgba(214,173,89,.5);
          box-shadow: 0 15px 35px rgba(0,0,0,.15);
        }

        .live-card-icon,
        .live-social-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          margin-bottom: 23px;
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 14px;
          color: var(--live-gold);
          background: rgba(214,173,89,.09);
        }

        .live-card-icon.red-icon {
          color: #E5A1A5;
          background: rgba(165,45,58,.15);
          border-color: rgba(165,45,58,.3);
        }

        .live-content-card > span {
          color: var(--live-gold);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .live-content-card h3 {
          position: relative;
          z-index: 1;
          margin: 12px 0 8px;
          color: var(--live-ivory);
          font-size: 23px;
        }

        .live-content-card p {
          position: relative;
          z-index: 1;
          margin-bottom: 0;
          font-size: 14px;
        }

        .live-card-decoration {
          position: absolute;
          right: 17px;
          bottom: 17px;
          color: rgba(214,173,89,.13);
        }

        /* SOCIAL */

        .live-social-section {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 25px;
          flex-wrap: wrap;
          margin-top: 75px;
          padding: 30px;
          border: 1px solid var(--live-border);
          border-radius: 19px;
          background:
            radial-gradient(circle at 100% 0%,rgba(165,45,58,.15),transparent 40%),
            linear-gradient(110deg,#1A2942,#101B32);
        }

        .live-social-icon {
          flex-shrink: 0;
          margin: 0;
        }

        .live-social-text {
          flex: 1;
          min-width: 220px;
        }

        .live-social-section h2 {
          font-size: 25px;
        }

        .live-social-section p {
          margin: 0;
        }

        .live-social-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .live-social-buttons a {
          padding: 12px 16px;
          font-size: 13px;
        }

        /* FOOTER */

        .live-footer {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 75px;
          color: rgba(214,173,89,.65);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        /* RESPONSIVE */

        @media(max-width:750px) {
          .live-page {
            padding: 25px 5% 60px;
          }

          .live-hero {
            min-height: 370px;
            padding: 35px 23px 55px;
          }

          .live-hero-decoration {
            right: -25px;
            bottom: 35px;
            top: auto;
            transform: none;
          }

          .live-hero-decoration > svg:first-child {
            width: 90px;
            height: 90px;
          }

          .live-content-grid {
            grid-template-columns: 1fr;
          }

          .live-section-heading {
            align-items: flex-start;
          }

          .live-social-section {
            align-items: flex-start;
          }

          .live-hero-bottom {
            right: 20px;
            left: 20px;
            font-size: 8px;
          }
        }

        @media(max-width:450px) {
          .live-hero h1 {
            letter-spacing: -2px;
          }

          .live-hero-bottom {
            letter-spacing: 1px;
          }

          .live-social-buttons {
            width: 100%;
          }

          .live-social-buttons a {
            flex: 1;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .live-page *,
          .live-page *::before,
          .live-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  )
}
