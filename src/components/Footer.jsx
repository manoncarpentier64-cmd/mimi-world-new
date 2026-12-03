
import { Link } from 'react-router-dom'
import { MessageCircle, Snowflake } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mw-footer">
      <div className="mw-footer-main">

        <div className="mw-footer-brand">
          <Link to="/" className="mw-footer-logo">
            <span>M</span>
            MIMI <strong>WORLD</strong>
          </Link>

          <p>
            Bienvenue dans Mimi World, un espace gaming,
            communautaire et rempli de fun.
          </p>

          <div className="mw-footer-socials">
            <a href="https://twitch.tv/mimiithegoat" target="_blank" rel="noreferrer">TW</a>
            <a href="https://www.tiktok.com/@mimi_the_goattt" target="_blank" rel="noreferrer">TT</a>
            <a href="https://discord.gg/xgNwcyFWp" target="_blank" rel="noreferrer">
              <MessageCircle size={19} />
            </a>
          </div>
        </div>

        <div className="mw-footer-column">
          <h3>EXPLORER</h3>
          <Link to="/">Accueil</Link>
          <Link to="/valorant">Valorant</Link>
          <Link to="/arcade">Arcade</Link>
          <Link to="/christmas">Noël</Link>
        </div>

        <div className="mw-footer-column">
          <h3>COMMUNAUTÉ</h3>
          <Link to="/community">Communauté</Link>
          <Link to="/members">Membres</Link>
          <Link to="/leaderboard">Classement</Link>
          <a href="https://discord.gg/xgNwcyFWp" target="_blank" rel="noreferrer">Discord</a>
        </div>

        <div className="mw-footer-column">
          <h3>MON ESPACE</h3>
          <Link to="/live">Mes lives</Link>
          <Link to="/profile">Mon profil</Link>
          <Link to="/settings">Paramètres</Link>
          <Link to="/login">Connexion</Link>
        </div>

      </div>

      <div className="mw-footer-bottom">
        <span>© {new Date().getFullYear()} MIMI WORLD</span>
        <span>Made for the community</span>
        <span className="mw-footer-snow">
          <Snowflake size={15} /> STAY FROSTY
        </span>
      </div>

      <style>{`
        .mw-footer {
          padding: 55px 7% 22px;
          border-top: 1px solid rgba(198, 155, 75, .35);
          background: #081426;
          color: #eee5d7;
        }

        .mw-footer-main {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 45px;
          max-width: 1250px;
          margin: auto;
        }

        .mw-footer-logo {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #f5eee2;
          font-size: 19px;
          font-weight: 900;
          text-decoration: none;
        }

        .mw-footer-logo span {
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          border-radius: 11px;
          color: #f4dfb2;
          background: #922c3b;
          border: 1px solid #c69b4b;
        }

        .mw-footer-logo strong {
          color: #d6ad61;
        }

        .mw-footer-brand p {
          max-width: 300px;
          color: #c1b6a7;
          font-size: 13px;
          line-height: 1.8;
          margin: 18px 0;
        }

        .mw-footer-socials {
          display: flex;
          gap: 10px;
        }

        .mw-footer-socials a {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(198, 155, 75, .35);
          border-radius: 11px;
          color: #e4c47f;
          background: rgba(198, 155, 75, .07);
          text-decoration: none;
          font-size: 13px;
          font-weight: 900;
          transition: .2s;
        }

        .mw-footer-socials a:hover {
          color: #fff4df;
          background: #922c3b;
          border-color: #c69b4b;
          transform: translateY(-3px);
        }

        .mw-footer-column {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }

        .mw-footer-column h3 {
          margin: 0 0 7px;
          color: #d6ad61;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .mw-footer-column a {
          color: #d0c5b7;
          text-decoration: none;
          font-size: 13px;
          transition: .2s;
        }

        .mw-footer-column a:hover {
          color: #e5bd70;
          transform: translateX(3px);
        }

        .mw-footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          max-width: 1250px;
          margin: 45px auto 0;
          padding-top: 20px;
          border-top: 1px solid rgba(198, 155, 75, .22);
          color: #a99c8b;
          font-size: 11px;
        }

        .mw-footer-snow {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #d6ad61;
        }

        @media(max-width:850px) {
          .mw-footer-main {
            grid-template-columns: repeat(2, 1fr);
            gap: 35px;
          }
        }

        @media(max-width:500px) {
          .mw-footer-main {
            grid-template-columns: 1fr 1fr;
            gap: 30px 20px;
          }

          .mw-footer-brand {
            grid-column: 1 / -1;
          }

          .mw-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </footer>
  )
}
