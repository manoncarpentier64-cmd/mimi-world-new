
import { Link } from 'react-router-dom'
import {
  Crosshair,
  Gamepad2,
  Users,
  Radio,
  MessageCircle,
  ArrowUpRight,
  Sparkles,
  Star,
  Gift,
  Crown,
  Trophy,
  Zap,
  Compass
} from 'lucide-react'

const sections = [
  {
    to: '/valorant',
    icon: Crosshair,
    title: 'Valorant',
    description: 'Retrouve les agents, les maps et tout ce qui concerne ton jeu préféré.',
    link: 'EXPLORER VALORANT'
  },
  {
    to: '/arcade',
    icon: Gamepad2,
    title: 'Arcade',
    description: 'Des quiz, des devinettes et des mini-jeux pour tester tes connaissances.',
    link: 'LANCER UN JEU'
  },
  {
    to: '/community',
    icon: Users,
    title: 'Communauté',
    description: 'Découvre le monde de Mimi, les membres et les activités communautaires.',
    link: 'DÉCOUVRIR LA COMMUNAUTÉ'
  },
  {
    to: '/live',
    icon: Radio,
    title: 'Live & Streaming',
    description: 'Retrouve les lives et les aventures gaming en direct.',
    link: 'DÉCOUVRIR LES LIVES'
  }
]

export default function Home() {
  return (
    <main className="mw-home">
      <style>{`
        .mw-home {
          --purple: #A855F7;
          --pink: #E879F9;
          --text: #F7F0FF;
          --muted: #A49AAF;
          --panel: #171020;
          --border: rgba(168, 85, 247, .24);
          position: relative;
          min-height: 100vh;
          padding-bottom: 90px;
          color: var(--text);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 48%),
            radial-gradient(ellipse at 100% 55%, rgba(126,34,206,.08), transparent 35%),
            #08060D;
          overflow: hidden;
          isolation: isolate;
        }

        .mw-home * {
          box-sizing: border-box;
        }

        .mw-home a {
          -webkit-tap-highlight-color: transparent;
        }

        /* HERO */

        .mw-hero {
          position: relative;
          min-height: 650px;
          display: flex;
          align-items: center;
          padding: 95px max(7%, calc((100% - 1250px) / 2));
          isolation: isolate;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 78% 45%, rgba(168,85,247,.16), transparent 36%),
            radial-gradient(ellipse at 10% 10%, rgba(232,121,249,.07), transparent 35%),
            linear-gradient(125deg, #0C0812, #160D20, #0B0711);
          border-bottom: 1px solid var(--border);
        }

        .mw-hero::before,
        .mw-hero::after {
          content: "";
          position: absolute;
          pointer-events: none;
          border-radius: 50%;
          z-index: -1;
        }

        .mw-hero::before {
          width: 580px;
          height: 580px;
          right: -120px;
          top: 20px;
          border: 1px solid rgba(168,85,247,.24);
          box-shadow:
            0 0 100px rgba(168,85,247,.13),
            inset 0 0 80px rgba(168,85,247,.07);
          animation: mwGlow 5s ease-in-out infinite;
        }

        .mw-hero::after {
          width: 390px;
          height: 390px;
          right: -25px;
          top: 115px;
          border: 1px solid rgba(232,121,249,.2);
        }

        .mw-hero-content {
          position: relative;
          z-index: 2;
          width: 65%;
          max-width: 720px;
          animation: mwAppear .8s ease both;
        }

        .mw-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #D8A5FF;
          border: 1px solid rgba(168,85,247,.4);
          background: rgba(168,85,247,.1);
          border-radius: 30px;
          padding: 9px 16px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2.5px;
          margin-bottom: 28px;
          box-shadow: 0 0 20px rgba(168,85,247,.08);
        }

        .mw-eyebrow svg {
          color: var(--pink);
        }

        .mw-hero h1 {
          font-size: clamp(43px,6vw,78px);
          line-height: 1.02;
          letter-spacing: -3px;
          font-weight: 900;
          margin: 0;
          color: #F7F0FF;
        }

        .mw-hero h1 span {
          display: block;
          color: transparent;
          background: linear-gradient(90deg,#A855F7,#E879F9,#F7F0FF,#A855F7);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          filter: drop-shadow(0 0 23px rgba(168,85,247,.2));
          animation: mwGradient 7s linear infinite;
        }

        .mw-hero-description {
          color: var(--muted);
          font-size: 16px;
          line-height: 1.9;
          max-width: 520px;
          margin: 25px 0 30px;
        }

        .mw-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 13px;
        }

        .mw-button {
          min-height: 49px;
          padding: 0 22px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          border-radius: 9px;
          text-decoration: none;
          font-weight: 800;
          font-size: 13px;
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, background .25s ease;
        }

        .mw-button-primary {
          color: white;
          background: linear-gradient(120deg,#9333EA,#6B21A8);
          border: 1px solid rgba(216,165,255,.55);
          box-shadow: 0 8px 30px rgba(147,51,234,.2);
        }

        .mw-button-primary:hover {
          transform: translateY(-4px);
          background: linear-gradient(120deg,#A855F7,#7E22CE);
          border-color: #E9C4FF;
          box-shadow: 0 12px 35px rgba(168,85,247,.3);
        }

        .mw-button-secondary {
          color: #F7F0FF;
          border: 1px solid rgba(168,85,247,.35);
          background: rgba(168,85,247,.07);
        }

        .mw-button-secondary:hover {
          background: rgba(168,85,247,.16);
          border-color: #A855F7;
          transform: translateY(-4px);
          box-shadow: 0 0 20px rgba(168,85,247,.12);
        }

        .mw-hero-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 40px;
          color: #B8A9C8;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .mw-hero-tags span {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mw-hero-tags span::before {
          content: "✦";
          color: var(--pink);
        }

        /* HERO ART */

        .mw-hero-art {
          position: absolute;
          width: 370px;
          height: 370px;
          right: 9%;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          justify-content: center;
          align-items: center;
          animation: mwFloat 6s ease-in-out infinite;
        }

        .mw-art-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 1px solid rgba(168,85,247,.35);
          box-shadow: 0 0 50px rgba(168,85,247,.12);
        }

        .mw-art-ring-two {
          width: 78%;
          height: 78%;
          border-style: dashed;
          border-color: rgba(232,121,249,.4);
          animation: mwSpin 32s linear infinite;
        }

        .mw-art-core {
          width: 62%;
          height: 62%;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #F7F0FF;
          background:
            radial-gradient(circle at 35% 30%,rgba(168,85,247,.3),transparent 40%),
            linear-gradient(145deg,#32164A,#100A18);
          border: 1px solid rgba(168,85,247,.6);
          box-shadow: 0 0 70px rgba(168,85,247,.2);
        }

        .mw-art-core svg {
          filter: drop-shadow(0 0 15px rgba(216,165,255,.65));
        }

        .mw-art-star {
          position: absolute;
          color: var(--pink);
          filter: drop-shadow(0 0 12px rgba(232,121,249,.6));
          animation: mwTwinkle 2.5s ease-in-out infinite;
        }

        .mw-art-star.one { top: 0; right: 70px; }
        .mw-art-star.two { bottom: 35px; left: 15px; animation-delay: .8s; }
        .mw-art-star.three { top: 80px; left: 0; animation-delay: 1.4s; }

        .mw-art-label {
          position: absolute;
          bottom: 5px;
          right: -20px;
          padding: 11px 17px;
          color: #E9C4FF;
          background: rgba(17,10,25,.95);
          border: 1px solid rgba(168,85,247,.4);
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
          box-shadow: 0 0 20px rgba(168,85,247,.1);
        }

        /* SECTIONS */

        .mw-section {
          max-width: 1250px;
          margin: 0 auto;
          padding: 105px 35px 20px;
        }

        .mw-section-heading {
          text-align: center;
          margin-bottom: 42px;
        }

        .mw-section-kicker {
          color: #C084FC;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
          text-shadow: 0 0 15px rgba(168,85,247,.2);
        }

        .mw-section-heading h2 {
          color: #F7F0FF;
          font-size: clamp(27px,4vw,40px);
          margin: 13px 0;
          letter-spacing: -1px;
          text-shadow: 0 0 25px rgba(168,85,247,.1);
        }

        .mw-section-heading p {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.8;
          margin: 0;
        }

        /* CARDS */

        .mw-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 18px;
        }

        .mw-card {
          position: relative;
          min-height: 255px;
          padding: 26px 23px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-decoration: none;
          color: #F7F0FF;
          overflow: hidden;
          border-radius: 15px;
          border: 1px solid rgba(168,85,247,.22);
          background:
            radial-gradient(circle at 100% 0%,rgba(168,85,247,.12),transparent 40%),
            linear-gradient(145deg,#21142D,#110C18);
          box-shadow: 0 8px 25px rgba(0,0,0,.2);
          transition: transform .3s ease,border-color .3s ease,box-shadow .3s ease;
          animation: mwCardAppear .65s ease both;
        }

        .mw-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 70%;
          height: 100%;
          transform: skewX(-20deg);
          background: linear-gradient(90deg,transparent,rgba(232,121,249,.09),transparent);
          transition: left .65s ease;
          pointer-events: none;
        }

        .mw-card::after {
          content: "";
          position: absolute;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          right: -75px;
          top: -75px;
          background: rgba(168,85,247,.12);
          transition: .3s ease;
          pointer-events: none;
        }

        .mw-card:hover {
          transform: translateY(-8px);
          border-color: rgba(192,132,252,.75);
          box-shadow: 0 15px 40px rgba(0,0,0,.3),0 0 25px rgba(168,85,247,.12);
        }

        .mw-card:hover::before {
          left: 150%;
        }

        .mw-card:hover::after {
          transform: scale(1.5);
          background: rgba(168,85,247,.2);
        }

        .mw-card-icon {
          width: 53px;
          height: 53px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 12px;
          margin-bottom: 24px;
          color: #D8A5FF;
          background: rgba(168,85,247,.14);
          border: 1px solid rgba(168,85,247,.3);
          box-shadow: 0 0 20px rgba(168,85,247,.07);
          transition: transform .3s ease,box-shadow .3s ease,background .3s ease;
        }

        .mw-card:hover .mw-card-icon {
          transform: translateY(-3px) rotate(-5deg);
          background: rgba(168,85,247,.25);
          box-shadow: 0 0 24px rgba(168,85,247,.2);
        }

        .mw-card h3 {
          font-size: 19px;
          margin: 0 0 11px;
          color: #F7F0FF;
          position: relative;
          z-index: 1;
        }

        .mw-card p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.8;
          margin: 0 0 22px;
          position: relative;
          z-index: 1;
        }

        .mw-card-link {
          margin-top: auto;
          color: #C084FC;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          display: flex;
          align-items: center;
          gap: 6px;
          position: relative;
          z-index: 1;
        }

        .mw-card-link svg {
          transition: transform .25s ease;
        }

        .mw-card:hover .mw-card-link svg {
          transform: translate(4px,-3px);
        }

        /* FEATURE */

        .mw-feature {
          max-width: 1180px;
          margin: 100px auto 0;
          padding: 0 35px;
        }

        .mw-feature-box {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.2fr .8fr;
          align-items: center;
          gap: 35px;
          padding: 55px;
          border-radius: 19px;
          border: 1px solid rgba(168,85,247,.35);
          background:
            radial-gradient(ellipse at 90% 50%,rgba(168,85,247,.2),transparent 42%),
            radial-gradient(ellipse at 5% 0%,rgba(232,121,249,.08),transparent 45%),
            linear-gradient(120deg,#21142D,#0D0814);
          box-shadow: 0 12px 40px rgba(0,0,0,.25),0 0 25px rgba(168,85,247,.06);
          transition: box-shadow .3s ease,border-color .3s ease;
        }

        .mw-feature-box:hover {
          border-color: rgba(192,132,252,.65);
          box-shadow: 0 15px 45px rgba(0,0,0,.3),0 0 30px rgba(168,85,247,.12);
        }

        .mw-feature-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #D8A5FF;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2.5px;
          margin-bottom: 15px;
        }

        .mw-feature-box h2 {
          color: #F7F0FF;
          font-size: clamp(26px,3.4vw,37px);
          line-height: 1.2;
          margin: 0 0 15px;
        }

        .mw-feature-box p {
          max-width: 540px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
          margin: 0 0 25px;
        }

        .mw-feature-art {
          min-height: 190px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #C084FC;
          filter: drop-shadow(0 0 35px rgba(168,85,247,.3));
          position: relative;
          animation: mwFloat 5s ease-in-out infinite;
        }

        .mw-feature-art svg {
          filter: drop-shadow(0 0 18px rgba(192,132,252,.35));
        }

        .mw-feature-art::before {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          border: 1px solid rgba(168,85,247,.35);
          border-radius: 50%;
          box-shadow: 0 0 50px rgba(168,85,247,.13);
        }

        /* COMMUNITY */

        .mw-bottom-section {
          max-width: 1180px;
          margin: 95px auto 0;
          padding: 0 35px;
        }

        .mw-bottom-box {
          text-align: center;
          padding: 55px 25px;
          border-radius: 17px;
          background:
            radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.13),transparent 55%),
            linear-gradient(120deg,rgba(126,34,206,.13),rgba(13,8,20,.95));
          border: 1px solid rgba(168,85,247,.3);
          box-shadow: 0 10px 35px rgba(0,0,0,.2);
        }

        .mw-bottom-box > svg {
          filter: drop-shadow(0 0 14px rgba(192,132,252,.5));
        }

        .mw-bottom-box h2 {
          color: #F7F0FF;
          font-size: clamp(24px,3vw,34px);
          margin: 15px 0 10px;
        }

        .mw-bottom-box p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
          margin: 0 auto 25px;
          max-width: 550px;
        }

        /* ANIMATIONS */

        @keyframes mwSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes mwTwinkle {
          0%,100% { opacity: .45; transform: scale(.85); }
          50% { opacity: 1; transform: scale(1.15); }
        }

        @keyframes mwFloat {
          0%,100% { translate: 0 0; }
          50% { translate: 0 -12px; }
        }

        @keyframes mwGlow {
          0%,100% { opacity: .6; }
          50% { opacity: 1; }
        }

        @keyframes mwGradient {
          to { background-position: 200% center; }
        }

        @keyframes mwAppear {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes mwCardAppear {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* RESPONSIVE */

        @media(max-width:950px) {
          .mw-hero { min-height: 600px; padding: 80px 7%; }
          .mw-hero-content { width: 75%; }
          .mw-hero-art { right: -100px; opacity: .4; }
          .mw-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
          .mw-feature-box { padding: 38px; }
        }

        @media(max-width:600px) {
          .mw-hero { min-height: 590px; padding: 75px 23px; }
          .mw-hero-content { width: 100%; }
          .mw-hero h1 { font-size: 45px; letter-spacing: -2px; }
          .mw-hero-description { font-size: 14px; }
          .mw-hero-art { width: 260px; height: 260px; right: -115px; top: 65%; opacity: .22; }
          .mw-hero-tags { gap: 12px; font-size: 9px; }
          .mw-section { padding: 75px 18px 10px; }
          .mw-grid { grid-template-columns: 1fr; }
          .mw-card { min-height: 220px; }
          .mw-feature { padding: 0 18px; margin-top: 75px; }
          .mw-feature-box { grid-template-columns: 1fr; padding: 29px 23px; }
          .mw-feature-art { min-height: 130px; }
          .mw-feature-art::before { width: 125px; height: 125px; }
          .mw-bottom-section { padding: 0 18px; margin-top: 75px; }
          .mw-buttons { flex-direction: column; }
          .mw-button { width: 100%; }
        }

        @media(prefers-reduced-motion: reduce) {
          .mw-home *,
          .mw-home *::before,
          .mw-home *::after {
            animation: none !important;
            transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="mw-hero">
        <div className="mw-hero-content">
          <div className="mw-eyebrow">
            <Sparkles size={15} /> MIMI WORLD — GAMING COMMUNITY
          </div>

          <h1>
            BIENVENUE DANS
            <span>MIMI WORLD</span>
          </h1>

          <p className="mw-hero-description">
            Un univers gaming où les rencontres, les jeux et les aventures
            se réunissent. Installe-toi, explore et trouve ta place dans
            la communauté.
          </p>

          <div className="mw-buttons">
            <a
              href="https://discord.gg/xgNwcyFWp"
              target="_blank"
              rel="noreferrer"
              className="mw-button mw-button-primary"
            >
              <MessageCircle size={17} /> Rejoindre la communauté
            </a>

            <Link to="/valorant" className="mw-button mw-button-secondary">
              Explorer le site <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="mw-hero-tags">
            <span>VALORANT</span>
            <span>GAMING</span>
            <span>COMMUNAUTÉ</span>
          </div>
        </div>

        <div className="mw-hero-art" aria-hidden="true">
          <div className="mw-art-ring" />
          <div className="mw-art-ring mw-art-ring-two" />
          <div className="mw-art-core">
            <Gamepad2 size={105} />
          </div>
          <Star className="mw-art-star one" size={35} />
          <Sparkles className="mw-art-star two" size={25} />
          <Star className="mw-art-star three" size={19} />
          <div className="mw-art-label">YOUR GAMING UNIVERSE</div>
        </div>
      </section>

      {/* EXPLORER */}
      <section className="mw-section">
        <div className="mw-section-heading">
          <span className="mw-section-kicker">EXPLORE MIMI WORLD</span>
          <h2>Choisis ton aventure.</h2>
          <p>
            Plusieurs univers, une seule communauté. À toi de découvrir
            ce qui t'attend.
          </p>
        </div>

        <div className="mw-grid">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <Link to={section.to} className="mw-card" key={section.title}>
                <div className="mw-card-icon">
                  <Icon size={25} />
                </div>

                <h3>{section.title}</h3>
                <p>{section.description}</p>

                <span className="mw-card-link">
                  {section.link} <ArrowUpRight size={14} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ACTIVITÉS */}
      <section className="mw-feature">
        <div className="mw-feature-box">
          <div>
            <span className="mw-feature-label">
              <Gift size={14} /> ACTIVITÉS & RÉCOMPENSES
            </span>

            <h2>Il y a toujours quelque chose à découvrir.</h2>

            <p>
              Participe aux activités de Mimi World, relève des défis,
              découvre les événements et profite des récompenses
              proposées à la communauté.
            </p>

            <Link to="/arcade" className="mw-button mw-button-primary">
              Découvrir les activités <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="mw-feature-art" aria-hidden="true">
            <Trophy size={110} />
          </div>
        </div>
      </section>

      {/* COMMUNAUTÉ */}
      <section className="mw-section">
        <div className="mw-section-heading">
          <span className="mw-section-kicker">UN UNIVERS À PARTAGER</span>
          <h2>La communauté, c'est vous.</h2>
          <p>
            Mimi World, c'est aussi les personnes qui font vivre
            cet univers chaque jour.
          </p>
        </div>

        <div
          className="mw-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}
        >
          <Link to="/members" className="mw-card">
            <div className="mw-card-icon">
              <Users size={25} />
            </div>

            <h3>Les membres</h3>
            <p>
              Pars à la découverte des personnes qui composent Mimi World.
            </p>

            <span className="mw-card-link">
              VOIR LES MEMBRES <ArrowUpRight size={14} />
            </span>
          </Link>

          <a
            href="https://discord.gg/xgNwcyFWp"
            target="_blank"
            rel="noreferrer"
            className="mw-card"
          >
            <div className="mw-card-icon">
              <MessageCircle size={25} />
            </div>

            <h3>Discord</h3>
            <p>
              Rejoins les discussions, les parties et les moments partagés
              avec la communauté.
            </p>

            <span className="mw-card-link">
              REJOINDRE DISCORD <ArrowUpRight size={14} />
            </span>
          </a>
        </div>
      </section>

      {/* FINAL */}
      <section className="mw-bottom-section">
        <div className="mw-bottom-box">
          <Crown size={35} color="#C084FC" />

          <h2>Prêt à entrer dans Mimi World ?</h2>

          <p>
            Ton aventure ne fait que commencer. Explore les pages,
            découvre les activités et rejoins la communauté !
          </p>

          <div className="mw-buttons" style={{ justifyContent: 'center' }}>
            <Link to="/valorant" className="mw-button mw-button-primary">
              <Compass size={17} /> Commencer l'exploration
              <ArrowUpRight size={17} />
            </Link>

            <a
              href="https://discord.gg/xgNwcyFWp"
              target="_blank"
              rel="noreferrer"
              className="mw-button mw-button-secondary"
            >
              Rejoindre Discord <MessageCircle size={17} />
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
