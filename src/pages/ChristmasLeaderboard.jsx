
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Snowflake,
  Trophy,
  Crown,
  Medal,
  ArrowLeft,
  RefreshCw,
  Gift,
  Target,
  Users,
  Sparkles
} from 'lucide-react'

import './ChristmasLeaderboard.css'

export default function ChristmasLeaderboard() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdate, setLastUpdate] = useState(null)

  const year = new Date().getMonth() >= 10
    ? new Date().getFullYear()
    : new Date().getFullYear() + 1

  async function loadRanking() {
    setLoading(true)
    setError('')

    try {
      const { data, error: progressError } = await supabase
        .from('christmas_progress')
        .select('user_id, points, opened_days, completed_challenges')
        .eq('year', year)
        .order('points', { ascending: false })

      if (progressError) throw progressError

      const ids = [...new Set((data || []).map(p => p.user_id))]
      let profiles = []

      if (ids.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, username')
          .in('id', ids)

        if (profileError) throw profileError
        profiles = profileData || []
      }

      const result = (data || []).map(player => {
        const profile = profiles.find(p => p.id === player.user_id)

        return {
          ...player,
          username: profile?.username || 'Joueur',
          gifts: player.opened_days?.length || 0,
          challenges: player.completed_challenges?.length || 0
        }
      })

      result.sort((a, b) => b.points - a.points)

      setPlayers(result)
      setLastUpdate(new Date())
    } catch (err) {
      console.error('Erreur classement Noël :', err)
      setError(err.message || 'Impossible de charger le classement.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRanking()
  }, [year])

  const totalPoints = players.reduce((sum, p) => sum + (p.points || 0), 0)
  const totalGifts = players.reduce((sum, p) => sum + p.gifts, 0)
  const totalChallenges = players.reduce((sum, p) => sum + p.challenges, 0)

  const podium = [
    { position: 2, player: players[1], className: 'silver', icon: Medal },
    { position: 1, player: players[0], className: 'gold', icon: Crown },
    { position: 3, player: players[2], className: 'bronze', icon: Medal }
  ]

  return (
    <main className="christmas-ranking">
      <div className="cr-background">
        <div className="cr-orb cr-orb-one" />
        <div className="cr-orb cr-orb-two" />
        <div className="cr-snowflake cr-snowflake-one">❄</div>
        <div className="cr-snowflake cr-snowflake-two">✦</div>
        <div className="cr-snowflake cr-snowflake-three">❄</div>
      </div>

      <div className="cr-container">
        <Link to="/christmas" className="cr-back">
          <ArrowLeft size={17} />
          Retour au calendrier
        </Link>

        <header className="cr-header">
          <div className="cr-eyebrow">
            <Snowflake size={15} />
            MIMI WORLD · WINTER EVENT {year}
          </div>

          <h1>
            CLASSEMENT
            <span> DE NOËL</span>
          </h1>

          <p>
            Chaque cadeau ouvert et chaque défi terminé
            te rapproche du sommet.
          </p>

          <div className="cr-header-line">
            <span />
            <Snowflake size={17} />
            <span />
          </div>
        </header>

        <section className="cr-stats">
          <div className="cr-stat">
            <div className="cr-stat-icon"><Users size={20} /></div>
            <div>
              <span>Participants</span>
              <strong>{players.length}</strong>
            </div>
          </div>

          <div className="cr-stat">
            <div className="cr-stat-icon"><Trophy size={20} /></div>
            <div>
              <span>Points distribués</span>
              <strong>{totalPoints}</strong>
            </div>
          </div>

          <div className="cr-stat">
            <div className="cr-stat-icon"><Gift size={20} /></div>
            <div>
              <span>Cadeaux ouverts</span>
              <strong>{totalGifts}</strong>
            </div>
          </div>

          <div className="cr-stat">
            <div className="cr-stat-icon"><Target size={20} /></div>
            <div>
              <span>Défis terminés</span>
              <strong>{totalChallenges}</strong>
            </div>
          </div>
        </section>

        <section className="cr-board">
          <div className="cr-board-heading">
            <div>
              <span className="cr-section-label">✦ WINTER CHAMPIONS ✦</span>
              <h2>Le podium</h2>
            </div>

            <button
              className="cr-refresh"
              onClick={loadRanking}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'cr-spin' : ''} />
              Actualiser
            </button>
          </div>

          {loading ? (
            <div className="cr-message">
              <RefreshCw className="cr-spin" size={27} />
              <p>Chargement du classement...</p>
            </div>
          ) : error ? (
            <div className="cr-message cr-error">
              <Snowflake size={30} />
              <h3>Oups, une erreur est survenue</h3>
              <p>{error}</p>
              <button onClick={loadRanking}>Réessayer</button>
            </div>
          ) : players.length === 0 ? (
            <div className="cr-message">
              <Sparkles size={35} />
              <h3>Le classement est vide</h3>
              <p>
                Les premiers joueurs apparaîtront ici après leurs
                premières activités de Noël.
              </p>
              <Link to="/christmas">Découvrir le calendrier</Link>
            </div>
          ) : (
            <>
              <div className="cr-podium">
                {podium.map(({ position, player, className, icon: Icon }) => {
                  if (!player) {
                    return (
                      <div
                        className={`cr-podium-card ${className} cr-empty-podium`}
                        key={position}
                      >
                        <span className="cr-podium-number">#{position}</span>
                        <div className="cr-podium-avatar">?</div>
                        <strong>À déterminer</strong>
                        <span>En attente d'un joueur</span>
                      </div>
                    )
                  }

                  return (
                    <div className={`cr-podium-card ${className}`} key={position}>
                      <div className="cr-podium-medal">
                        <Icon size={24} />
                      </div>

                      <div className="cr-podium-avatar">
                        {player.username.charAt(0).toUpperCase()}
                      </div>

                      <span className="cr-podium-number">#{position}</span>
                      <strong>{player.username}</strong>
                      <span className="cr-podium-points">
                        {player.points} points
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="cr-list-heading">
                <h3>Classement complet</h3>
                <span>{players.length} joueurs</span>
              </div>

              <div className="cr-player-list">
                {players.map((player, index) => (
                  <article className="cr-player" key={player.user_id}>
                    <div className={`cr-player-position ${index < 3 ? `cr-position-${index + 1}` : ''}`}>
                      {index + 1}
                    </div>

                    <div className="cr-player-avatar">
                      {player.username.charAt(0).toUpperCase()}
                    </div>

                    <div className="cr-player-info">
                      <strong>{player.username}</strong>
                      <span>
                        <Gift size={12} /> {player.gifts} cadeaux
                        <span className="cr-dot">·</span>
                        <Target size={12} /> {player.challenges} défis
                      </span>
                    </div>

                    <div className="cr-player-score">
                      <strong>{player.points}</strong>
                      <span>POINTS</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {lastUpdate && (
            <p className="cr-last-update">
              Dernière actualisation : {lastUpdate.toLocaleTimeString('fr-FR')}
            </p>
          )}
        </section>

        <footer className="cr-footer">
          <Snowflake size={16} />
          <span>MIMI WORLD · CHRISTMAS EVENT</span>
          <Snowflake size={16} />
        </footer>
      </div>
    </main>
  )
}
