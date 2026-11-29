
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Snowflake,
  Gift,
  Trophy,
  Crown,
  Star,
  Sparkles,
  Medal,
  Search,
  ArrowLeft,
  Gamepad2
} from 'lucide-react'

const initialPlayers = [
  { id: 1, username: 'Mimi', points: 1250, badge: 'Reine de Noël' },
  { id: 2, username: 'PlayerTwo', points: 980, badge: 'Lutin légendaire' },
  { id: 3, username: 'PlayerThree', points: 850, badge: 'Étoile d’hiver' },
  { id: 4, username: 'PlayerFour', points: 720, badge: 'Petit lutin' },
  { id: 5, username: 'PlayerFive', points: 610, badge: 'Explorateur givré' },
  { id: 6, username: 'PlayerSix', points: 450, badge: 'Apprenti Noël' }
]

export default function TopNoel() {
  const [players] = useState(initialPlayers)
  const [search, setSearch] = useState('')

  const sortedPlayers = useMemo(() => {
    return [...players]
      .sort((a, b) => b.points - a.points)
      .filter(player =>
        player.username.toLowerCase().includes(search.toLowerCase())
      )
  }, [players, search])

  const podium = sortedPlayers.slice(0, 3)
  const others = sortedPlayers.slice(3)

  const totalPoints = players.reduce((sum, player) => sum + player.points, 0)

  return (
    <main className="top-noel">
      <style>{`
        .top-noel {
          min-height: 100vh;
          padding: 45px 6%;
          color: #F4EFE4;
          background:
            radial-gradient(circle at 50% 0%, rgba(165,45,58,.20), transparent 35%),
            linear-gradient(135deg,#091426,#101B32 60%,#091426);
          font-family: inherit;
        }

        .top-noel * { box-sizing: border-box; }

        .tn-back {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #C0B9AE;
          text-decoration: none;
          margin-bottom: 35px;
          transition: .2s;
        }

        .tn-back:hover { color: #D6AD59; }

        .tn-hero {
          text-align: center;
          max-width: 850px;
          margin: 0 auto 45px;
        }

        .tn-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 15px;
          border: 1px solid rgba(214,173,89,.35);
          border-radius: 30px;
          background: rgba(214,173,89,.08);
          color: #D6AD59;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .tn-hero h1 {
          font-size: clamp(42px,7vw,76px);
          line-height: 1;
          margin: 22px 0 15px;
          font-weight: 950;
          letter-spacing: -3px;
          background: linear-gradient(110deg,#F4EFE4,#D6AD59,#A52D3A);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .tn-hero p {
          color: #C0B9AE;
          font-size: 15px;
          line-height: 1.7;
        }

        .tn-stats {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 15px;
          max-width: 850px;
          margin: 35px auto 55px;
        }

        .tn-stat {
          padding: 20px;
          text-align: center;
          border: 1px solid rgba(214,173,89,.18);
          border-radius: 16px;
          background: rgba(23,38,65,.8);
        }

        .tn-stat svg { color: #D6AD59; }
        .tn-stat strong {
          display: block;
          font-size: 25px;
          margin: 9px 0 4px;
        }
        .tn-stat span {
          color: #C0B9AE;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .tn-section-title {
          text-align: center;
          margin-bottom: 30px;
        }

        .tn-section-title h2 {
          font-size: 27px;
          margin: 0 0 8px;
        }

        .tn-section-title p {
          color: #C0B9AE;
          font-size: 13px;
        }

        .tn-podium {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 18px;
          max-width: 950px;
          margin: 0 auto 65px;
          align-items: end;
        }

        .tn-player {
          position: relative;
          text-align: center;
          padding: 28px 15px;
          border-radius: 20px;
          border: 1px solid rgba(214,173,89,.22);
          background: linear-gradient(145deg,rgba(26,41,66,.96),rgba(9,20,38,.96));
          overflow: hidden;
        }

        .tn-player.first {
          padding-top: 40px;
          padding-bottom: 40px;
          border-color: rgba(214,173,89,.65);
          background: linear-gradient(145deg,rgba(89,67,37,.4),rgba(23,38,65,.98));
        }

        .tn-player.second { order: -1; }

        .tn-crown {
          color: #D6AD59;
          margin-bottom: 12px;
        }

        .tn-avatar {
          width: 66px;
          height: 66px;
          margin: 0 auto 13px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: linear-gradient(135deg,#A52D3A,#76212D);
          border: 2px solid rgba(214,173,89,.65);
          font-size: 25px;
          font-weight: 900;
        }

        .tn-player h3 {
          font-size: 18px;
          margin: 0 0 8px;
          overflow-wrap: anywhere;
        }

        .tn-rank {
          color: #D6AD59;
          font-size: 12px;
          font-weight: 800;
          margin-bottom: 12px;
        }

        .tn-points {
          font-size: 25px;
          font-weight: 900;
        }

        .tn-badge {
          color: #C0B9AE;
          font-size: 11px;
          margin-top: 7px;
        }

        .tn-list {
          max-width: 950px;
          margin: auto;
          padding: 25px;
          border-radius: 20px;
          border: 1px solid rgba(214,173,89,.2);
          background: rgba(23,38,65,.75);
        }

        .tn-list-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .tn-list-header h2 { margin: 0; font-size: 22px; }

        .tn-search {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 14px;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 12px;
          background: #091426;
          color: #D6AD59;
        }

        .tn-search input {
          background: transparent;
          border: none;
          outline: none;
          color: #F4EFE4;
          width: 160px;
        }

        .tn-search input::placeholder { color: #8D929D; }

        .tn-row {
          display: grid;
          grid-template-columns: 45px 1fr auto;
          align-items: center;
          gap: 15px;
          padding: 15px 12px;
          border-bottom: 1px solid rgba(214,173,89,.10);
        }

        .tn-row:last-child { border-bottom: none; }

        .tn-number {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(165,45,58,.18);
          color: #D6AD59;
          font-weight: 900;
        }

        .tn-name strong { display: block; font-size: 14px; }
        .tn-name span { color: #C0B9AE; font-size: 11px; }

        .tn-score {
          font-weight: 900;
          color: #D6AD59;
          white-space: nowrap;
        }

        .tn-empty {
          text-align: center;
          padding: 35px;
          color: #C0B9AE;
        }

        .tn-footer {
          text-align: center;
          margin-top: 50px;
          color: #C0B9AE;
          font-size: 12px;
        }

        .tn-footer svg { color: #D6AD59; vertical-align: middle; }

        @media(max-width:650px) {
          .top-noel { padding: 30px 16px; }
          .tn-stats { gap: 8px; }
          .tn-stat { padding: 14px 6px; }
          .tn-stat strong { font-size: 19px; }
          .tn-stat span { font-size: 9px; }
          .tn-podium { gap: 8px; }
          .tn-player { padding: 20px 7px; }
          .tn-player.first { padding: 28px 7px; }
          .tn-avatar { width: 48px; height: 48px; font-size: 19px; }
          .tn-player h3 { font-size: 13px; }
          .tn-points { font-size: 19px; }
          .tn-badge { font-size: 9px; }
          .tn-list { padding: 16px 10px; }
          .tn-row { grid-template-columns: 35px 1fr auto; gap: 8px; padding: 13px 5px; }
          .tn-score { font-size: 12px; }
        }
      `}</style>

      <Link to="/" className="tn-back">
        <ArrowLeft size={17} /> Retour à l'accueil
      </Link>

      <section className="tn-hero">
        <div className="tn-kicker">
          <Snowflake size={15} /> Mimi World Christmas
        </div>

        <h1>TOP NOËL</h1>

        <p>
          La compétition hivernale de Mimi World est lancée !
          Accumule des points, relève les défis et grimpe dans le classement
          pour devenir la légende de Noël.
        </p>
      </section>

      <section className="tn-stats">
        <div className="tn-stat">
          <Trophy size={22} />
          <strong>{players.length}</strong>
          <span>Participants</span>
        </div>

        <div className="tn-stat">
          <Star size={22} />
          <strong>{totalPoints.toLocaleString('fr-FR')}</strong>
          <span>Points cumulés</span>
        </div>

        <div className="tn-stat">
          <Gift size={22} />
          <strong>3</strong>
          <span>Places sur le podium</span>
        </div>
      </section>

      <section>
        <div className="tn-section-title">
          <h2><Crown size={22} /> Le podium de Noël</h2>
          <p>Les trois meilleurs joueurs de Mimi World</p>
        </div>

        <div className="tn-podium">
          {podium.map((player, index) => (
            <article
              key={player.id}
              className={`tn-player ${index === 0 ? 'first' : index === 1 ? 'second' : 'third'}`}
            >
              <Crown className="tn-crown" size={index === 0 ? 34 : 24} />

              <div className="tn-avatar">
                {player.username.charAt(0).toUpperCase()}
              </div>

              <div className="tn-rank">
                {index === 0 ? '🥇 1ÈRE PLACE' : index === 1 ? '🥈 2ÈME PLACE' : '🥉 3ÈME PLACE'}
              </div>

              <h3>{player.username}</h3>
              <div className="tn-points">
                {player.points.toLocaleString('fr-FR')} pts
              </div>
              <div className="tn-badge">{player.badge}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="tn-list">
        <div className="tn-list-header">
          <h2><Medal size={21} /> Classement général</h2>

          <label className="tn-search">
            <Search size={16} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Rechercher..."
            />
          </label>
        </div>

        {others.length === 0 ? (
          <div className="tn-empty">
            Aucun joueur trouvé dans le classement.
          </div>
        ) : (
          others.map((player, index) => (
            <div className="tn-row" key={player.id}>
              <div className="tn-number">{index + 4}</div>

              <div className="tn-name">
                <strong>{player.username}</strong>
                <span>{player.badge}</span>
              </div>

              <div className="tn-score">
                {player.points.toLocaleString('fr-FR')} pts
              </div>
            </div>
          ))
        )}

        {podium.length === 0 && (
          <div className="tn-empty">Aucun participant pour le moment.</div>
        )}
      </section>

      <div className="tn-footer">
        <Sparkles size={15} /> Mimi World · Édition Noël · 2026 <Snowflake size={15} />
      </div>
    </main>
  )
}
