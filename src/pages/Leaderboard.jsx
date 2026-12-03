
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Trophy, Crown, Medal, RefreshCw,
  Gamepad2, ArrowUpRight, Sparkles,
  Star, Zap, ShieldCheck
} from 'lucide-react'

const XP_PER_LEVEL = 250

const rankTranslations = {
  Unrated: 'Non classé',
  Iron: 'Fer',
  Bronze: 'Bronze',
  Silver: 'Argent',
  Gold: 'Or',
  Platinum: 'Platine',
  Diamond: 'Diamant',
  Ascendant: 'Ascendant',
  Immortal: 'Immortel',
  Radiant: 'Radiant'
}

function getLevel(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

function getProgress(xp) {
  return Math.floor((xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100)
}

function getInitial(username) {
  return (username || 'J').trim().charAt(0).toUpperCase()
}

function getRoleName(role) {
  if (role === 'admin') return 'Administration'
  if (role === 'moderator') return 'Modération'
  return 'Membre'
}

function getRankName(rank) {
  return rank || 'Non classé'
}

export default function Leaderboard() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUserId, setCurrentUserId] = useState(null)
  const [rankIcons, setRankIcons] = useState({})

  useEffect(() => {
    loadLeaderboard()
    loadRankIcons()
  }, [])

  async function loadLeaderboard() {
    setLoading(true)
    setError('')

    try {
      const { data: authData } = await supabase.auth.getUser()
      const userId = authData.user?.id || null
      setCurrentUserId(userId)

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, role, avatar_url, valorant_rank, valorant_platform')

      if (profilesError) throw profilesError

      const { data: scores, error: scoresError } = await supabase
        .from('arcade_scores')
        .select('user_id, score, game_id')

      if (scoresError) throw scoresError

      const totals = {}

      ;(profiles || []).forEach(profile => {
        totals[profile.id] = {
          user_id: profile.id,
          username: profile.username || 'Joueur',
          role: profile.role || 'member',
          avatar_url: profile.avatar_url || '',
          valorant_rank: profile.valorant_rank || 'Non classé',
          valorant_platform: profile.valorant_platform || 'Console',
          points: 0,
          xp: 0,
          games: new Set(),
          bestScore: 0
        }
      })

      ;(scores || []).forEach(item => {
        if (!item.user_id) return

        if (!totals[item.user_id]) {
          totals[item.user_id] = {
            user_id: item.user_id,
            username: 'Joueur',
            role: 'member',
            avatar_url: '',
            valorant_rank: 'Non classé',
            valorant_platform: 'Console',
            points: 0,
            xp: 0,
            games: new Set(),
            bestScore: 0
          }
        }

        const score = Math.max(0, Number(item.score) || 0)
        const player = totals[item.user_id]

        player.points += score
        player.xp += score
        player.games.add(item.game_id)
        player.bestScore = Math.max(player.bestScore, score)
      })

      const ranking = Object.values(totals)
        .sort((a, b) => b.xp - a.xp)

      setPlayers(ranking)
    } catch (err) {
      console.error('Erreur classement :', err)
      setError(err.message || 'Impossible de charger le classement.')
    } finally {
      setLoading(false)
    }
  }

  async function loadRankIcons() {
    try {
      const response = await fetch(
        'https://valorant-api.com/v1/competitivetiers'
      )

      if (!response.ok) return

      const result = await response.json()
      const tiers = result.data?.[0]?.tiers || []
      const icons = {}

      tiers.forEach(tier => {
        if (!tier.tierName || !tier.largeIcon) return

        const englishName = tier.tierName
          .trim()
          .replace(/\s+[1-3]$/, '')

        const frenchName = rankTranslations[englishName]

        if (frenchName && !icons[frenchName]) {
          icons[frenchName] = tier.largeIcon
        }
      })

      setRankIcons(icons)
    } catch (err) {
      console.warn('Icônes de rang indisponibles :', err)
    }
  }

  const podium = players.slice(0, 3)

  const currentPlayerRank = players.findIndex(
    player => player.user_id === currentUserId
  ) + 1

  const currentPlayer = players.find(
    player => player.user_id === currentUserId
  )

  function PlayerAvatar({ player, large = false }) {
    return (
      <div className={`lb-avatar ${large ? 'lb-avatar-large' : ''}`}>
        {player.avatar_url ? (
          <img src={player.avatar_url} alt={player.username} />
        ) : (
          getInitial(player.username)
        )}
      </div>
    )
  }

  function RankImage({ rank }) {
    const icon = rankIcons[getRankName(rank)]

    return (
      <div className="lb-rank-image">
        {icon ? (
          <img src={icon} alt={getRankName(rank)} />
        ) : (
          <ShieldCheck size={19} />
        )}
      </div>
    )
  }

  function PlayerLevel({ xp }) {
    const level = getLevel(xp)
    const progress = getProgress(xp)
    const remaining = XP_PER_LEVEL - (xp % XP_PER_LEVEL)

    return (
      <div className="lb-level">
        <div className="lb-level-top">
          <span><Zap size={13} /> NIVEAU {level}</span>
          <small>{xp.toLocaleString('fr-FR')} XP</small>
        </div>

        <div className="lb-progress">
          <div style={{ width: `${progress}%` }} />
        </div>

        <small className="lb-next-level">
          {remaining} XP avant le niveau {level + 1}
        </small>
      </div>
    )
  }

  return (
    <main className="leaderboard-page">
      <section className="leaderboard-hero">
        <div className="leaderboard-glow" />

        <div className="leaderboard-hero-content">
          <span className="leaderboard-eyebrow">
            <Sparkles size={16} /> MIMI WORLD · RANKING
          </span>

          <h1>
            THE
            <span> LEADERBOARD</span>
          </h1>

          <p>
            Chaque partie te rapproche du sommet.
            Gagne de l'XP, monte de niveau et deviens
            une légende de Mimi World !
          </p>

          <Link to="/arcade" className="leaderboard-play">
            <Gamepad2 size={18} />
            Jouer aux arcades
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="leaderboard-hero-decoration">
          <Trophy size={130} strokeWidth={0.8} />
          <Sparkles className="hero-sparkle sparkle-one" size={25} />
          <Sparkles className="hero-sparkle sparkle-two" size={18} />
        </div>

        <div className="leaderboard-hero-bottom">
          <span>✦ MIMI WORLD</span>
          <span>ARCADE RANKING</span>
          <span>✦ XP SYSTEM ✦</span>
        </div>
      </section>

      <section className="leaderboard-content">
        {currentPlayer && (
          <div className="my-ranking">
            <PlayerAvatar player={currentPlayer} />

            <div className="my-ranking-info">
              <span>TON CLASSEMENT</span>
              <strong>{currentPlayer.username}</strong>
              <small>
                Niveau {getLevel(currentPlayer.xp)} · {currentPlayer.xp.toLocaleString('fr-FR')} XP
              </small>
            </div>

            <div className="my-ranking-position">
              <span>RANG</span>
              <strong>#{currentPlayerRank}</strong>
            </div>
          </div>
        )}

        <div className="leaderboard-heading">
          <div>
            <span className="leaderboard-small-title">
              <Sparkles size={13} /> TOP PLAYERS
            </span>
            <h2>Les meilleurs joueurs</h2>
            <p>Les membres sont classés selon leur XP arcade.</p>
          </div>

          <button
            className="leaderboard-refresh"
            onClick={loadLeaderboard}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'refresh-spinning' : ''} />
            Actualiser
          </button>
        </div>

        {loading ? (
          <div className="leaderboard-state">
            <RefreshCw className="leaderboard-spin" size={27} />
            <h3>Préparation du classement...</h3>
            <p>Chargement des scores de la communauté.</p>
          </div>
        ) : error ? (
          <div className="leaderboard-state">
            <Trophy size={35} />
            <p>{error}</p>
            <button onClick={loadLeaderboard}>Réessayer</button>
          </div>
        ) : players.length === 0 ? (
          <div className="leaderboard-state">
            <Trophy size={42} />
            <h3>La communauté attend ses joueurs !</h3>
            <p>Les membres apparaîtront ici dès leurs premières parties.</p>
            <Link to="/arcade">Découvrir les arcades</Link>
          </div>
        ) : (
          <>
            <div className="leaderboard-podium">
              {podium.map((player, index) => {
                const rank = index + 1
                const RankIcon = rank === 1 ? Crown : Medal
                const isMe = player.user_id === currentUserId

                return (
                  <article
                    className={`podium-card podium-${rank} ${isMe ? 'is-me' : ''}`}
                    key={player.user_id}
                  >
                    <div className="podium-rank">
                      <RankIcon size={25} />
                      <span>#{rank}</span>
                    </div>

                    <Link
                      to={`/profile?id=${encodeURIComponent(player.user_id)}`}
                      className="podium-profile-link"
                    >
                      <PlayerAvatar player={player} large />
                    </Link>

                    <h3>{player.username}</h3>
                    <span className="podium-role">{getRoleName(player.role)}</span>

                    {isMe && <span className="you-badge">C'EST TOI</span>}

                    <div className="podium-valorant">
                      <RankImage rank={player.valorant_rank} />
                      <span>{getRankName(player.valorant_rank)}</span>
                    </div>

                    <strong className="podium-points">
                      {player.xp.toLocaleString('fr-FR')}
                    </strong>
                    <span className="podium-points-label">XP TOTALE</span>

                    <PlayerLevel xp={player.xp} />

                    <span className="podium-games">
                      {player.games.size} jeu(x) joué(s)
                    </span>

                    <span className="podium-best">
                      <Star size={13} />
                      Record : {player.bestScore.toLocaleString('fr-FR')}
                    </span>

                    <Link to={`/profile?id=${encodeURIComponent(player.user_id)}`}>
                      Voir le profil <ArrowUpRight size={14} />
                    </Link>
                  </article>
                )
              })}
            </div>

            <div className="leaderboard-list">
              <div className="leaderboard-list-heading">
                <div>
                  <span className="leaderboard-small-title">
                    <Sparkles size={13} /> LES COMPÉTITEURS
                  </span>
                  <h3>Classement des membres</h3>
                </div>

                <span className="leaderboard-count">
                  {players.length} membres
                </span>
              </div>

              {players.map((player, index) => {
                const isMe = player.user_id === currentUserId

                return (
                  <article
                    className={`leaderboard-player ${isMe ? 'is-me' : ''}`}
                    key={player.user_id}
                  >
                    <span className={`leaderboard-position position-${index + 1}`}>
                      #{index + 1}
                    </span>

                    <Link to={`/profile?id=${encodeURIComponent(player.user_id)}`}>
                      <PlayerAvatar player={player} />
                    </Link>

                    <div className="leaderboard-player-info">
                      <strong>
                        {player.username}
                        {isMe && <span className="you-inline"> · TOI</span>}
                      </strong>

                      <span>
                        {getRoleName(player.role)} · {player.games.size} jeu(x)
                      </span>

                      <PlayerLevel xp={player.xp} />
                    </div>

                    <div className="lb-player-rank">
                      <RankImage rank={player.valorant_rank} />
                      <span>{getRankName(player.valorant_rank)}</span>
                    </div>

                    <div className="player-score-details">
                      <strong className="leaderboard-player-points">
                        {player.xp.toLocaleString('fr-FR')} XP
                      </strong>
                      <small>Record : {player.bestScore.toLocaleString('fr-FR')}</small>
                    </div>

                    <Link
                      to={`/profile?id=${encodeURIComponent(player.user_id)}`}
                      className="lb-open-profile"
                      aria-label={`Voir le profil de ${player.username}`}
                    >
                      <ArrowUpRight size={18} />
                    </Link>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </section>

      <footer className="leaderboard-footer">
        <Sparkles size={15} />
        <span>MIMI WORLD — ARCADE COMMUNITY</span>
        <Sparkles size={15} />
      </footer>

      <style>{`
        .leaderboard-page {
          --lb-bg: #08060D;
          --lb-panel: #171020;
          --lb-panel-light: #21152E;
          --lb-purple: #A855F7;
          --lb-pink: #E879F9;
          --lb-text: #F7F0FF;
          --lb-muted: #B9A9C9;
          --lb-border: rgba(168,85,247,.22);

          position: relative;
          min-height: 100vh;
          overflow: hidden;
          padding: 45px 7% 55px;
          color: var(--lb-text);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 55%),
            radial-gradient(ellipse at 90% 50%, rgba(232,121,249,.07), transparent 45%),
            var(--lb-bg);
        }

        .leaderboard-page * { box-sizing: border-box; }

        .leaderboard-hero {
          position: relative;
          min-height: 390px;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 55px;
          border: 1px solid var(--lb-border);
          border-radius: 24px;
          background:
            radial-gradient(circle at 85% 30%,rgba(168,85,247,.2),transparent 40%),
            linear-gradient(120deg,#251632,#171020 65%,#100B19);
          box-shadow: 0 20px 55px rgba(0,0,0,.3);
        }

        .leaderboard-hero::before {
          content: '';
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(232,121,249,.1);
          border-radius: 17px;
          pointer-events: none;
        }

        .leaderboard-glow {
          position: absolute;
          width: 380px;
          height: 380px;
          right: 7%;
          background: rgba(168,85,247,.16);
          filter: blur(100px);
          border-radius: 50%;
        }

        .leaderboard-hero-content {
          position: relative;
          z-index: 2;
          max-width: 650px;
        }

        .leaderboard-eyebrow,
        .leaderboard-small-title {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--lb-pink);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .leaderboard-hero h1 {
          margin: 22px 0;
          color: var(--lb-text);
          font-size: clamp(42px,7vw,72px);
          line-height: .98;
          font-weight: 950;
          letter-spacing: -3px;
        }

        .leaderboard-hero h1 span {
          display: block;
          color: var(--lb-purple);
        }

        .leaderboard-hero p {
          color: var(--lb-muted);
          line-height: 1.8;
          max-width: 540px;
        }

        .leaderboard-play {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 20px;
          padding: 14px 19px;
          border: 1px solid rgba(232,121,249,.25);
          border-radius: 11px;
          color: white;
          background: linear-gradient(120deg,#A855F7,#7135B5);
          text-decoration: none;
          font-weight: 850;
          transition: .2s ease;
        }

        .leaderboard-play:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(168,85,247,.25);
        }

        .leaderboard-hero-decoration {
          position: absolute;
          right: 10%;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(168,85,247,.25);
        }

        .hero-sparkle {
          position: absolute;
          color: var(--lb-pink);
        }

        .sparkle-one { top: -10px; right: -15px; }
        .sparkle-two { bottom: 5px; left: -20px; }

        .leaderboard-hero-bottom {
          position: absolute;
          right: 30px;
          bottom: 20px;
          left: 30px;
          display: flex;
          justify-content: space-between;
          color: rgba(247,240,255,.5);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .leaderboard-content {
          position: relative;
          z-index: 1;
          margin-top: 55px;
        }

        .my-ranking {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-bottom: 45px;
          padding: 20px 23px;
          border: 1px solid rgba(168,85,247,.4);
          border-radius: 16px;
          background: linear-gradient(110deg,rgba(49,29,69,.85),rgba(23,16,32,.95));
        }

        .my-ranking-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 4px;
        }

        .my-ranking-info span,
        .my-ranking-position span {
          color: var(--lb-pink);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .my-ranking-info strong { font-size: 17px; }
        .my-ranking-info small { color: var(--lb-muted); }
        .my-ranking-position { text-align: right; }

        .my-ranking-position strong {
          display: block;
          color: var(--lb-pink);
          font-size: 28px;
        }

        .lb-avatar {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          overflow: hidden;
          border: 1px solid rgba(168,85,247,.5);
          border-radius: 14px;
          color: var(--lb-pink);
          background: linear-gradient(145deg,#46245F,#21152E);
          font-size: 19px;
          font-weight: 950;
        }

        .lb-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .lb-avatar-large {
          width: 82px;
          height: 82px;
          border-radius: 22px;
          font-size: 30px;
        }

        .leaderboard-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 30px;
        }

        .leaderboard-heading h2 {
          margin: 10px 0;
          color: var(--lb-text);
          font-size: clamp(26px,4vw,36px);
        }

        .leaderboard-heading p {
          color: var(--lb-muted);
          margin: 0;
        }

        .leaderboard-refresh,
        .leaderboard-state button {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 12px 16px;
          border: 1px solid var(--lb-border);
          border-radius: 11px;
          color: var(--lb-text);
          background: var(--lb-panel);
          cursor: pointer;
          font-weight: 750;
          transition: .2s ease;
        }

        .leaderboard-refresh:hover,
        .leaderboard-state button:hover {
          border-color: var(--lb-purple);
          background: var(--lb-panel-light);
          color: var(--lb-pink);
        }

        .leaderboard-refresh:disabled {
          opacity: .6;
          cursor: wait;
        }

        .refresh-spinning,
        .leaderboard-spin {
          animation: leaderboard-rotate 1s linear infinite;
        }

        .leaderboard-podium {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          align-items: end;
          gap: 18px;
        }

        .podium-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 28px 18px;
          border: 1px solid var(--lb-border);
          border-radius: 18px;
          background: linear-gradient(160deg,#281936,#151020);
          text-align: center;
          transition: .25s ease;
        }

        .podium-card:hover {
          transform: translateY(-5px);
          border-color: rgba(232,121,249,.5);
        }

        .podium-1 {
          order: 2;
          padding-top: 38px;
          border-color: rgba(232,121,249,.55);
          background:
            radial-gradient(circle at top,rgba(168,85,247,.2),transparent 65%),
            linear-gradient(160deg,#382148,#171020);
          box-shadow: 0 15px 40px rgba(0,0,0,.2);
        }

        .podium-2 { order: 1; }
        .podium-3 { order: 3; }

        .podium-rank {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #D7B5F5;
          font-weight: 900;
        }

        .podium-1 .podium-rank { color: var(--lb-pink); }
        .podium-3 .podium-rank { color: #C18AE8; }
        .podium-profile-link { margin-top: 20px; }

        .podium-card h3 {
          margin: 12px 0 5px;
          color: var(--lb-text);
          overflow-wrap: anywhere;
        }

        .podium-role {
          color: var(--lb-muted);
          font-size: 11px;
        }

        .podium-valorant {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 13px;
          color: var(--lb-muted);
          font-size: 11px;
        }

        .lb-rank-image {
          width: 27px;
          height: 27px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--lb-purple);
        }

        .lb-rank-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .podium-points {
          margin-top: 18px;
          color: var(--lb-text);
          font-size: 29px;
        }

        .podium-1 .podium-points { color: var(--lb-pink); }

        .podium-points-label {
          color: var(--lb-muted);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .podium-games {
          margin-top: 13px;
          color: var(--lb-muted);
          font-size: 12px;
        }

        .podium-best {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 12px;
          color: var(--lb-pink);
          font-size: 11px;
        }

        .podium-card>a:last-child {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 18px;
          color: var(--lb-pink);
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
        }

        .podium-card>a:last-child:hover { color: var(--lb-text); }
        .is-me { border-color: rgba(232,121,249,.65)!important; }

        .you-badge {
          margin-top: 9px;
          padding: 5px 9px;
          border-radius: 20px;
          color: #160D20;
          background: var(--lb-pink);
          font-size: 9px;
          font-weight: 950;
          letter-spacing: 1px;
        }

        .lb-level {
          width: 100%;
          max-width: 230px;
          margin-top: 13px;
          text-align: left;
        }

        .lb-level-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 7px;
        }

        .lb-level-top span {
          display: flex;
          align-items: center;
          gap: 5px;
          color: var(--lb-pink);
          font-size: 10px;
          font-weight: 950;
          letter-spacing: 1px;
        }

        .lb-level-top small {
          color: var(--lb-muted);
          font-size: 10px;
        }

        .lb-progress {
          height: 7px;
          overflow: hidden;
          border-radius: 20px;
          background: rgba(10,7,16,.9);
        }

        .lb-progress div {
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(90deg,var(--lb-purple),var(--lb-pink));
          transition: width .4s ease;
        }

        .lb-next-level {
          display: block;
          margin-top: 5px;
          color: var(--lb-muted);
          font-size: 9px;
        }

        .leaderboard-list { margin-top: 60px; }

        .leaderboard-list-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .leaderboard-list-heading h3 {
          margin: 10px 0 0;
          color: var(--lb-text);
          font-size: 23px;
        }

        .leaderboard-count {
          padding: 7px 11px;
          border: 1px solid var(--lb-border);
          border-radius: 30px;
          color: var(--lb-pink);
          background: rgba(168,85,247,.08);
          font-size: 11px;
          font-weight: 800;
        }

        .leaderboard-player {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 11px;
          padding: 15px 18px;
          border: 1px solid rgba(168,85,247,.16);
          border-radius: 13px;
          background: linear-gradient(110deg,rgba(37,25,51,.94),rgba(22,16,32,.9));
          transition: .2s ease;
        }

        .leaderboard-player:hover {
          border-color: rgba(168,85,247,.45);
          background: linear-gradient(110deg,#352044,#21152E);
          transform: translateX(3px);
        }

        .leaderboard-position {
          min-width: 35px;
          color: var(--lb-pink);
          font-weight: 950;
        }

        .position-1 { color: #E879F9; }
        .position-2 { color: #D7B5F5; }
        .position-3 { color: #B98AE8; }

        .leaderboard-player-info {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .leaderboard-player-info>strong {
          color: var(--lb-text);
          overflow-wrap: anywhere;
        }

        .leaderboard-player-info>span {
          color: var(--lb-muted);
          font-size: 11px;
        }

        .leaderboard-player-info .lb-level { margin-top: 5px; }

        .you-inline {
          color: var(--lb-pink)!important;
          font-size: 10px!important;
          font-weight: 900;
        }

        .lb-player-rank {
          display: flex;
          align-items: center;
          gap: 5px;
          color: var(--lb-muted);
          font-size: 10px;
          white-space: nowrap;
        }

        .lb-player-rank .lb-rank-image {
          width: 30px;
          height: 30px;
        }

        .player-score-details {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .leaderboard-player-points {
          color: var(--lb-pink);
          font-size: 13px;
          white-space: nowrap;
        }

        .player-score-details small {
          color: var(--lb-muted);
          font-size: 10px;
        }

        .lb-open-profile {
          display: grid;
          place-items: center;
          color: var(--lb-purple);
          transition: .2s ease;
        }

        .lb-open-profile:hover {
          color: var(--lb-pink);
          transform: translate(2px,-2px);
        }

        .leaderboard-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          min-height: 230px;
          padding: 25px;
          border: 1px solid var(--lb-border);
          border-radius: 18px;
          color: var(--lb-pink);
          background: linear-gradient(145deg,rgba(37,25,51,.9),rgba(22,16,32,.9));
          text-align: center;
        }

        .leaderboard-state h3 {
          margin: 0;
          color: var(--lb-text);
        }

        .leaderboard-state p { color: var(--lb-muted); }

        .leaderboard-state a {
          padding: 12px 17px;
          border-radius: 10px;
          color: white;
          background: linear-gradient(120deg,var(--lb-purple),#7135B5);
          text-decoration: none;
          font-weight: 850;
        }

        .leaderboard-state a:hover { filter: brightness(1.15); }

        .leaderboard-footer {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 75px;
          color: rgba(232,121,249,.75);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        @keyframes leaderboard-rotate {
          to { transform: rotate(360deg); }
        }

        @media(max-width:900px) {
          .lb-player-rank { display: none; }
        }

        @media(max-width:750px) {
          .leaderboard-page { padding: 25px 5% 50px; }
          .leaderboard-hero { min-height: 370px; padding: 35px 25px 55px; }

          .leaderboard-hero-decoration {
            right: -25px;
            bottom: 35px;
            top: auto;
            transform: none;
          }

          .leaderboard-hero-decoration>svg:first-child {
            width: 90px;
            height: 90px;
          }

          .leaderboard-podium { grid-template-columns: 1fr; }
          .podium-1,.podium-2,.podium-3 { order: initial; }

          .leaderboard-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .leaderboard-hero-bottom {
            right: 20px;
            left: 20px;
            font-size: 8px;
          }
        }

        @media(max-width:520px) {
          .leaderboard-player { gap: 8px; padding: 12px 9px; }
          .leaderboard-position { min-width: 25px; font-size: 12px; }
          .leaderboard-player .lb-avatar { width: 36px; height: 36px; }
          .leaderboard-player-info .lb-level { max-width: 130px; }
          .player-score-details { display: none; }
          .leaderboard-hero h1 { letter-spacing: -2px; }
          .my-ranking { padding: 15px; gap: 10px; }
          .lb-next-level { font-size: 8px; }
        }

        @media(prefers-reduced-motion:reduce) {
          .leaderboard-page *,.leaderboard-page *::before,.leaderboard-page *::after {
            animation-duration: .01ms!important;
            transition-duration: .01ms!important;
          }
        }
      `}</style>
    </main>
  )
}
