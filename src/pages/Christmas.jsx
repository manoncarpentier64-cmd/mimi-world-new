
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Snowflake, Gift, CalendarDays, Gamepad2, Trophy,
  Users, Sparkles, ArrowRight, LockKeyhole,
  Check, Star, Crown, X, PartyPopper,
  Target, Heart, Zap, UserRound, RefreshCw
} from 'lucide-react'

const activities = [
  {
    icon: Gift,
    number: '01',
    title: 'Cadeaux mystères',
    description: 'Ouvre tes cadeaux quotidiens et découvre tes surprises.',
    link: '#calendrier'
  },
  {
    icon: Gamepad2,
    number: '02',
    title: 'Gaming hivernal',
    description: 'Participe aux jeux et activités de Mimi World.',
    link: '/arcade'
  },
  {
    icon: Trophy,
    number: '03',
    title: 'Défis de Noël',
    description: 'Relève les défis et progresse dans ton aventure.',
    link: '#defis'
  },
  {
    icon: Users,
    number: '04',
    title: 'Soirées communautaires',
    description: 'Retrouve les membres pour des moments ensemble.',
    link: '/community/soirees'
  }
]

const surprises = [
  { title: 'Bienvenue dans le calendrier !', description: 'La magie de Noël commence ici. Prépare-toi pour 24 jours de surprises.', type: 'Message spécial', icon: Sparkles },
  { title: 'Défi Valorant', description: 'Joue une partie personnalisée avec les membres de Mimi World.', type: 'Défi gaming', icon: Target },
  { title: 'Pause hivernale', description: 'Partage ton jeu préféré du moment avec la communauté.', type: 'Défi communauté', icon: Heart },
  { title: 'Journée arcade', description: 'Va découvrir les mini-jeux dans la salle Arcade.', type: 'Mini-jeu', icon: Gamepad2 },
  { title: 'Le cadeau bleu', description: 'Fais découvrir Mimi World à un ami.', type: 'Mission', icon: Gift },
  { title: 'Quiz de Noël', description: 'Teste tes connaissances sur Noël et la culture gaming.', type: 'Quiz', icon: Star },
  { title: 'Défi du jour', description: 'Partage ton meilleur souvenir gaming de cette année.', type: 'Défi communauté', icon: Users },
  { title: 'Soirée communautaire', description: 'Retrouve les membres pour une activité ensemble.', type: 'Événement', icon: PartyPopper },
  { title: 'Mystère hivernal', description: 'Quel est ton agent Valorant préféré ?', type: 'Question', icon: Snowflake },
  { title: 'Mission arcade', description: 'Essaie un nouveau mini-jeu sur le site.', type: 'Mini-jeu', icon: Gamepad2 },
  { title: 'Esprit d’équipe', description: 'Propose une partie avec les membres de Mimi World.', type: 'Mission', icon: Users },
  { title: 'La journée des champions', description: 'Consulte le classement des joueurs.', type: 'Classement', icon: Trophy },
  { title: 'Cadeau surprise', description: 'Une petite surprise hivernale pour ta journée.', type: 'Surprise', icon: Gift },
  { title: 'Défi de précision', description: 'Partage ton agent et ton rôle préféré sur Valorant.', type: 'Défi gaming', icon: Target },
  { title: 'Journée anime', description: 'Partage ton anime préféré avec les membres.', type: 'Communauté', icon: Star },
  { title: 'Le grand quiz', description: 'Prépare-toi à tester tes connaissances gaming.', type: 'Quiz', icon: Zap },
  { title: 'Mission collective', description: 'Propose une activité à la communauté.', type: 'Mission', icon: Users },
  { title: 'Souvenir de l’année', description: 'Raconte ton meilleur moment avec Mimi World.', type: 'Communauté', icon: Heart },
  { title: 'Défi arcade', description: 'Va chercher un nouveau record dans les arcades.', type: 'Mini-jeu', icon: Gamepad2 },
  { title: 'Soirée d’hiver', description: 'Découvre les prochains rendez-vous communautaires.', type: 'Événement', icon: PartyPopper },
  { title: 'Le cadeau mystère', description: 'Une nouvelle surprise t’attend.', type: 'Surprise', icon: Gift },
  { title: 'Dernier défi', description: 'Participe à une dernière activité avant Noël.', type: 'Défi spécial', icon: Star },
  { title: 'Presque Noël !', description: 'Laisse un petit message pour la communauté.', type: 'Message spécial', icon: Heart },
  { title: 'Joyeux Noël Mimi World !', description: 'Merci de faire partie de cette aventure. Profite de cette journée spéciale !', type: 'Final de Noël', icon: Crown }
]

const dailyChallenges = [
  'Joue à un mini-jeu dans les arcades.',
  'Partage ton agent Valorant préféré.',
  'Propose une partie avec la communauté.',
  'Découvre une nouvelle page de Mimi World.',
  'Partage ton meilleur souvenir gaming.',
  'Participe à une discussion communautaire.',
  'Consulte le classement des joueurs.'
]

function getEventYear() {
  const now = new Date()
  return now.getMonth() >= 10
    ? now.getFullYear()
    : now.getFullYear() + 1
}

function getUnlockedDay(year) {
  const now = new Date()

  if (now.getFullYear() !== year || now.getMonth() !== 11) {
    return 0
  }

  return Math.min(24, now.getDate())
}

export default function Christmas() {
  const year = useMemo(() => getEventYear(), [])

  const [user, setUser] = useState(null)
  const [opened, setOpened] = useState([])
  const [completedChallenges, setCompletedChallenges] = useState([])
  const [selectedDay, setSelectedDay] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [snow] = useState(true)

  const today = new Date()
  const unlockedDay = getUnlockedDay(year)
  const challengeDay = today.getDate()
  const isDecember =
    today.getMonth() === 11 && today.getFullYear() === year

  const challengeDone = completedChallenges.includes(challengeDay)
  const challenge =
    dailyChallenges[
      (challengeDay - 1 + dailyChallenges.length) % dailyChallenges.length
    ]

  const points = opened.length * 10 + completedChallenges.length * 5
  const progress = Math.round((opened.length / 24) * 100)

  useEffect(() => {
    let active = true

    async function loadProgress() {
      setLoading(true)
      setError('')

      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (!active) return

      if (authError || !authData?.user) {
        setUser(null)
        setOpened([])
        setCompletedChallenges([])
        setLoading(false)
        return
      }

      setUser(authData.user)

      const { data, error: fetchError } = await supabase
        .from('christmas_progress')
        .select('opened_days, completed_challenges')
        .eq('user_id', authData.user.id)
        .eq('year', year)
        .maybeSingle()

      if (!active) return

      if (fetchError) {
        setError(
          'Impossible de charger ta progression. Vérifie les paramètres Supabase.'
        )
      } else {
        setOpened(
          Array.isArray(data?.opened_days) ? data.opened_days : []
        )

        setCompletedChallenges(
          Array.isArray(data?.completed_challenges)
            ? data.completed_challenges
            : []
        )
      }

      setLoading(false)
    }

    loadProgress()

    return () => {
      active = false
    }
  }, [year])

  async function saveProgress(nextOpened, nextChallenges) {
    if (!user) {
      setError('Connecte-toi pour sauvegarder ta progression de Noël.')
      return false
    }

    setSaving(true)
    setError('')

    const nextPoints =
      nextOpened.length * 10 + nextChallenges.length * 5

    const { error: saveError } = await supabase
      .from('christmas_progress')
      .upsert(
        {
          user_id: user.id,
          year,
          opened_days: nextOpened,
          completed_challenges: nextChallenges,
          points: nextPoints,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: 'user_id,year'
        }
      )

    setSaving(false)

    if (saveError) {
      setError(`Sauvegarde impossible : ${saveError.message}`)
      return false
    }

    setOpened(nextOpened)
    setCompletedChallenges(nextChallenges)

    return true
  }

  async function openGift(day) {
    if (!user) {
      setError('Connecte-toi pour ouvrir et enregistrer tes cadeaux.')
      return
    }

    if (day > unlockedDay || saving) return

    if (opened.includes(day)) {
      setSelectedDay(day)
      return
    }

    const nextOpened = [...opened, day]
    const saved = await saveProgress(
      nextOpened,
      completedChallenges
    )

    if (saved) setSelectedDay(day)
  }

  async function completeChallenge() {
    if (!user) {
      setError('Connecte-toi pour valider ton défi.')
      return
    }

    if (!isDecember || challengeDone || saving) return

    const nextChallenges = [
      ...completedChallenges,
      challengeDay
    ]

    await saveProgress(opened, nextChallenges)
  }

  const SelectedIcon = selectedDay
    ? surprises[selectedDay - 1].icon
    : Gift

  return (
    <main className="christmas-page">

      {/* HERO */}

      <section className="winter-hero">
        <div className="winter-orb winter-orb-one" />
        <div className="winter-orb winter-orb-two" />

        {snow && (
          <div className="winter-snow" aria-hidden="true">
            {Array.from({ length: 22 }).map((_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 37) % 100}%`,
                  animationDelay: `${(i % 8) * -1.5}s`,
                  animationDuration: `${7 + (i % 5)}s`
                }}
              >
                ❄
              </span>
            ))}
          </div>
        )}

        <div className="winter-hero-content">
          <div className="winter-eyebrow">
            <Snowflake size={15} />
            MIMI WORLD PRESENTS
          </div>

          <h1>
            THE MAGIC
            <span>OF CHRISTMAS</span>
          </h1>

          <p>
            24 jours de surprises, de défis et de moments
            inoubliables avec toute la communauté Mimi World.
          </p>

          <div className="winter-hero-actions">
            <a href="#calendrier" className="winter-primary">
              Découvrir le calendrier <ArrowRight size={17} />
            </a>

            <Link to="/arcade" className="winter-outline">
              <Gamepad2 size={17} /> Jouer
            </Link>
          </div>

          <div className="winter-hero-info">
            <span><Gift size={15} /> 24 surprises</span>
            <span><Trophy size={15} /> Défis gaming</span>
            <span><Users size={15} /> Communauté</span>
          </div>
        </div>

        <div className="winter-hero-art">
          <Snowflake size={190} strokeWidth={0.65} />
          <Gift size={95} strokeWidth={0.8} />
          <div className="winter-art-caption">
            WINTER EVENT {year}
          </div>
        </div>
      </section>

      {error && (
        <div className="winter-error">
          {error}
          <button
            onClick={() => setError('')}
            aria-label="Fermer"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* PROGRESSION */}

      <section className="winter-progress-section">
        <div className="winter-progress-heading">
          <div>
            <span className="winter-kicker">TON AVENTURE</span>
            <h2>Ta progression de Noël</h2>
          </div>

          <div className="winter-progress-count">
            <strong>{opened.length}</strong>
            <span> / 24 cadeaux</span>
          </div>
        </div>

        <div className="winter-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        <div className="winter-progress-bottom">
          <span>{progress}% terminé</span>
          <span>{24 - opened.length} surprises à découvrir</span>
        </div>

        <div className="winter-account-status">
          {loading ? (
            <>
              <RefreshCw size={15} className="winter-spin" />
              Chargement de ta progression...
            </>
          ) : user ? (
            <>
              <UserRound size={15} />
              Progression enregistrée sur ton compte
              <strong>+ {points} points</strong>
            </>
          ) : (
            <>
              <UserRound size={15} />
              <Link to="/login">Connecte-toi</Link>
              pour sauvegarder tes cadeaux et tes points.
            </>
          )}
        </div>
      </section>

      {/* CALENDRIER */}

      <section className="winter-calendar-section" id="calendrier">
        <div className="winter-section-heading">
          <div>
            <span className="winter-kicker">
              01 — DAILY SURPRISES
            </span>
            <h2>Le calendrier de l'Avent</h2>
            <p>
              Chaque jour, une nouvelle surprise t'attend.
              Les cases se débloquent au fil du mois de décembre.
            </p>
          </div>

          <div className="winter-calendar-date">
            <CalendarDays size={20} />
            <span>DÉCEMBRE {year}</span>
          </div>
        </div>

        <div className="winter-calendar-grid">
          {surprises.map((surprise, index) => {
            const day = index + 1
            const isUnlocked = day <= unlockedDay
            const isOpened = opened.includes(day)

            return (
              <button
                key={day}
                className={`winter-day ${
                  isOpened ? 'is-opened' : ''
                } ${!isUnlocked ? 'is-locked' : ''}`}
                onClick={() => openGift(day)}
                disabled={!isUnlocked || loading || saving}
                aria-label={`Jour ${day}${
                  isUnlocked ? ', ouvrir le cadeau' : ', verrouillé'
                }`}
              >
                <span className="winter-day-number">
                  {String(day).padStart(2, '0')}
                </span>

                {isOpened ? (
                  <Check className="winter-day-icon" size={27} />
                ) : isUnlocked ? (
                  <Gift className="winter-day-icon" size={27} />
                ) : (
                  <LockKeyhole
                    className="winter-day-icon"
                    size={23}
                  />
                )}

                <span className="winter-day-label">
                  {isOpened
                    ? 'Découvert'
                    : isUnlocked
                      ? 'Ouvrir'
                      : 'Verrouillé'}
                </span>

                {isUnlocked && !isOpened && (
                  <span className="winter-day-shine" />
                )}
              </button>
            )
          })}
        </div>

        <div className="winter-calendar-note">
          <LockKeyhole size={16} />
          <span>
            Les cases futures restent verrouillées jusqu'à leur date.
          </span>
        </div>
      </section>

      {/* DÉFI DU JOUR */}

      <section className="winter-challenge" id="defis">
        <div className="winter-challenge-icon">
          <Target size={34} />
        </div>

        <div className="winter-challenge-content">
          <span className="winter-kicker">
            02 — CHALLENGE OF THE DAY
          </span>
          <h2>Le défi du jour</h2>
          <p>{challenge}</p>

          <span className="winter-challenge-caption">
            {isDecember
              ? 'Un nouveau défi à découvrir chaque jour.'
              : 'Les défis quotidiens seront disponibles en décembre.'}
          </span>
        </div>

        <button
          className={`winter-challenge-button ${
            challengeDone ? 'done' : ''
          }`}
          onClick={completeChallenge}
          disabled={
            !isDecember ||
            challengeDone ||
            saving ||
            loading
          }
        >
          {challengeDone ? (
            <><Check size={17} /> Défi validé</>
          ) : saving ? (
            'Sauvegarde...'
          ) : (
            <>J'ai relevé le défi <ArrowRight size={17} /></>
          )}
        </button>
      </section>

      {/* ACTIVITÉS */}

      <section className="winter-activities">
        <div className="winter-section-heading">
          <div>
            <span className="winter-kicker">
              03 — EXPLORE MIMI WORLD
            </span>
            <h2>Les activités hivernales</h2>
            <p>
              Il y a toujours quelque chose à faire dans Mimi World.
            </p>
          </div>
        </div>

        <div className="winter-activity-grid">
          {activities.map(activity => {
            const Icon = activity.icon

            const content = (
              <>
                <div className="winter-activity-top">
                  <div className="winter-activity-icon">
                    <Icon size={25} />
                  </div>
                  <span>{activity.number}</span>
                </div>

                <h3>{activity.title}</h3>
                <p>{activity.description}</p>

                <div className="winter-activity-link">
                  Découvrir <ArrowRight size={16} />
                </div>
              </>
            )

            return activity.link.startsWith('/') ? (
              <Link
                to={activity.link}
                className="winter-activity-card"
                key={activity.number}
              >
                {content}
              </Link>
            ) : (
              <a
                href={activity.link}
                className="winter-activity-card"
                key={activity.number}
              >
                {content}
              </a>
            )
          })}
        </div>
      </section>

      {/* LIENS COMMUNAUTÉ */}

      <section className="winter-quick-links">
        <div>
          <span className="winter-kicker">
            04 — JOIN THE FUN
          </span>
          <h2>La magie se partage ensemble.</h2>
          <p>
            Retrouve les membres et participe aux activités
            de la communauté.
          </p>
        </div>

        <div className="winter-quick-buttons">
          <Link to="/community">
            <Users size={17} /> Communauté
          </Link>

          <Link to="/community/soirees">
            <PartyPopper size={17} /> Soirées
          </Link>

          <Link to="/leaderboard">
            <Trophy size={17} /> Classement
          </Link>
        </div>
      </section>

      {/* FIN */}

      <section className="winter-finale">
        <div className="winter-finale-snow">
          <Snowflake size={28} />
        </div>

        <span className="winter-kicker">
          MIMI WORLD WINTER EVENT {year}
        </span>

        <h2>Make this winter magical.</h2>

        <p>
          Une communauté, des souvenirs et 24 jours de magie.
        </p>

        <a href="#calendrier">
          Retourner au calendrier <ArrowRight size={16} />
        </a>
      </section>

      {/* MODALE CADEAU */}

      {selectedDay && (
        <div
          className="winter-modal-backdrop"
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="winter-modal"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              className="winter-modal-close"
              onClick={() => setSelectedDay(null)}
              aria-label="Fermer"
            >
              <X size={20} />
            </button>

            <div className="winter-modal-icon">
              <SelectedIcon size={43} />
            </div>

            <span className="winter-kicker">
              MIMI WORLD • JOUR {selectedDay}
            </span>

            <h2>{surprises[selectedDay - 1].title}</h2>

            <p>{surprises[selectedDay - 1].description}</p>

            <div className="winter-modal-type">
              <Sparkles size={15} />
              {surprises[selectedDay - 1].type}
            </div>

            <button
              className="winter-modal-button"
              onClick={() => setSelectedDay(null)}
            >
              Super ! <Check size={17} />
            </button>
          </div>
        </div>
      )}

      {/* DESIGN DE NOËL */}

      <style>{`

        .christmas-page {
          --winter-night: #101B32;
          --winter-deep: #091426;
          --winter-panel: #172641;
          --winter-panel-light: #20314C;
          --winter-red: #A52D3A;
          --winter-red-dark: #76212D;
          --winter-red-light: #C94854;
          --winter-gold: #D6AD59;
          --winter-gold-light: #E8C879;
          --winter-ivory: #F4EFE4;
          --winter-muted: #C0B9AE;
          --winter-text: #E8E1D5;

          min-height: 100vh;
          padding: 38px 6% 90px;
          color: var(--winter-ivory);
          overflow: hidden;
          background:
            radial-gradient(ellipse at 10% 5%, rgba(165,45,58,.2), transparent 38%),
            radial-gradient(ellipse at 90% 45%, rgba(214,173,89,.1), transparent 38%),
            linear-gradient(180deg, #091426, #101B32 55%, #091426) !important;
        }

        .christmas-page * {
          box-sizing: border-box;
        }

        .winter-hero {
          position: relative;
          min-height: 450px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          overflow: hidden;
          padding: 55px 6%;
          border: 1px solid rgba(214,173,89,.55);
          border-radius: 27px;
          background:
            radial-gradient(ellipse at 85% 45%, rgba(214,173,89,.2), transparent 42%),
            radial-gradient(ellipse at 10% 90%, rgba(165,45,58,.3), transparent 45%),
            linear-gradient(115deg,#76212D 0%,#321D30 38%,#101B32 100%) !important;
          box-shadow: 0 18px 60px rgba(0,0,0,.25);
        }

        .winter-hero-content {
          position: relative;
          z-index: 2;
          max-width: 610px;
        }

        .winter-eyebrow,
        .winter-kicker {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--winter-gold-light);
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 2.8px;
        }

        .winter-hero h1 {
          margin: 22px 0 18px;
          color: var(--winter-ivory);
          font-size: clamp(43px,6.7vw,78px);
          line-height: .96;
          letter-spacing: -3px;
          font-weight: 950;
        }

        .winter-hero h1 span {
          display: block;
          color: var(--winter-gold-light);
          text-shadow: 0 0 35px rgba(214,173,89,.3);
        }

        .winter-hero-content > p {
          max-width: 480px;
          color: var(--winter-muted);
          font-size: 14px;
          line-height: 1.9;
        }

        .winter-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 27px;
        }

        .winter-primary,
        .winter-outline {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 14px 18px;
          border-radius: 10px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 850;
          transition: .2s;
        }

        .winter-primary {
          color: var(--winter-ivory);
          background: linear-gradient(110deg,#BD3545,#76212D);
          border: 1px solid var(--winter-gold);
          box-shadow: 0 7px 22px rgba(165,45,58,.3);
        }

        .winter-primary:hover {
          background: #C94854;
          transform: translateY(-2px);
        }

        .winter-outline {
          color: var(--winter-ivory);
          border: 1px solid rgba(214,173,89,.5);
          background: rgba(9,20,38,.45);
        }

        .winter-outline:hover {
          background: rgba(165,45,58,.3);
          border-color: var(--winter-gold);
        }

        .winter-hero-info {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin-top: 35px;
        }

        .winter-hero-info span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--winter-muted);
          font-size: 11px;
        }

        .winter-hero-info svg {
          color: var(--winter-gold);
        }

        .winter-hero-art {
          position: relative;
          z-index: 1;
          width: 290px;
          height: 290px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(214,173,89,.75);
        }

        .winter-hero-art > svg:first-child {
          position: absolute;
          width: 245px;
          height: 245px;
          animation: winter-rotate 40s linear infinite;
          filter: drop-shadow(0 0 25px rgba(214,173,89,.2));
        }

        .winter-hero-art > svg:nth-child(2) {
          position: relative;
          color: var(--winter-gold);
          filter: drop-shadow(0 0 24px rgba(165,45,58,.4));
          animation: winter-float 4s ease-in-out infinite;
        }

        .winter-art-caption {
          position: absolute;
          bottom: 8px;
          color: var(--winter-gold);
          font-size: 10px;
          letter-spacing: 4px;
          font-weight: 900;
        }

        .winter-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }

        .winter-orb-one {
          width: 250px;
          height: 250px;
          top: -100px;
          right: 25%;
          background: rgba(165,45,58,.35);
        }

        .winter-orb-two {
          width: 200px;
          height: 200px;
          bottom: -120px;
          left: 20%;
          background: rgba(214,173,89,.18);
        }

        .winter-snow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .winter-snow span {
          position: absolute;
          top: -30px;
          color: rgba(244,239,228,.65);
          font-size: 13px;
          animation: winter-fall linear infinite;
        }

        @keyframes winter-fall {
          to { transform: translateY(520px) rotate(180deg); }
        }

        @keyframes winter-float {
          50% { transform: translateY(-12px); }
        }

        @keyframes winter-rotate {
          to { transform: rotate(360deg); }
        }

        .winter-error {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-top: 18px;
          padding: 13px 16px;
          border: 1px solid rgba(165,45,58,.6);
          border-radius: 10px;
          background: rgba(165,45,58,.25);
          color: #F4D6D6;
          font-size: 12px;
        }

        .winter-error button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }

        .winter-progress-section {
          margin-top: 28px;
          padding: 27px 30px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 18px;
          background: linear-gradient(120deg,#512A35,#172641 75%);
          box-shadow: 0 12px 35px rgba(0,0,0,.2);
        }

        .winter-progress-heading,
        .winter-progress-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .winter-progress-heading h2 {
          margin: 7px 0 0;
          color: var(--winter-ivory);
          font-size: 21px;
        }

        .winter-progress-count {
          color: var(--winter-muted);
          font-size: 12px;
        }

        .winter-progress-count strong {
          color: var(--winter-gold-light);
          font-size: 26px;
        }

        .winter-progress-track {
          height: 9px;
          margin-top: 22px;
          overflow: hidden;
          border-radius: 20px;
          background: #091426;
        }

        .winter-progress-track > div {
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(90deg,#76212D,#BD3545,#D6AD59);
          box-shadow: 0 0 15px rgba(214,173,89,.3);
          transition: width .4s;
        }

        .winter-progress-bottom {
          margin-top: 10px;
          color: #C0B9AE;
          font-size: 10px;
        }

        .winter-account-status {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 16px;
          color: var(--winter-muted);
          font-size: 11px;
        }

        .winter-account-status strong {
          margin-left: auto;
          color: var(--winter-gold-light);
        }

        .winter-account-status a {
          color: var(--winter-gold-light);
        }

        .winter-spin {
          animation: winter-rotate 2s linear infinite;
        }

        .winter-calendar-section,
        .winter-activities {
          margin-top: 78px;
          scroll-margin-top: 100px;
        }

        .winter-section-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 27px;
        }

        .winter-section-heading h2 {
          margin: 10px 0 8px;
          color: var(--winter-ivory);
          font-size: clamp(25px,4vw,35px);
          letter-spacing: -.8px;
        }

        .winter-section-heading p {
          max-width: 650px;
          margin: 0;
          color: var(--winter-muted);
          font-size: 13px;
          line-height: 1.8;
        }

        .winter-calendar-date {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          border: 1px solid rgba(214,173,89,.45);
          border-radius: 10px;
          color: var(--winter-gold-light);
          background: rgba(165,45,58,.16);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          white-space: nowrap;
        }

        .winter-calendar-grid {
          display: grid;
          grid-template-columns: repeat(6,minmax(0,1fr));
          gap: 13px;
        }

        .winter-day {
          position: relative;
          min-height: 126px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          overflow: hidden;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 15px;
          color: var(--winter-ivory);
          background: linear-gradient(145deg,#512A35,#172641);
          cursor: pointer;
          transition: .22s;
        }

        .winter-day:not(:disabled):hover {
          transform: translateY(-5px);
          border-color: var(--winter-gold);
          box-shadow: 0 9px 28px rgba(165,45,58,.3);
        }

        .winter-day-number {
          position: absolute;
          top: 10px;
          left: 12px;
          color: var(--winter-gold-light);
          font-size: 11px;
          font-weight: 900;
        }

        .winter-day-icon {
          color: var(--winter-gold);
          filter: drop-shadow(0 0 9px rgba(214,173,89,.3));
        }

        .winter-day-label {
          color: var(--winter-ivory);
          font-size: 10px;
          font-weight: 750;
        }

        .winter-day.is-opened {
          border-color: var(--winter-gold);
          color: var(--winter-ivory);
          background: linear-gradient(145deg,#A52D3A,#512A35);
        }

        .winter-day.is-opened .winter-day-number,
        .winter-day.is-opened .winter-day-icon {
          color: var(--winter-gold-light);
        }

        .winter-day.is-locked {
          opacity: .48;
          cursor: not-allowed;
          background: linear-gradient(145deg,#172641,#091426);
        }

        .winter-day-shine {
          position: absolute;
          top: -40%;
          left: -100%;
          width: 45%;
          height: 180%;
          transform: rotate(25deg);
          background: rgba(244,239,228,.08);
          animation: winter-shine 5s ease-in-out infinite;
        }

        @keyframes winter-shine {
          30%,100% { left: 150%; }
        }

        .winter-calendar-note {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 17px;
          color: var(--winter-muted);
          font-size: 11px;
        }

        .winter-challenge {
          display: flex;
          align-items: center;
          gap: 22px;
          margin-top: 70px;
          padding: 27px;
          border: 1px solid rgba(214,173,89,.45);
          border-radius: 19px;
          background: linear-gradient(110deg,#512A35,#172641);
          scroll-margin-top: 100px;
        }

        .winter-challenge-icon,
        .winter-activity-icon {
          width: 57px;
          height: 57px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 15px;
          color: var(--winter-gold-light);
          background: rgba(165,45,58,.28);
          border: 1px solid rgba(214,173,89,.35);
        }

        .winter-challenge-content {
          flex: 1;
        }

        .winter-challenge-content h2 {
          margin: 7px 0;
          color: var(--winter-ivory);
          font-size: 22px;
        }

        .winter-challenge-content p {
          margin: 0;
          color: var(--winter-ivory);
          font-size: 13px;
        }

        .winter-challenge-caption {
          display: block;
          margin-top: 7px;
          color: var(--winter-muted);
          font-size: 10px;
        }

        .winter-challenge-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 17px;
          border: 1px solid var(--winter-gold);
          border-radius: 10px;
          color: var(--winter-ivory);
          background: linear-gradient(110deg,#BD3545,#76212D);
          font-size: 11px;
          font-weight: 850;
          cursor: pointer;
          white-space: nowrap;
          transition: .2s;
        }

        .winter-challenge-button:hover:not(:disabled) {
          background: #C94854;
          transform: translateY(-2px);
        }

        .winter-challenge-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .winter-challenge-button.done {
          color: #D9F0DF;
          background: #315343;
          border-color: #8BC5A2;
        }

        .winter-activity-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 15px;
        }

        .winter-activity-card {
          display: block;
          padding: 23px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 17px;
          background: linear-gradient(145deg,#512A35,#172641);
          color: var(--winter-ivory);
          text-decoration: none;
          transition: .22s;
        }

        .winter-activity-card:hover {
          transform: translateY(-5px);
          border-color: var(--winter-gold);
          background: linear-gradient(145deg,#76212D,#20314C);
          box-shadow: 0 12px 30px rgba(0,0,0,.2);
        }

        .winter-activity-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .winter-activity-top > span {
          color: var(--winter-gold-light);
          font-size: 11px;
          font-weight: 900;
        }

        .winter-activity-card h3 {
          margin: 20px 0 8px;
          color: var(--winter-ivory);
          font-size: 16px;
        }

        .winter-activity-card p {
          min-height: 65px;
          color: var(--winter-muted);
          font-size: 11px;
          line-height: 1.8;
        }

        .winter-activity-link {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 17px;
          color: var(--winter-gold-light);
          font-size: 11px;
          font-weight: 850;
        }

        .winter-quick-links {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          flex-wrap: wrap;
          margin-top: 75px;
          padding: 30px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 18px;
          background: linear-gradient(145deg,#512A35,#172641);
        }

        .winter-quick-links h2 {
          margin: 9px 0;
          color: var(--winter-ivory);
          font-size: 24px;
        }

        .winter-quick-links p {
          margin: 0;
          color: var(--winter-muted);
          font-size: 12px;
        }

        .winter-quick-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .winter-quick-buttons a {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 14px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 10px;
          color: var(--winter-ivory);
          background: rgba(9,20,38,.4);
          text-decoration: none;
          font-size: 11px;
          font-weight: 750;
          transition: .2s;
        }

        .winter-quick-buttons a:hover {
          border-color: var(--winter-gold);
          color: var(--winter-gold-light);
          background: rgba(165,45,58,.25);
        }

        .winter-finale {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-top: 75px;
          padding: 50px 20px;
          border: 1px solid rgba(214,173,89,.5);
          border-radius: 21px;
          background:
            radial-gradient(ellipse at center,rgba(165,45,58,.35),transparent 65%),
            linear-gradient(145deg,#512A35,#091426);
        }

        .winter-finale-snow {
          margin-bottom: 18px;
          color: var(--winter-gold-light);
        }

        .winter-finale h2 {
          margin: 13px 0 8px;
          color: var(--winter-ivory);
          font-size: clamp(25px,4vw,37px);
        }

        .winter-finale p {
          color: var(--winter-muted);
          font-size: 12px;
        }

        .winter-finale a {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin-top: 14px;
          color: var(--winter-gold-light);
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
        }

        .winter-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 3000;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(1,8,17,.8);
          backdrop-filter: blur(9px);
        }

        .winter-modal {
          position: relative;
          width: min(100%,440px);
          padding: 37px 30px 30px;
          border: 1px solid rgba(214,173,89,.5);
          border-radius: 22px;
          color: var(--winter-ivory);
          background: linear-gradient(145deg,#512A35,#091426);
          text-align: center;
          box-shadow: 0 25px 100px rgba(0,0,0,.4);
          animation: winter-pop .25s ease-out;
        }

        @keyframes winter-pop {
          from {
            opacity: 0;
            transform: translateY(12px) scale(.97);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }

        .winter-modal-close {
          position: absolute;
          top: 13px;
          right: 13px;
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border: 0;
          border-radius: 9px;
          color: var(--winter-ivory);
          background: rgba(214,173,89,.1);
          cursor: pointer;
        }

        .winter-modal-icon {
          width: 76px;
          height: 76px;
          display: grid;
          place-items: center;
          margin: 0 auto 23px;
          border: 1px solid rgba(214,173,89,.4);
          border-radius: 22px;
          color: var(--winter-gold-light);
          background: rgba(165,45,58,.28);
          box-shadow: 0 0 35px rgba(165,45,58,.2);
        }

        .winter-modal h2 {
          margin: 13px 0;
          color: var(--winter-ivory);
          font-size: 24px;
        }

        .winter-modal > p {
          color: var(--winter-muted);
          font-size: 13px;
          line-height: 1.8;
        }

        .winter-modal-type {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding: 9px 13px;
          border-radius: 20px;
          color: var(--winter-gold-light);
          background: rgba(214,173,89,.12);
          font-size: 10px;
          font-weight: 800;
        }

        .winter-modal-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          width: 100%;
          margin-top: 25px;
          padding: 13px;
          border: 1px solid var(--winter-gold);
          border-radius: 10px;
          color: var(--winter-ivory);
          background: linear-gradient(110deg,#BD3545,#76212D);
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
        }

        .winter-modal-button:hover {
          background: #C94854;
        }

        @media(max-width:1050px) {
          .winter-hero-art {
            width: 210px;
            height: 210px;
          }

          .winter-hero-art > svg:first-child {
            width: 190px;
            height: 190px;
          }

          .winter-calendar-grid {
            grid-template-columns: repeat(4,minmax(0,1fr));
          }

          .winter-activity-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:700px) {
          .christmas-page {
            padding: 22px 4% 65px;
          }

          .winter-hero {
            min-height: 0;
            padding: 38px 25px;
          }

          .winter-hero-art {
            display: none;
          }

          .winter-hero h1 {
            font-size: clamp(42px,11vw,62px);
          }

          .winter-hero-info {
            gap: 12px;
          }

          .winter-progress-section {
            padding: 21px;
          }

          .winter-section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .winter-calendar-date {
            align-self: flex-start;
          }

          .winter-calendar-grid {
            grid-template-columns: repeat(3,minmax(0,1fr));
            gap: 9px;
          }

          .winter-day {
            min-height: 105px;
          }

          .winter-challenge {
            align-items: flex-start;
            flex-wrap: wrap;
            padding: 21px;
          }

          .winter-challenge-content {
            min-width: calc(100% - 85px);
          }

          .winter-challenge-button {
            width: 100%;
          }

          .winter-activity-grid {
            grid-template-columns: 1fr;
          }

          .winter-activity-card p {
            min-height: 0;
          }

          .winter-quick-links {
            padding: 22px;
          }

          .winter-quick-buttons {
            width: 100%;
          }

          .winter-quick-buttons a {
            flex: 1;
            justify-content: center;
          }

          .winter-account-status {
            flex-wrap: wrap;
          }

          .winter-account-status strong {
            margin-left: 0;
          }
        }

        @media(prefers-reduced-motion:reduce) {
          .christmas-page *,
          .christmas-page *:before,
          .christmas-page *:after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }

      `}</style>
    </main>
  )
}
