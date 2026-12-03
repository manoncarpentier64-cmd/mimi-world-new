
import {
  Radio,
  ExternalLink,
  Gamepad2,
  Users,
  Clapperboard,
  Headphones,
  ArrowUpRight,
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
      <div className="live-decoration live-decoration-one"><Sparkles /></div>
      <div className="live-decoration live-decoration-two"><Sparkles /></div>
      <div className="live-decoration live-decoration-three"><Sparkles /></div>

      <section className="live-hero">
        <div className="live-hero-glow" />

        <div className="live-hero-content">
          <span className="live-eyebrow">
            <Radio size={16} /> MIMI WORLD · STREAMING
          </span>

          <h1>
            THE LIVE
            <span> EXPERIENCE</span>
          </h1>

          <p>
            Installe-toi confortablement et rejoins l'univers
            des lives Mimi World. Gaming, viewer games et
            bonne humeur au rendez-vous !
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
          <Sparkles className="live-sparkle sparkle-two" size={30} />
        </div>

        <div className="live-hero-bottom">
          <span>✦ MIMI WORLD</span>
          <span>GAMING COMMUNITY</span>
          <span>✦ LIVE ✦</span>
        </div>
      </section>

      <section className="live-stream-section">
        <div className="live-section-heading">
          <div>
            <span className="live-small-title">
              <Sparkles size={13} /> EN DIRECT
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
              <Sparkles size={20} />
            </div>
          </article>

          <article className="live-content-card">
            <div className="live-card-icon pink-icon">
              <Users size={25} />
            </div>
            <span>02 / COMMUNITY</span>
            <h3>Viewer games</h3>
            <p>
              Rejoins les parties personnalisées et joue avec
              les membres de Mimi World.
            </p>
            <div className="live-card-decoration">
              <Sparkles size={20} />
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
              <Sparkles size={20} />
            </div>
          </article>
        </div>
      </section>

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
        <Sparkles size={15} />
        MIMI WORLD — GAMING COMMUNITY
        <Sparkles size={15} />
      </footer>

      <style>{`
        .live-page {
          --live-bg: #08060D;
          --live-panel: #171020;
          --live-panel-light: #21152E;
          --live-purple: #A855F7;
          --live-pink: #E879F9;
          --live-text: #F7F0FF;
          --live-muted: #B9A9C9;
          --live-border: rgba(168,85,247,.22);

          position: relative;
          min-height: 100vh;
          overflow: hidden;
          padding: 45px 7% 60px;
          color: var(--live-text);
          background:
            radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.13),transparent 50%),
            var(--live-bg);
        }

        .live-page * {
          box-sizing: border-box;
        }

        .live-decoration {
          position: absolute;
          z-index: 0;
          color: rgba(232,121,249,.12);
          pointer-events: none;
        }

        .live-decoration-one {
          top: 550px;
          left: 2%;
          width: 45px;
          height: 45px;
        }

        .live-decoration-two {
          top: 1100px;
          right: 3%;
          width: 60px;
          height: 60px;
        }

        .live-decoration-three {
          top: 130px;
          right: 4%;
          width: 30px;
          height: 30px;
        }

        .live-decoration svg {
          width: 100%;
          height: 100%;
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
            radial-gradient(circle at 85% 30%,rgba(168,85,247,.2),transparent 38%),
            linear-gradient(120deg,#241632,#171020 65%,#0D0914);
          box-shadow: 0 20px 55px rgba(0,0,0,.25);
        }

        .live-hero::before {
          content: '';
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(232,121,249,.1);
          border-radius: 17px;
          pointer-events: none;
        }

        .live-hero-glow {
          position: absolute;
          width: 380px;
          height: 380px;
          right: 8%;
          top: 0;
          background: rgba(168,85,247,.13);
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
          color: var(--live-pink);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .live-hero h1 {
          margin: 22px 0 15px;
          color: var(--live-text);
          font-size: clamp(42px,7vw,76px);
          line-height: .98;
          font-weight: 950;
          letter-spacing: -3px;
        }

        .live-hero h1 span {
          display: block;
          color: var(--live-purple);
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
          border: 1px solid rgba(232,121,249,.2);
          border-radius: 11px;
          color: white;
          background: linear-gradient(120deg,var(--live-purple),#8438C9);
          text-decoration: none;
          font-weight: 850;
          transition: .2s ease;
        }

        .live-hero-buttons a:hover,
        .live-open-twitch:hover,
        .live-social-buttons a:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px rgba(168,85,247,.2);
          filter: brightness(1.12);
        }

        .live-hero-buttons .live-secondary {
          color: var(--live-text);
          background: rgba(255,255,255,.04);
          border: 1px solid var(--live-border);
        }

        .live-hero-buttons .live-secondary:hover {
          background: rgba(168,85,247,.12);
          border-color: var(--live-purple);
        }

        .live-hero-decoration {
          position: absolute;
          right: 9%;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(168,85,247,.2);
        }

        .live-sparkle {
          position: absolute;
          color: var(--live-pink);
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
          color: rgba(247,240,255,.4);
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
          color: var(--live-text);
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
          color: var(--live-text);
          background: rgba(23,16,32,.8);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .live-platform span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #E879F9;
          box-shadow: 0 0 12px rgba(232,121,249,.6);
        }

        /* TWITCH PLAYER */

        .live-player {
          width: 100%;
          overflow: hidden;
          aspect-ratio: 16 / 9;
          border: 1px solid var(--live-border);
          border-radius: 18px;
          background: #05030A;
          box-shadow: 0 15px 40px rgba(0,0,0,.3);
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
          border: 1px solid var(--live-border);
          border-radius: 18px;
          background: linear-gradient(155deg,#21152E,#120D1B);
          transition: .25s ease;
        }

        .live-content-card:hover {
          transform: translateY(-5px);
          border-color: rgba(232,121,249,.45);
          box-shadow: 0 15px 35px rgba(0,0,0,.2);
        }

        .live-card-icon,
        .live-social-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          margin-bottom: 23px;
          border: 1px solid rgba(168,85,247,.25);
          border-radius: 14px;
          color: var(--live-purple);
          background: rgba(168,85,247,.1);
        }

        .live-card-icon.pink-icon {
          color: var(--live-pink);
          background: rgba(232,121,249,.09);
          border-color: rgba(232,121,249,.25);
        }

        .live-content-card > span {
          color: var(--live-pink);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .live-content-card h3 {
          position: relative;
          z-index: 1;
          margin: 12px 0 8px;
          color: var(--live-text);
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
          color: rgba(232,121,249,.15);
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
            radial-gradient(circle at 100% 0%,rgba(168,85,247,.14),transparent 40%),
            linear-gradient(110deg,#21152E,#110C19);
        }

        .live-social-icon {
          flex-shrink: 0;
          margin: 0;
          color: var(--live-pink);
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
          color: rgba(232,121,249,.7);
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
