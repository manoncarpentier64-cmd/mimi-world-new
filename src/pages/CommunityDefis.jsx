
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, Trophy, Target, Gamepad2, Crown,
  Medal, Sparkles, RefreshCw, Snowflake
} from 'lucide-react'

export default function CommunityDefis() {
  const [ranking, setRanking] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRanking()
  }, [])

  async function loadRanking() {
    setLoading(true)

    const { data: scores } = await supabase
      .from('arcade_scores')
      .select('user_id, score')
      .limit(1000)

    if (!scores?.length) {
      setRanking([])
      setLoading(false)
      return
    }

    const totals = {}

    scores.forEach(item => {
      if (!item.user_id) return
      totals[item.user_id] = (totals[item.user_id] || 0) + Number(item.score || 0)
    })

    const top = Object.entries(totals)
      .map(([id, points]) => ({ id, points }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 10)

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', top.map(item => item.id))

    setRanking(top.map(item => ({
      ...item,
      username: profiles?.find(profile => profile.id === item.id)?.username || 'Joueur'
    })))

    setLoading(false)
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
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
          margin-top: 30px;
        }

        .sub-card {
          position: relative;
          overflow: hidden;
          padding: 25px;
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
          margin: 14px 0 8px;
          color: var(--sub-ivory);
        }

        .sub-card p {
          color: #D1C5BA;
          line-height: 1.7;
          font-size: 14px;
          margin: 0;
        }

        .sub-ranking {
          margin-top: 60px;
        }

        .sub-ranking h2 {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 30px;
          color: var(--sub-ivory);
          margin-bottom: 22px;
        }

        .sub-ranking h2 svg {
          color: var(--sub-gold) !important;
        }

        .sub-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 20px;
          margin-top: 11px;
          background: linear-gradient(110deg, rgba(118,33,45,.65), rgba(41,28,43,.96));
          border: 1px solid rgba(214,173,89,.3);
          border-radius: 15px;
          transition: .25s;
        }

        .sub-row:hover {
          border-color: var(--sub-gold);
          transform: translateX(4px);
          box-shadow: 0 8px 25px rgba(0,0,0,.18);
        }

        .sub-position {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          background: rgba(214,173,89,.13);
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 11px;
          color: var(--sub-gold);
          font-weight: 900;
          flex-shrink: 0;
        }

        .sub-row:first-of-type .sub-position {
          background: linear-gradient(135deg, #E8C879, #A8792D);
          color: #291C2B;
          border-color: #F4D995;
        }

        .sub-row-name {
          flex: 1;
          font-weight: 700;
          color: var(--sub-ivory);
        }

        .sub-points {
          color: var(--sub-gold);
          font-weight: 900;
          white-space: nowrap;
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

        @media(max-width:850px) {
          .sub-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width:750px) {
          .mw-subpage {
            padding: 105px 5% 60px;
          }

          .sub-hero {
            padding: 30px 23px;
          }

          .sub-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width:480px) {
          .sub-row {
            gap: 10px;
            padding: 14px;
          }

          .sub-points {
            font-size: 13px;
          }

          .sub-ranking h2 {
            font-size: 24px;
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
            MIMI WORLD · À TOI DE JOUER · WINTER EDITION
          </div>

          <h1>
            Défis <span>& événements</span>
          </h1>

          <p>
            Relève les défis, joue aux mini-jeux de l'arcade et
            accumule des points pour apparaître dans le classement
            des joueurs de Mimi World.
          </p>

          <Link className="sub-button" to="/arcade">
            <Gamepad2 size={18} />
            Jouer à l'arcade
          </Link>
        </section>

        <section className="sub-grid">
          <article className="sub-card">
            <Target size={27} />
            <h3>Défis arcade</h3>
            <p>
              Teste tes connaissances et tes réflexes dans les mini-jeux disponibles.
            </p>
          </article>

          <article className="sub-card">
            <Trophy size={27} />
            <h3>Classement</h3>
            <p>
              Accumule des points et compare tes résultats avec les autres membres.
            </p>
          </article>

          <article className="sub-card">
            <Sparkles size={27} />
            <h3>Événements spéciaux</h3>
            <p>
              Retrouve les annonces de défis et les événements publiés sur la communauté.
            </p>
          </article>
        </section>

        <section className="sub-ranking">
          <h2>
            <Trophy size={25} />
            Classement arcade
          </h2>

          {loading ? (
            <div className="sub-empty">
              <RefreshCw size={20} />
              <p>Chargement du classement...</p>
            </div>
          ) : ranking.length === 0 ? (
            <div className="sub-empty">
              <Medal size={30} />
              <h3>Le classement attend ses premiers joueurs</h3>
              <p>
                Participe aux mini-jeux pour gagner tes premiers points !
              </p>
              <Link className="sub-button" to="/arcade">
                Découvrir l'arcade
              </Link>
            </div>
          ) : ranking.map((player, index) => (
            <article className="sub-row" key={player.id}>
              <span className="sub-position">
                {index === 0 ? <Crown size={18} /> : index + 1}
              </span>

              <span className="sub-row-name">
                {player.username}
              </span>

              <span className="sub-points">
                {player.points} pts
              </span>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
