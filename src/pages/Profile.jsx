
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  UserRound, Settings, Trophy, Gamepad2, Crown,
  ShieldCheck, Medal, CalendarDays, RefreshCw,
  Snowflake, Sparkles, Monitor, Gamepad, Star,
  Award, Target, ImagePlus, CheckCircle, Zap,
  Gift, Lock, TrendingUp, Swords, Flame
} from 'lucide-react'

const gameNames = {
  voice: 'Devine la voix',
  agent: 'Devine l’agent',
  skin: 'Devine le skin',
  quiz: 'Quiz Valorant',
  memory: 'Memory',
  blindtest: 'Blind test'
}

const rankNames = [
  'Non classé', 'Fer', 'Bronze', 'Argent', 'Or',
  'Platine', 'Diamant', 'Ascendant', 'Immortel', 'Radiant'
]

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

const rewards = [
  { level: 5, name: 'Membre actif', description: 'Première récompense', icon: Medal },
  { level: 10, name: 'Membre confirmé', description: 'Tu fais partie des habitués', icon: Star },
  { level: 20, name: 'Vétéran Mimi World', description: 'Une belle progression', icon: Crown },
  { level: 50, name: 'Légende Mimi World', description: 'La récompense ultime', icon: Trophy }
]

function getLevel(xp) {
  return Math.floor(Math.max(0, xp) / 100) + 1
}

function getProgress(xp) {
  const level = getLevel(xp)
  const nextLevelXP = level * 100
  const progress = ((xp - (level - 1) * 100) / 100) * 100

  return {
    currentLevel: level,
    nextLevelXP,
    progress: Math.min(100, Math.max(0, progress)),
    remaining: Math.max(0, nextLevelXP - xp)
  }
}

export default function Profile() {
  const [searchParams] = useSearchParams()
  const profileId = searchParams.get('id')
  const avatarInput = useRef(null)

  const [profile, setProfile] = useState(null)
  const [membershipPlan, setMembershipPlan] = useState(null)
  const [scores, setScores] = useState([])
  const [xp, setXp] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  const [bio, setBio] = useState('')
  const [rank, setRank] = useState('Non classé')
  const [platform, setPlatform] = useState('Console')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [rankIcons, setRankIcons] = useState({})

  useEffect(() => {
    loadProfile()
  }, [profileId])

  useEffect(() => {
    loadRankIcons()
  }, [])

  async function loadProfile() {
    setLoading(true)
    setError('')

    const { data: authData } = await supabase.auth.getUser()
    const currentUser = authData?.user
    const targetId = profileId || currentUser?.id

    setIsOwnProfile(Boolean(currentUser && currentUser.id === targetId))

    if (!targetId) {
      setProfile(null)
      setLoading(false)
      return
    }

    const { data: membershipData, error: membershipError } =
      await supabase.rpc('get_public_membership_badge', {
        target_user_id: targetId
      })

    if (membershipError) {
      console.warn('Abonnement indisponible :', membershipError.message)
    }

    const plan = typeof membershipData === 'string'
      ? membershipData
      : membershipData?.plan || membershipData?.membership_plan || null

    setMembershipPlan(plan)

    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetId)
      .maybeSingle()

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    setProfile(data)

    if (data) {
      setBio(data.bio || '')
      setRank(data.valorant_rank || 'Non classé')
      setPlatform(data.valorant_platform || 'Console')
      setAvatarUrl(data.avatar_url || '')
    }

    const { data: scoreData, error: scoreError } = await supabase
      .from('arcade_scores')
      .select('*')
      .eq('user_id', targetId)
      .order('created_at', { ascending: false })

    if (scoreError) {
      console.warn('Historique Arcade :', scoreError.message)
    }

    setScores(scoreData || [])

    const { data: xpData, error: xpError } = await supabase
      .from('member_xp')
      .select('xp')
      .eq('user_id', targetId)
      .maybeSingle()

    if (xpError) {
      console.warn('XP :', xpError.message)
    }

    setXp(Number(xpData?.xp) || 0)
    setLoading(false)
  }

  async function loadRankIcons() {
    try {
      const response = await fetch(
        'https://valorant-api.com/v1/competitivetiers'
      )

      if (!response.ok) throw new Error('API indisponible')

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
      console.warn('Icônes des rangs indisponibles :', err)
    }
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0]
    if (!file || !profile || !isOwnProfile) return

    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/webp', 'image/gif'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Formats acceptés : JPG, PNG, WEBP ou GIF.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La photo doit faire moins de 5 Mo.')
      event.target.value = ''
      return
    }

    setUploadingAvatar(true)
    setError('')

    const extension = file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
        ? 'webp'
        : file.type === 'image/gif'
          ? 'gif'
          : 'jpg'

    const filePath = `${profile.id}/${Date.now()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      setError(uploadError.message)
      setUploadingAvatar(false)
      event.target.value = ''
      return
    }

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    const publicUrl = data.publicUrl

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', profile.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setAvatarUrl(publicUrl)
      setProfile(previous => ({
        ...previous,
        avatar_url: publicUrl
      }))
    }

    setUploadingAvatar(false)
    event.target.value = ''
  }

  async function saveProfile() {
    if (!profile || !isOwnProfile) return

    setSaving(true)
    setError('')

    const { error: saveError } = await supabase
      .from('profiles')
      .update({
        bio: bio.trim(),
        valorant_rank: rank,
        valorant_platform: platform
      })
      .eq('id', profile.id)

    if (saveError) {
      setError(saveError.message)
    } else {
      setProfile(previous => ({
        ...previous,
        bio: bio.trim(),
        valorant_rank: rank,
        valorant_platform: platform
      }))
    }

    setSaving(false)
  }

  const totalPoints = scores.reduce(
    (total, score) => total + (Number(score.score) || 0),
    0
  )

  const bestScore = scores.reduce(
    (best, score) => Math.max(best, Number(score.score) || 0),
    0
  )

  const levelData = getProgress(xp)
  const nextReward = rewards.find(
    reward => levelData.currentLevel < reward.level
  )

  const roleName = profile?.role === 'admin'
    ? 'Administrateur'
    : profile?.role === 'moderator'
      ? 'Modérateur'
      : 'Membre'

  const badges = [
    {
      id: 'first-game',
      name: 'Premier pas',
      description: 'Jouer à une première partie',
      icon: Gamepad2,
      unlocked: scores.length >= 1
    },
    {
      id: 'five-games',
      name: 'Habitué',
      description: 'Jouer à 5 parties',
      icon: Medal,
      unlocked: scores.length >= 5
    },
    {
      id: 'ten-games',
      name: 'Passionné',
      description: 'Jouer à 10 parties',
      icon: Trophy,
      unlocked: scores.length >= 10
    },
    {
      id: 'hundred-points',
      name: 'Centurion',
      description: 'Obtenir 100 points',
      icon: Star,
      unlocked: totalPoints >= 100
    },
    {
      id: 'staff',
      name: 'Staff',
      description: 'Faire partie de l’équipe',
      icon: Crown,
      unlocked: ['admin', 'moderator'].includes(profile?.role)
    }
  ]

  if (loading) {
    return (
      <main className="mw-profile">
        <style>{styles}</style>
        <div className="mw-state">
          <RefreshCw className="mw-spin" />
          Chargement du profil...
        </div>
      </main>
    )
  }

  if (!profile) {
    return (
      <main className="mw-profile">
        <style>{styles}</style>
        <div className="mw-state">
          <UserRound size={45} />
          <h1>Profil introuvable</h1>
          <p>Connecte-toi pour accéder à ton profil.</p>
          <Link to="/login">Se connecter</Link>
          <Link to="/members">Voir les membres</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="mw-profile">
      <style>{styles}</style>

      <div className="mw-background-glow glow-one" />
      <div className="mw-background-glow glow-two" />

      <div className="mw-topline">
        <Link to="/" className="mw-back-home">
          <Snowflake size={17} /> MIMI WORLD
        </Link>
        {isOwnProfile && (
          <Link to="/settings" className="mw-settings">
            <Settings size={16} /> Paramètres
          </Link>
        )}
      </div>

      <section className="mw-player-card">
        <div className="mw-card-top">
          <div className="mw-card-brand">
            <span className="mw-brand-symbol">MW</span>
            <div>
              <strong>MIMI WORLD</strong>
              <small>PLAYER IDENTITY</small>
            </div>
          </div>
          <div className="mw-card-season">
            <Sparkles size={14} /> MEMBER CARD
          </div>
        </div>

        <div className="mw-card-content">
          <div className="mw-player-avatar">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar du membre" />
            ) : (
              <UserRound size={55} />
            )}
            <span className="mw-avatar-level">
              LVL {levelData.currentLevel}
            </span>
          </div>

          <div className="mw-player-details">
            <div className="mw-player-label">PLAYER PROFILE</div>
            <h1>{profile.username || 'Membre'}</h1>

            <div className="mw-player-tags">
              <span className="mw-role-tag">
                {profile.role === 'admin'
                  ? <Crown size={13} />
                  : profile.role === 'moderator'
                    ? <ShieldCheck size={13} />
                    : <UserRound size={13} />}
                {roleName}
              </span>

              {membershipPlan === 'plus' && (
                <span className="mw-plan-tag plus">
                  <Crown size={13} /> MIMI PLUS
                </span>
              )}

              {membershipPlan === 'ultra' && (
                <span className="mw-plan-tag ultra">
                  <Sparkles size={13} /> MIMI ULTRA
                </span>
              )}
            </div>

            <p className="mw-player-bio">
              {bio || 'Ce membre n’a pas encore écrit sa présentation.'}
            </p>
          </div>
        </div>

        <div className="mw-card-footer">
          <div>
            <small>VALORANT RANK</small>
            <strong>{rank}</strong>
          </div>
          <div>
            <small>PLATFORM</small>
            <strong>{platform}</strong>
          </div>
          <div>
            <small>TOTAL XP</small>
            <strong>{xp.toLocaleString('fr-FR')} XP</strong>
          </div>
        </div>
        <div className="mw-card-decoration">MIMI WORLD · EST. 2026</div>
      </section>

      <section className="mw-quick-stats">
        <article>
          <div className="mw-stat-icon"><Trophy /></div>
          <div>
            <strong>{totalPoints.toLocaleString('fr-FR')}</strong>
            <span>Points Arcade</span>
          </div>
        </article>
        <article>
          <div className="mw-stat-icon"><Gamepad2 /></div>
          <div>
            <strong>{scores.length}</strong>
            <span>Parties jouées</span>
          </div>
        </article>
        <article>
          <div className="mw-stat-icon"><Flame /></div>
          <div>
            <strong>{bestScore.toLocaleString('fr-FR')}</strong>
            <span>Meilleur score</span>
          </div>
        </article>
      </section>

      <section className="mw-xp-card">
        <div className="mw-section-heading">
          <div>
            <small>PLAYER PROGRESSION</small>
            <h2><Zap size={21} /> Progression XP</h2>
          </div>
          <div className="mw-xp-level">
            NIVEAU {levelData.currentLevel}
          </div>
        </div>

        <div className="mw-xp-numbers">
          <strong>{xp.toLocaleString('fr-FR')} XP</strong>
          <span>{levelData.remaining} XP avant le niveau suivant</span>
        </div>

        <div className="mw-xp-track">
          <div
            className="mw-xp-fill"
            style={{ width: `${levelData.progress}%` }}
          />
        </div>

        <div className="mw-xp-scale">
          <span>Niveau {levelData.currentLevel}</span>
          <span>{levelData.nextLevelXP} XP</span>
          <span>Niveau {levelData.currentLevel + 1}</span>
        </div>

        {nextReward && (
          <div className="mw-next-reward">
            <Gift size={18} />
            Prochaine récompense : <strong>{nextReward.name}</strong>
            <span>· Niveau {nextReward.level}</span>
          </div>
        )}
      </section>

      <section className="mw-section">
        <div className="mw-section-heading">
          <div>
            <small>VALORANT IDENTITY</small>
            <h2><Target size={21} /> Identité Valorant</h2>
          </div>
          <Swords size={23} />
        </div>

        <div className="mw-valorant-card">
          <div className="mw-rank-icon">
            {rankIcons[rank] ? (
              <img src={rankIcons[rank]} alt={`Rang ${rank}`} />
            ) : (
              <ShieldCheck size={43} />
            )}
          </div>
          <div className="mw-valorant-info">
            <small>RANG ACTUEL</small>
            <h3>{rank}</h3>
            <span>
              {platform === 'PC'
                ? <Monitor size={15} />
                : <Gamepad size={15} />}
              VALORANT {platform}
            </span>
          </div>
          <div className="mw-rank-watermark">V</div>
        </div>
      </section>

      <section className="mw-section">
        <div className="mw-section-heading">
          <div>
            <small>ACHIEVEMENTS</small>
            <h2><Award size={21} /> Succès débloqués</h2>
          </div>
          <span className="mw-count">
            {badges.filter(b => b.unlocked).length}/{badges.length}
          </span>
        </div>

        <div className="mw-badges">
          {badges.map(badge => {
            const Icon = badge.icon

            return (
              <article
                key={badge.id}
                className={`mw-badge ${badge.unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="mw-badge-icon">
                  {badge.unlocked
                    ? <Icon size={25} />
                    : <Lock size={22} />}
                </div>
                <strong>{badge.name}</strong>
                <span>{badge.description}</span>
                <small>
                  {badge.unlocked ? 'DÉBLOQUÉ' : 'À DÉBLOQUER'}
                </small>
              </article>
            )
          })}
        </div>
      </section>

      <section className="mw-section">
        <div className="mw-section-heading">
          <div>
            <small>LEVEL REWARDS</small>
            <h2><Gift size={21} /> Récompenses de niveau</h2>
          </div>
        </div>

        <div className="mw-rewards">
          {rewards.map(reward => {
            const Icon = reward.icon
            const unlocked = levelData.currentLevel >= reward.level

            return (
              <article
                key={reward.level}
                className={`mw-reward ${unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="mw-reward-icon">
                  {unlocked ? <Icon size={24} /> : <Lock size={22} />}
                </div>
                <div>
                  <strong>{reward.name}</strong>
                  <span>{reward.description}</span>
                  <small>NIVEAU {reward.level}</small>
                </div>
                {unlocked && <CheckCircle className="mw-reward-check" />}
              </article>
            )
          })}
        </div>
      </section>

      <section className="mw-section">
        <div className="mw-section-heading">
          <div>
            <small>GAMING ACTIVITY</small>
            <h2><Gamepad2 size={21} /> Historique Arcade</h2>
          </div>
          <span className="mw-count">{scores.length} parties</span>
        </div>

        {scores.length === 0 ? (
          <div className="mw-empty">
            <Gamepad2 size={38} />
            <h3>Aucune partie pour le moment</h3>
            <p>Joue aux mini-jeux pour remplir ton historique !</p>
            <Link to="/arcade">Découvrir les arcades</Link>
          </div>
        ) : (
          <div className="mw-score-list">
            {scores.map(score => (
              <article className="mw-score" key={score.id}>
                <div className="mw-score-icon"><Gamepad2 /></div>
                <div className="mw-score-info">
                  <strong>
                    {gameNames[score.game_id] || score.game_id || 'Mini-jeu'}
                  </strong>
                  <span>
                    <CalendarDays size={13} />
                    {score.created_at
                      ? new Date(score.created_at).toLocaleDateString('fr-FR')
                      : 'Date inconnue'}
                  </span>
                </div>
                <strong className="mw-points">+{score.score} pts</strong>
              </article>
            ))}
          </div>
        )}
      </section>

      {isOwnProfile && (
        <section className="mw-section mw-edit">
          <div className="mw-section-heading">
            <div>
              <small>PLAYER SETTINGS</small>
              <h2><Settings size={21} /> Modifier mon profil</h2>
            </div>
          </div>

          <div className="mw-avatar-editor">
            <div className="mw-avatar-preview">
              {avatarUrl
                ? <img src={avatarUrl} alt="Avatar" />
                : <UserRound size={35} />}
            </div>

            <div className="mw-avatar-controls">
              <strong>Ma photo de profil</strong>
              <span>JPG, PNG, WEBP ou GIF · 5 Mo maximum</span>

              <input
                ref={avatarInput}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={uploadAvatar}
              />

              <button
                type="button"
                className="mw-button-secondary"
                onClick={() => avatarInput.current?.click()}
                disabled={uploadingAvatar}
              >
                {uploadingAvatar
                  ? <><RefreshCw size={15} className="mw-spin" /> Envoi...</>
                  : <><ImagePlus size={15} /> Choisir une photo</>}
              </button>
            </div>
          </div>

          <label>Présentation</label>
          <textarea
            value={bio}
            onChange={event => setBio(event.target.value)}
            maxLength={240}
            placeholder="Présente-toi à la Mimi World..."
          />
          <div className="mw-character-count">{bio.length}/240</div>

          <label>Mon rang Valorant</label>
          <div className="mw-rank-grid">
            {rankNames.map(item => (
              <button
                type="button"
                key={item}
                className={`mw-rank-choice ${rank === item ? 'selected' : ''}`}
                onClick={() => setRank(item)}
              >
                <div>
                  {rankIcons[item]
                    ? <img src={rankIcons[item]} alt="" />
                    : <ShieldCheck size={28} />}
                </div>
                <span>{item}</span>
                {rank === item && <CheckCircle size={14} />}
              </button>
            ))}
          </div>

          <label>Ma plateforme</label>
          <div className="mw-platforms">
            <button
              type="button"
              className={platform === 'Console' ? 'selected' : ''}
              onClick={() => setPlatform('Console')}
            >
              <Gamepad size={19} /> Console
            </button>
            <button
              type="button"
              className={platform === 'PC' ? 'selected' : ''}
              onClick={() => setPlatform('PC')}
            >
              <Monitor size={19} /> PC
            </button>
          </div>

          <button
            className="mw-save-button"
            onClick={saveProfile}
            disabled={saving}
          >
            {saving ? 'Enregistrement...' : 'Enregistrer mon profil'}
          </button>

          {error && <p className="mw-error">{error}</p>}
        </section>
      )}

      <nav className="mw-actions">
        <Link to="/leaderboard"><Trophy size={17} /> Classement</Link>
        <Link to="/arcade"><Gamepad2 size={17} /> Jouer</Link>
        <Link to="/top-noel"><Snowflake size={17} /> Top Noël</Link>
      </nav>
    </main>
  )
}

const styles = `
.mw-profile {
  --bg:#090b17;
  --panel:#121629;
  --panel2:#191e35;
  --purple:#9b6bff;
  --pink:#ed82d0;
  --blue:#6cafff;
  --text:#f4f0ff;
  --muted:#9b9bb4;
  position:relative;
  isolation:isolate;
  max-width:1100px;
  min-height:100vh;
  margin:auto;
  padding:35px 5% 90px;
  color:var(--text);
  background:var(--bg);
  overflow:hidden;
}
.mw-profile * { box-sizing:border-box; }
.mw-background-glow {
  position:absolute;
  z-index:-1;
  width:400px;
  height:400px;
  border-radius:50%;
  filter:blur(110px);
  opacity:.17;
  pointer-events:none;
}
.glow-one { top:100px; left:-200px; background:#813cff; }
.glow-two { top:600px; right:-250px; background:#347eff; }

.mw-topline {
  display:flex;
  align-items:center;
  justify-content:space-between;
  margin-bottom:25px;
}
.mw-back-home {
  display:flex;
  align-items:center;
  gap:9px;
  color:#c8a9ff;
  font-size:12px;
  font-weight:950;
  letter-spacing:2px;
  text-decoration:none;
}
.mw-settings,.mw-actions a {
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:11px 15px;
  border:1px solid #ffffff18;
  border-radius:10px;
  color:#d5c7f7;
  background:#ffffff08;
  text-decoration:none;
  font-size:12px;
  font-weight:800;
}

/* PLAYER CARD */
.mw-player-card {
  position:relative;
  overflow:hidden;
  padding:25px;
  border:1px solid #a477ff55;
  border-radius:22px;
  background:
    radial-gradient(ellipse at 90% 10%,#874cff35,transparent 42%),
    radial-gradient(ellipse at 10% 100%,#397aff20,transparent 45%),
    linear-gradient(135deg,#1b1d38,#101426 70%);
  box-shadow:0 20px 60px #0005;
}
.mw-player-card:after {
  content:"";
  position:absolute;
  width:230px;
  height:230px;
  right:-100px;
  bottom:-140px;
  border:1px solid #b78cff30;
  border-radius:50%;
  box-shadow:0 0 0 25px #b78cff08,0 0 0 50px #b78cff06;
  pointer-events:none;
}
.mw-card-top {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  padding-bottom:22px;
  border-bottom:1px solid #ffffff13;
}
.mw-card-brand { display:flex; align-items:center; gap:11px; }
.mw-brand-symbol {
  width:39px;
  height:39px;
  display:grid;
  place-items:center;
  border:1px solid #c09aff;
  border-radius:12px;
  color:white;
  background:linear-gradient(135deg,#9b6bff,#5540a5);
  font-weight:1000;
  font-size:13px;
}
.mw-card-brand div { display:flex; flex-direction:column; gap:4px; }
.mw-card-brand strong { font-size:13px; letter-spacing:2px; }
.mw-card-brand small,.mw-card-season {
  color:#bda4ef;
  font-size:9px;
  font-weight:900;
  letter-spacing:1.7px;
}
.mw-card-season { display:flex; align-items:center; gap:7px; }
.mw-card-content {
  display:flex;
  align-items:center;
  gap:23px;
  padding:28px 0;
}
.mw-player-avatar {
  position:relative;
  width:118px;
  height:118px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border:2px solid #b78cff;
  border-radius:25px;
  color:#c7a6ff;
  background:linear-gradient(145deg,#3b2865,#15182c);
  box-shadow:0 0 28px #9865ff38;
}
.mw-player-avatar img {
  width:100%;
  height:100%;
  border-radius:22px;
  object-fit:cover;
}
.mw-avatar-level {
  position:absolute;
  left:50%;
  bottom:-12px;
  transform:translateX(-50%);
  padding:5px 11px;
  border:1px solid #c3a2ff;
  border-radius:20px;
  color:white;
  background:#6543a8;
  font-size:9px;
  font-weight:950;
  white-space:nowrap;
}
.mw-player-details { min-width:0; flex:1; }
.mw-player-label {
  color:#b89aff;
  font-size:9px;
  font-weight:950;
  letter-spacing:2.5px;
}
.mw-player-details h1 {
  margin:7px 0 10px;
  font-size:clamp(25px,4vw,36px);
  font-weight:950;
  overflow-wrap:anywhere;
}
.mw-player-tags { display:flex; flex-wrap:wrap; gap:7px; }
.mw-role-tag,.mw-plan-tag {
  display:inline-flex;
  align-items:center;
  gap:6px;
  padding:6px 9px;
  border:1px solid #ffffff1b;
  border-radius:20px;
  color:#c7c4dc;
  background:#ffffff09;
  font-size:9px;
  font-weight:900;
}
.mw-plan-tag.plus {
  border-color:#d6ad5966;
  color:#f1d38d;
  background:#d6ad5915;
}
.mw-plan-tag.ultra {
  border-color:#bc8cff77;
  color:#dfc5ff;
  background:#9b6bff25;
}
.mw-player-bio {
  max-width:600px;
  margin:14px 0 0;
  color:#aaaac2;
  font-size:12px;
  line-height:1.7;
  overflow-wrap:anywhere;
}
.mw-card-footer {
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:12px;
  padding-top:19px;
  border-top:1px solid #ffffff13;
}
.mw-card-footer div { display:flex; flex-direction:column; gap:6px; }
.mw-card-footer small {
  color:#9290ae;
  font-size:9px;
  font-weight:900;
  letter-spacing:1.3px;
}
.mw-card-footer strong { color:#e7d8ff; font-size:14px; }
.mw-card-decoration {
  position:absolute;
  right:25px;
  bottom:7px;
  color:#ffffff18;
  font-size:8px;
  font-weight:900;
  letter-spacing:2px;
}

/* QUICK STATS */
.mw-quick-stats {
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:13px;
  margin:20px 0;
}
.mw-quick-stats article {
  display:flex;
  align-items:center;
  gap:13px;
  padding:17px;
  border:1px solid #ffffff12;
  border-radius:15px;
  background:#14182b;
}
.mw-stat-icon {
  width:43px;
  height:43px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:13px;
  color:#c2a0ff;
  background:#9b6bff19;
}
.mw-quick-stats article div:last-child {
  display:flex;
  flex-direction:column;
  gap:4px;
  min-width:0;
}
.mw-quick-stats strong { font-size:22px; }
.mw-quick-stats span { color:var(--muted); font-size:10px; }

/* XP */
.mw-xp-card,.mw-section {
  margin-bottom:20px;
  padding:23px;
  border:1px solid #ffffff13;
  border-radius:18px;
  background:linear-gradient(145deg,#171b31,#111426);
}
.mw-section-heading {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-bottom:20px;
  color:#b99aff;
}
.mw-section-heading>div:first-child { min-width:0; }
.mw-section-heading small {
  color:#a98be7;
  font-size:9px;
  font-weight:950;
  letter-spacing:2px;
}
.mw-section-heading h2 {
  display:flex;
  align-items:center;
  gap:9px;
  margin:7px 0 0;
  color:var(--text);
  font-size:21px;
}
.mw-xp-level,.mw-count {
  padding:7px 10px;
  border:1px solid #a77aff55;
  border-radius:20px;
  color:#d5bbff;
  background:#9b6bff18;
  font-size:10px;
  font-weight:950;
  white-space:nowrap;
}
.mw-xp-numbers {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:12px;
  margin:22px 0 10px;
}
.mw-xp-numbers strong { color:#d4b8ff; font-size:20px; }
.mw-xp-numbers span { color:var(--muted); font-size:10px; }
.mw-xp-track {
  height:12px;
  overflow:hidden;
  border-radius:20px;
  background:#080b17;
}
.mw-xp-fill {
  height:100%;
  border-radius:20px;
  background:linear-gradient(90deg,#7048d8,#bd83ff,#6abaff);
  box-shadow:0 0 16px #a77aff66;
  transition:width .5s ease;
}
.mw-xp-scale {
  display:flex;
  justify-content:space-between;
  margin-top:9px;
  color:#85849f;
  font-size:9px;
}
.mw-next-reward {
  display:flex;
  align-items:center;
  flex-wrap:wrap;
  gap:7px;
  margin-top:18px;
  padding:12px;
  border:1px solid #a77aff30;
  border-radius:11px;
  color:#aaa5c4;
  background:#9b6bff0c;
  font-size:11px;
}
.mw-next-reward svg,.mw-next-reward strong { color:#c4a4ff; }

/* VALORANT */
.mw-valorant-card {
  position:relative;
  display:flex;
  align-items:center;
  gap:20px;
  overflow:hidden;
  padding:20px;
  border:1px solid #a77aff25;
  border-radius:15px;
  background:linear-gradient(110deg,#252044,#151a30);
}
.mw-rank-icon {
  width:82px;
  height:82px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:17px;
  color:#c2a1ff;
  background:#9b6bff18;
}
.mw-rank-icon img { width:100%; height:100%; object-fit:contain; }
.mw-valorant-info { position:relative; z-index:1; }
.mw-valorant-info small { color:#a99acb; font-size:9px; letter-spacing:1.5px; }
.mw-valorant-info h3 { margin:6px 0; font-size:24px; }
.mw-valorant-info span {
  display:flex;
  align-items:center;
  gap:7px;
  color:#aaa8c2;
  font-size:11px;
}
.mw-rank-watermark {
  position:absolute;
  right:20px;
  color:#ffffff08;
  font-size:100px;
  font-weight:1000;
}

/* BADGES */
.mw-badges {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(145px,1fr));
  gap:12px;
}
.mw-badge {
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:9px;
  padding:18px 10px;
  border:1px solid #ffffff13;
  border-radius:14px;
  background:#ffffff05;
  text-align:center;
}
.mw-badge-icon {
  width:48px;
  height:48px;
  display:grid;
  place-items:center;
  border-radius:15px;
  color:#bba0ff;
  background:#9b6bff18;
}
.mw-badge strong { font-size:12px; }
.mw-badge span { min-height:28px; color:var(--muted); font-size:10px; }
.mw-badge small { color:#b99aff; font-size:8px; font-weight:950; letter-spacing:1px; }
.mw-badge.locked { opacity:.4; filter:grayscale(.8); }
.mw-badge.unlocked { border-color:#a77aff44; background:#9b6bff0c; }

/* REWARDS */
.mw-rewards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px; }
.mw-reward {
  display:flex;
  align-items:center;
  gap:12px;
  min-width:0;
  padding:14px;
  border:1px solid #ffffff13;
  border-radius:13px;
  background:#ffffff05;
}
.mw-reward.unlocked { border-color:#a77aff55; background:#9b6bff0d; }
.mw-reward.locked { opacity:.5; }
.mw-reward-icon {
  width:42px;
  height:42px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:12px;
  color:#c2a0ff;
  background:#9b6bff19;
}
.mw-reward>div:nth-child(2) { display:flex; flex:1; flex-direction:column; gap:5px; min-width:0; }
.mw-reward strong { font-size:11px; }
.mw-reward span { color:var(--muted); font-size:10px; }
.mw-reward small { color:#b99aff; font-size:9px; font-weight:900; }
.mw-reward-check { color:#a8e7c1; flex-shrink:0; }

/* HISTORY */
.mw-empty,.mw-state {
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:12px;
  min-height:190px;
  padding:25px;
  border-radius:14px;
  color:#b99aff;
  background:#ffffff05;
  text-align:center;
}
.mw-empty h3,.mw-state h1 { margin:0; color:var(--text); }
.mw-empty p,.mw-state p { color:var(--muted); font-size:12px; }
.mw-empty a,.mw-state a {
  color:#c5a5ff;
  font-size:12px;
  font-weight:850;
  text-decoration:none;
}
.mw-score-list { display:flex; flex-direction:column; gap:10px; }
.mw-score {
  display:flex;
  align-items:center;
  gap:13px;
  padding:13px;
  border:1px solid #ffffff10;
  border-radius:12px;
  background:#ffffff05;
}
.mw-score-icon {
  width:42px;
  height:42px;
  display:grid;
  place-items:center;
  border-radius:11px;
  color:#b99aff;
  background:#9b6bff18;
}
.mw-score-info { display:flex; flex:1; flex-direction:column; gap:5px; min-width:0; }
.mw-score-info strong { font-size:12px; }
.mw-score-info span { display:flex; align-items:center; gap:5px; color:var(--muted); font-size:10px; }
.mw-points { color:#c5a5ff; font-size:12px; white-space:nowrap; }

/* EDIT PROFILE */
.mw-edit { display:flex; flex-direction:column; gap:10px; }
.mw-edit label { margin-top:8px; color:#c1a4ff; font-size:12px; font-weight:850; }
.mw-edit textarea {
  width:100%;
  min-height:95px;
  padding:13px;
  border:1px solid #ffffff1c;
  border-radius:11px;
  color:var(--text);
  background:#0c1020;
  font:inherit;
  resize:vertical;
}
.mw-character-count { align-self:flex-end; color:var(--muted); font-size:10px; }
.mw-avatar-editor {
  display:flex;
  align-items:center;
  gap:17px;
  padding:16px;
  border:1px solid #ffffff13;
  border-radius:14px;
  background:#ffffff05;
}
.mw-avatar-preview {
  width:75px;
  height:75px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  overflow:hidden;
  border:2px solid #a77aff;
  border-radius:19px;
  color:#c3a1ff;
  background:#201b38;
}
.mw-avatar-preview img { width:100%; height:100%; object-fit:cover; }
.mw-avatar-controls { display:flex; flex-direction:column; align-items:flex-start; gap:7px; }
.mw-avatar-controls strong { font-size:13px; }
.mw-avatar-controls span { color:var(--muted); font-size:10px; }
.mw-button-secondary,.mw-save-button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:11px 15px;
  border:1px solid #a77aff66;
  border-radius:10px;
  color:white;
  background:#7048bd;
  font-size:11px;
  font-weight:900;
  cursor:pointer;
}
.mw-button-secondary:disabled,.mw-save-button:disabled { opacity:.55; cursor:wait; }
.mw-rank-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:9px; }
.mw-rank-choice {
  position:relative;
  min-width:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:7px;
  padding:10px 4px;
  border:1px solid #ffffff17;
  border-radius:11px;
  color:#aaa7c0;
  background:#0d1121;
  cursor:pointer;
}
.mw-rank-choice:hover,.mw-rank-choice.selected {
  border-color:#b28aff;
  color:#d6c1ff;
  background:#9b6bff18;
}
.mw-rank-choice div { width:48px; height:48px; display:grid; place-items:center; }
.mw-rank-choice img { width:100%; height:100%; object-fit:contain; }
.mw-rank-choice span { font-size:10px; font-weight:800; text-align:center; }
.mw-rank-choice>svg:last-child { position:absolute; top:4px; right:4px; }
.mw-platforms { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.mw-platforms button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:14px;
  border:1px solid #ffffff17;
  border-radius:11px;
  color:#aaa7c0;
  background:#0d1121;
  cursor:pointer;
}
.mw-platforms button.selected { border-color:#b28aff; color:#d6c1ff; background:#9b6bff18; }
.mw-save-button { width:100%; margin-top:12px; padding:14px; }
.mw-error { color:#ff9b9b; font-size:12px; overflow-wrap:anywhere; }

/* FOOTER */
.mw-actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:25px; }
.mw-actions a:hover,.mw-settings:hover { border-color:#a77aff; color:white; }
.mw-spin { animation:mw-rotate 1s linear infinite; }
@keyframes mw-rotate { to { transform:rotate(360deg); } }

@media(max-width:650px) {
  .mw-profile { padding:22px 4% 65px; }
  .mw-player-card { padding:17px; }
  .mw-card-content { align-items:flex-start; gap:15px; }
  .mw-player-avatar { width:82px; height:82px; border-radius:19px; }
  .mw-player-avatar img { border-radius:17px; }
  .mw-player-details h1 { font-size:24px; }
  .mw-card-footer { gap:8px; }
  .mw-card-footer strong { font-size:11px; }
  .mw-card-footer small { font-size:8px; }
  .mw-quick-stats { grid-template-columns:1fr; }
  .mw-quick-stats article { padding:13px; }
  .mw-section,.mw-xp-card { padding:17px; }
  .mw-rewards { grid-template-columns:1fr; }
  .mw-rank-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .mw-xp-numbers { align-items:flex-start; flex-direction:column; }
  .mw-xp-numbers span { font-size:10px; }
  .mw-card-season { font-size:8px; }
}
`
