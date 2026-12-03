import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  UserRound, Settings, Trophy, Gamepad2, Crown,
  ShieldCheck, Medal, CalendarDays, RefreshCw,
  Snowflake, Sparkles, Monitor, Gamepad, Star,
  Award, Target, ImagePlus, CheckCircle, Zap,
  Gift, Lock, Swords, Flame, Palette, Frame,
  Image as ImageIcon, WandSparkles
} from 'lucide-react'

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

const gameNames = {
  voice: 'Devine la voix',
  agent: 'Devine l’agent',
  skin: 'Devine le skin',
  quiz: 'Quiz Valorant',
  memory: 'Memory',
  blindtest: 'Blind test'
}

const rewards = [
  { level: 5, name: 'Membre actif', description: 'Première récompense', icon: Medal },
  { level: 10, name: 'Membre confirmé', description: 'Tu fais partie des habitués', icon: Star },
  { level: 20, name: 'Vétéran Mimi World', description: 'Une belle progression', icon: Crown },
  { level: 50, name: 'Légende Mimi World', description: 'La récompense ultime', icon: Trophy }
]

const palettes = {
  purple: {
    main: '#a66bff',
    light: '#e5caff',
    dark: '#211039',
    background: 'linear-gradient(135deg,#25133d,#111426 65%,#45216c)'
  },
  pink: {
    main: '#ff65c7',
    light: '#ffe0f4',
    dark: '#3b1538',
    background: 'linear-gradient(135deg,#421a40,#211326 65%,#67224f)'
  },
  gold: {
    main: '#ffc45b',
    light: '#fff0bd',
    dark: '#38230d',
    background: 'linear-gradient(135deg,#3b2915,#171522 65%,#604018)'
  },
  ice: {
    main: '#58dfff',
    light: '#d8faff',
    dark: '#102d48',
    background: 'linear-gradient(135deg,#102d48,#101729 65%,#17506e)'
  }
}

function getPalette(item) {
  const name = `${item?.name || ''} ${item?.id || ''}`.toLowerCase()

  if (/pink|rose|cherry|papillon|fleur|love/.test(name)) return palettes.pink
  if (/gold|royal|couronne|dore|doré|or\b/.test(name)) return palettes.gold
  if (/ice|winter|frozen|crystal|lune|moon|aurora|glace/.test(name)) return palettes.ice

  return palettes.purple
}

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
  const bannerInput = useRef(null)

  const [profile, setProfile] = useState(null)
  const [membershipPlan, setMembershipPlan] = useState(null)
  const [scores, setScores] = useState([])
  const [xp, setXp] = useState(0)
  const [loading, setLoading] = useState(true)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)

  const [bio, setBio] = useState('')
  const [rank, setRank] = useState('Non classé')
  const [platform, setPlatform] = useState('Console')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bannerUrl, setBannerUrl] = useState('')
  const [rankIcons, setRankIcons] = useState({})
  const [customization, setCustomization] = useState({})
  const [cosmetics, setCosmetics] = useState([])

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

    const [
      membershipResult,
      profileResult,
      scoreResult,
      xpResult,
      customizationResult
    ] = await Promise.all([
      supabase.rpc('get_public_membership_badge', {
        target_user_id: targetId
      }),
      supabase.from('profiles').select('*').eq('id', targetId).maybeSingle(),
      supabase.from('arcade_scores').select('*').eq('user_id', targetId)
        .order('created_at', { ascending: false }),
      supabase.from('member_xp').select('xp').eq('user_id', targetId).maybeSingle(),
      supabase.from('profile_customizations').select('*')
        .eq('user_id', targetId).maybeSingle()
    ])

    if (membershipResult.error) {
      console.warn('Abonnement :', membershipResult.error.message)
    }

    const membershipData = membershipResult.data

    setMembershipPlan(
      typeof membershipData === 'string'
        ? membershipData
        : membershipData?.plan || membershipData?.membership_plan || null
    )

    if (profileResult.error) {
      setError(profileResult.error.message)
      setLoading(false)
      return
    }

    const data = profileResult.data
    setProfile(data)

    if (data) {
      setBio(data.bio || '')
      setRank(data.valorant_rank || 'Non classé')
      setPlatform(data.valorant_platform || 'Console')
      setAvatarUrl(data.avatar_url || '')
    }

    if (scoreResult.error) console.warn('Arcade :', scoreResult.error.message)
    if (xpResult.error) console.warn('XP :', xpResult.error.message)

    if (customizationResult.error) {
      console.warn('Personnalisation :', customizationResult.error.message)
    }

    setScores(scoreResult.data || [])
    setXp(Number(xpResult.data?.xp) || 0)

    const custom = customizationResult.data || {}

    setCustomization(custom)
    setBannerUrl(custom.banner_url || '')

    const ids = [
      custom.frame_id,
      custom.banner_id,
      custom.theme_id,
      custom.name_color_id,
      custom.effect_id
    ].filter(Boolean)

    if (ids.length) {
      const { data: cosmeticData, error: cosmeticError } = await supabase
        .from('premium_cosmetics')
        .select('id,name,category,preview_url')
        .in('id', ids)

      if (cosmeticError) {
        console.warn('Cosmétiques :', cosmeticError.message)
        setCosmetics([])
      } else {
        setCosmetics(cosmeticData || [])
      }
    } else {
      setCosmetics([])
    }

    setLoading(false)
  }

  async function loadRankIcons() {
    try {
      const response = await fetch('https://valorant-api.com/v1/competitivetiers')
      if (!response.ok) throw new Error('API indisponible')

      const result = await response.json()
      const tiers = result.data?.[0]?.tiers || []
      const icons = {}

      tiers.forEach(tier => {
        if (!tier.tierName || !tier.largeIcon) return

        const englishName = tier.tierName.trim().replace(/\s+[1-3]$/, '')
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

  function cosmetic(category) {
    const id = customization?.[{
      frame: 'frame_id',
      banner: 'banner_id',
      theme: 'theme_id',
      name_color: 'name_color_id',
      effect: 'effect_id'
    }[category]]

    return cosmetics.find(item => item.id === id) || null
  }

  const frame = cosmetic('frame')
  const banner = cosmetic('banner')
  const theme = cosmetic('theme')
  const nameColor = cosmetic('name_color')
  const effect = cosmetic('effect')

  const themePalette = theme ? getPalette(theme) : palettes.purple
  const framePalette = frame ? getPalette(frame) : palettes.purple
  const bannerPalette = banner ? getPalette(banner) : palettes.purple
  const namePalette = nameColor ? getPalette(nameColor) : palettes.purple
  const effectPalette = effect ? getPalette(effect) : palettes.purple

  const profileStyle = {
    '--mw-main': themePalette.main,
    '--mw-light': themePalette.light,
    '--mw-bg': themePalette.background,
    '--mw-frame': framePalette.main,
    '--mw-frame-light': framePalette.light,
    '--mw-banner': bannerPalette.main,
    '--mw-banner-light': bannerPalette.light,
    '--mw-name': namePalette.main,
    '--mw-name-light': namePalette.light,
    '--mw-effect': effectPalette.main
  }

  const canUploadBanner =
    String(membershipPlan || '').toLowerCase().includes('ultra') ||
    profile?.role === 'admin'

  async function uploadAvatar(event) {
    const file = event.target.files?.[0]
    if (!file || !profile || !isOwnProfile) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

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

    const extension = file.type === 'image/png' ? 'png'
      : file.type === 'image/webp' ? 'webp'
        : file.type === 'image/gif' ? 'gif' : 'jpg'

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

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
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

  async function uploadBanner(event) {
    const file = event.target.files?.[0]

    if (!file || !profile || !isOwnProfile) return

    if (!canUploadBanner) {
      setError('La bannière personnalisée est réservée aux membres Mimi Ultra.')
      event.target.value = ''
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setError('Formats acceptés : JPG, PNG ou WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La bannière doit faire moins de 5 Mo.')
      event.target.value = ''
      return
    }

    setUploadingBanner(true)
    setError('')

    const extension = file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp' ? 'webp' : 'jpg'

    const filePath = `${profile.id}/${Date.now()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('profile-banners')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      setError(`Erreur d'importation : ${uploadError.message}`)
      setUploadingBanner(false)
      event.target.value = ''
      return
    }

    const { data: publicData } = supabase.storage
      .from('profile-banners')
      .getPublicUrl(filePath)

    const publicUrl = publicData.publicUrl

    const { error: saveError } = await supabase
      .from('profile_customizations')
      .upsert(
        {
          user_id: profile.id,
          banner_url: publicUrl,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id' }
      )

    if (saveError) {
      setError(`Impossible d'enregistrer la bannière : ${saveError.message}`)
    } else {
      setBannerUrl(publicUrl)
      setCustomization(previous => ({
        ...previous,
        banner_url: publicUrl
      }))
    }

    setUploadingBanner(false)
    event.target.value = ''
  }

  async function removeBanner() {
    if (!profile || !isOwnProfile || !canUploadBanner) return

    setUploadingBanner(true)
    setError('')

    const { error: saveError } = await supabase
      .from('profile_customizations')
      .update({
        banner_url: null,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', profile.id)

    if (saveError) {
      setError(`Impossible de retirer la bannière : ${saveError.message}`)
    } else {
      setBannerUrl('')
      setCustomization(previous => ({
        ...previous,
        banner_url: null
      }))
    }

    setUploadingBanner(false)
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
    (total, score) => total + (Number(score.score) || 0), 0
  )

  const bestScore = scores.reduce(
    (best, score) => Math.max(best, Number(score.score) || 0), 0
  )

  const levelData = getProgress(xp)
  const nextReward = rewards.find(reward => levelData.currentLevel < reward.level)

  const roleName = profile?.role === 'admin'
    ? 'Administrateur'
    : profile?.role === 'moderator' ? 'Modérateur' : 'Membre'

  const badges = [
    { id: 'first-game', name: 'Premier pas', description: 'Jouer à une première partie', icon: Gamepad2, unlocked: scores.length >= 1 },
    { id: 'five-games', name: 'Habitué', description: 'Jouer à 5 parties', icon: Medal, unlocked: scores.length >= 5 },
    { id: 'ten-games', name: 'Passionné', description: 'Jouer à 10 parties', icon: Trophy, unlocked: scores.length >= 10 },
    { id: 'hundred-points', name: 'Centurion', description: 'Obtenir 100 points', icon: Star, unlocked: totalPoints >= 100 },
    { id: 'staff', name: 'Staff', description: 'Faire partie de l’équipe', icon: Crown, unlocked: ['admin', 'moderator'].includes(profile?.role) }
  ]

  if (loading) {
    return (
      <main className="mw-profile">
        <style>{styles}</style>
        <div className="mw-state">
          <RefreshCw className="mw-spin" /> Chargement du profil...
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
    <main className="mw-profile" style={profileStyle}>
      <style>{styles}</style>

      <div className="mw-orb orb-one" />
      <div className="mw-orb orb-two" />

      <header className="mw-topbar">
        <Link to="/" className="mw-logo">
          <span>MW</span>
          <div>
            <strong>MIMI WORLD</strong>
            <small>YOUR GAMING UNIVERSE</small>
          </div>
        </Link>

        {isOwnProfile && (
          <Link to="/settings" className="mw-settings">
            <Settings size={16} /> Paramètres
          </Link>
        )}
      </header>

      <section className={`mw-identity ${effect ? 'mw-has-effect' : ''}`}>
        <div
          className="mw-cover"
          style={bannerUrl ? {
            backgroundImage: `linear-gradient(0deg,#10101e99,transparent 75%),url("${bannerUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          } : banner ? {
            background: `radial-gradient(circle at 75% 30%,${bannerPalette.light}99,transparent 23%),radial-gradient(circle at 20% 80%,${bannerPalette.main}99,transparent 45%),linear-gradient(120deg,${bannerPalette.dark},#111426 65%,${bannerPalette.main})`
          } : {}}
        >
          {!bannerUrl && (
            <>
              <div className="mw-cover-stars">✦　·　✧　·　✦　·　✧　·　✦</div>
              <div className="mw-cover-title">{banner?.name || 'PLAYER UNIVERSE'}</div>
              <div className="mw-cover-subtitle">MIMI WORLD MEMBER</div>
              <div className="mw-cover-decoration">✧</div>
            </>
          )}

          {bannerUrl && (
            <div className="mw-custom-banner-label">MY CUSTOM BANNER</div>
          )}
        </div>

        <div className="mw-identity-content">
          <div className="mw-avatar-wrap">
            <div className="mw-avatar-frame" style={{
              borderColor: framePalette.main,
              boxShadow: `0 0 0 4px ${framePalette.dark},0 0 30px ${framePalette.main}88`
            }}>
              {avatarUrl
                ? <img src={avatarUrl} alt="Avatar du membre" />
                : <UserRound size={55} />}
            </div>

            {frame && (
              <span className="mw-frame-star" style={{ color: framePalette.light }}>
                ✦
              </span>
            )}

            {effect && (
              <div className="mw-avatar-particles">
                <i>✦</i><i>✧</i><i>✦</i><i>·</i>
              </div>
            )}

            <span className="mw-level-pill">LVL {levelData.currentLevel}</span>
          </div>

          <div className="mw-identity-info">
            <div className="mw-eyebrow">PLAYER PROFILE <span>✦</span></div>

            <h1 className={nameColor ? 'mw-gradient-name' : ''}>
              {profile.username || 'Membre'}
            </h1>

            <div className="mw-tags">
              <span><UserRound size={13} /> {roleName}</span>

              {membershipPlan === 'plus' && (
                <span className="plan-plus">
                  <Crown size={13} /> MIMI PLUS
                </span>
              )}

              {membershipPlan === 'ultra' && (
                <span className="plan-ultra">
                  <Sparkles size={13} /> MIMI ULTRA
                </span>
              )}
            </div>

            <p>{bio || 'Ce membre n’a pas encore écrit sa présentation.'}</p>
          </div>

          <div className="mw-identity-level">
            <span>NIVEAU</span>
            <strong>{levelData.currentLevel}</strong>
            <small>{xp.toLocaleString('fr-FR')} XP</small>
          </div>
        </div>

        <div className="mw-identity-bottom">
          <span><Sparkles size={13} /> MIMI WORLD MEMBER</span>
          <span>EST. 2026</span>
        </div>
      </section>

      <section className="mw-equipped">
        <div className="mw-equipped-title">
          <Palette size={17} /> PERSONNALISATION DU PROFIL
        </div>

        <div className="mw-equipped-grid">
          {[
            { label: 'Cadre', item: frame, icon: Frame },
            { label: 'Bannière', item: banner, icon: ImageIcon },
            { label: 'Thème', item: theme, icon: Palette },
            { label: 'Pseudo', item: nameColor, icon: UserRound },
            { label: 'Effet', item: effect, icon: WandSparkles }
          ].map(({ label, item, icon: Icon }) => (
            <div key={label} className={item ? 'has-cosmetic' : ''}>
              <Icon size={16} />
              <span>{label}</span>
              <strong>{item?.name || 'Par défaut'}</strong>
            </div>
          ))}
        </div>

        {isOwnProfile && (
          <Link to="/boutique" className="mw-shop-link">
            <Sparkles size={15} /> Personnaliser mon profil
          </Link>
        )}
      </section>

      <section className="mw-stat-grid">
        <article>
          <div className="mw-stat-icon purple"><Trophy /></div>
          <div>
            <strong>{totalPoints.toLocaleString('fr-FR')}</strong>
            <span>Points Arcade</span>
          </div>
        </article>

        <article>
          <div className="mw-stat-icon blue"><Gamepad2 /></div>
          <div>
            <strong>{scores.length}</strong>
            <span>Parties jouées</span>
          </div>
        </article>

        <article>
          <div className="mw-stat-icon pink"><Flame /></div>
          <div>
            <strong>{bestScore.toLocaleString('fr-FR')}</strong>
            <span>Meilleur score</span>
          </div>
        </article>
      </section>

      <section className="mw-panel">
        <div className="mw-section-heading">
          <div>
            <small>PLAYER PROGRESSION</small>
            <h2><Zap size={20} /> Progression XP</h2>
          </div>
          <span className="mw-level-label">NIVEAU {levelData.currentLevel}</span>
        </div>

        <div className="mw-xp-line">
          <strong>{xp.toLocaleString('fr-FR')} XP</strong>
          <span>{levelData.remaining} XP avant le niveau suivant</span>
        </div>

        <div className="mw-xp-track">
          <div style={{ width: `${levelData.progress}%` }} />
        </div>

        <div className="mw-xp-foot">
          <span>Niveau {levelData.currentLevel}</span>
          <span>{levelData.nextLevelXP} XP</span>
          <span>Niveau {levelData.currentLevel + 1}</span>
        </div>

        {nextReward && (
          <div className="mw-next-reward">
            <Gift size={17} /> Prochaine récompense :
            <strong>{nextReward.name}</strong> · Niveau {nextReward.level}
          </div>
        )}
      </section>

      <section className="mw-panel">
        <div className="mw-section-heading">
          <div>
            <small>VALORANT IDENTITY</small>
            <h2><Target size={20} /> Identité Valorant</h2>
          </div>
          <Swords size={22} />
        </div>

        <div className="mw-valorant">
          <div className="mw-rank-icon">
            {rankIcons[rank]
              ? <img src={rankIcons[rank]} alt={`Rang ${rank}`} />
              : <ShieldCheck size={42} />}
          </div>

          <div>
            <small>RANG ACTUEL</small>
            <h3>{rank}</h3>
            <span>
              {platform === 'PC' ? <Monitor size={14} /> : <Gamepad size={14} />}
              VALORANT {platform}
            </span>
          </div>

          <div className="mw-rank-v">V</div>
        </div>
      </section>

      <section className="mw-panel">
        <div className="mw-section-heading">
          <div>
            <small>ACHIEVEMENTS</small>
            <h2><Award size={20} /> Succès débloqués</h2>
          </div>
          <span className="mw-level-label">
            {badges.filter(b => b.unlocked).length}/{badges.length}
          </span>
        </div>

        <div className="mw-badges">
          {badges.map(badge => {
            const Icon = badge.icon

            return (
              <article key={badge.id} className={badge.unlocked ? 'unlocked' : 'locked'}>
                <div>
                  {badge.unlocked ? <Icon size={24} /> : <Lock size={21} />}
                </div>
                <strong>{badge.name}</strong>
                <span>{badge.description}</span>
                <small>{badge.unlocked ? 'DÉBLOQUÉ' : 'À DÉBLOQUER'}</small>
              </article>
            )
          })}
        </div>
      </section>

      <section className="mw-panel">
        <div className="mw-section-heading">
          <div>
            <small>LEVEL REWARDS</small>
            <h2><Gift size={20} /> Récompenses de niveau</h2>
          </div>
        </div>

        <div className="mw-rewards">
          {rewards.map(reward => {
            const Icon = reward.icon
            const unlocked = levelData.currentLevel >= reward.level

            return (
              <article key={reward.level} className={unlocked ? 'unlocked' : 'locked'}>
                <div className="mw-reward-icon">
                  {unlocked ? <Icon size={22} /> : <Lock size={20} />}
                </div>

                <div>
                  <strong>{reward.name}</strong>
                  <span>{reward.description}</span>
                  <small>NIVEAU {reward.level}</small>
                </div>

                {unlocked && <CheckCircle size={18} />}
              </article>
            )
          })}
        </div>
      </section>

      <section className="mw-panel">
        <div className="mw-section-heading">
          <div>
            <small>GAMING ACTIVITY</small>
            <h2><Gamepad2 size={20} /> Historique Arcade</h2>
          </div>
          <span className="mw-level-label">{scores.length} parties</span>
        </div>

        {scores.length === 0 ? (
          <div className="mw-empty">
            <Gamepad2 size={35} />
            <h3>Aucune partie pour le moment</h3>
            <p>Joue aux mini-jeux pour remplir ton historique !</p>
            <Link to="/arcade">Découvrir les arcades</Link>
          </div>
        ) : (
          <div className="mw-score-list">
            {scores.map(score => (
              <article key={score.id}>
                <div className="mw-score-icon"><Gamepad2 size={19} /></div>

                <div>
                  <strong>{gameNames[score.game_id] || score.game_id || 'Mini-jeu'}</strong>
                  <span>
                    <CalendarDays size={12} />
                    {score.created_at
                      ? new Date(score.created_at).toLocaleDateString('fr-FR')
                      : 'Date inconnue'}
                  </span>
                </div>

                <b>+{score.score} pts</b>
              </article>
            ))}
          </div>
        )}
      </section>

      {isOwnProfile && (
        <section className="mw-panel mw-editor">
          <div className="mw-section-heading">
            <div>
              <small>PLAYER SETTINGS</small>
              <h2><Settings size={20} /> Modifier mon profil</h2>
            </div>
          </div>

          {/* PHOTO DE PROFIL */}
          <div className="mw-avatar-editor">
            <div className="mw-avatar-preview">
              {avatarUrl
                ? <img src={avatarUrl} alt="Avatar" />
                : <UserRound size={32} />}
            </div>

            <div>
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
                onClick={() => avatarInput.current?.click()}
                disabled={uploadingAvatar}
              >
                {uploadingAvatar
                  ? 'Envoi en cours...'
                  : <><ImagePlus size={15} /> Choisir une photo</>}
              </button>
            </div>
          </div>

          {/* BANNIÈRE PERSONNALISÉE MIMI ULTRA */}
          <div className="mw-banner-editor">
            <div className="mw-banner-editor-heading">
              <div>
                <strong>Ma bannière personnalisée</strong>
                <span>Personnalise le haut de ton profil avec ta propre image.</span>
              </div>
              <span className="mw-ultra-tag">
                <Crown size={12} /> ULTRA
              </span>
            </div>

            <div className="mw-banner-editor-preview">
              {bannerUrl ? (
                <img src={bannerUrl} alt="Aperçu de ma bannière" />
              ) : (
                <div className="mw-banner-placeholder">
                  <ImageIcon size={30} />
                  <span>APERÇU DE TA BANNIÈRE</span>
                </div>
              )}
            </div>

            {canUploadBanner ? (
              <>
                <input
                  ref={bannerInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  onChange={uploadBanner}
                />

                <div className="mw-banner-actions">
                  <button
                    type="button"
                    onClick={() => bannerInput.current?.click()}
                    disabled={uploadingBanner}
                  >
                    {uploadingBanner
                      ? 'Importation en cours...'
                      : <><ImagePlus size={15} /> Choisir ma bannière</>}
                  </button>

                  {bannerUrl && (
                    <button
                      type="button"
                      className="mw-banner-remove"
                      onClick={removeBanner}
                      disabled={uploadingBanner}
                    >
                      Retirer la bannière
                    </button>
                  )}
                </div>

                <span className="mw-banner-hint">
                  Formats JPG, PNG ou WEBP · 5 Mo maximum
                </span>
              </>
            ) : (
              <div className="mw-banner-locked">
                <Lock size={16} />
                <div>
                  <strong>Fonctionnalité Mimi Ultra</strong>
                  <span>Passe à Mimi Ultra pour importer ta propre bannière.</span>
                </div>
              </div>
            )}
          </div>

          <label>Présentation</label>
          <textarea
            value={bio}
            onChange={event => setBio(event.target.value)}
            maxLength={240}
            placeholder="Présente-toi à la Mimi World..."
          />
          <span className="mw-character-count">{bio.length}/240</span>

          <label>Mon rang Valorant</label>
          <div className="mw-rank-grid">
            {rankNames.map(item => (
              <button
                type="button"
                key={item}
                className={rank === item ? 'selected' : ''}
                onClick={() => setRank(item)}
              >
                {rankIcons[item]
                  ? <img src={rankIcons[item]} alt="" />
                  : <ShieldCheck size={25} />}
                <span>{item}</span>
                {rank === item && <CheckCircle size={13} />}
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
              <Gamepad size={18} /> Console
            </button>

            <button
              type="button"
              className={platform === 'PC' ? 'selected' : ''}
              onClick={() => setPlatform('PC')}
            >
              <Monitor size={18} /> PC
            </button>
          </div>

          <button
            className="mw-save"
            onClick={saveProfile}
            disabled={saving}
          >
            {saving ? 'Enregistrement...' : 'Enregistrer mon profil'}
          </button>

          {error && <p className="mw-error">{error}</p>}
        </section>
      )}

      <nav className="mw-bottom-nav">
        <Link to="/leaderboard"><Trophy size={16} /> Classement</Link>
        <Link to="/arcade"><Gamepad2 size={16} /> Jouer</Link>
        <Link to="/top-noel"><Snowflake size={16} /> Top Noël</Link>
      </nav>
    </main>
  )
}

const styles = `
.mw-profile {
  --mw-main:#a66bff;
  --mw-light:#e5caff;
  --mw-bg:linear-gradient(135deg,#25133d,#111426 65%,#45216c);
  position:relative;
  isolation:isolate;
  overflow:hidden;
  max-width:1100px;
  min-height:100vh;
  margin:auto;
  padding:30px 5% 80px;
  color:#f7f2ff;
  background:#090a15;
}

.mw-profile * { box-sizing:border-box; }

.mw-orb {
  position:absolute;
  z-index:-1;
  width:400px;
  height:400px;
  border-radius:50%;
  filter:blur(120px);
  opacity:.15;
  pointer-events:none;
}

.orb-one { top:100px; left:-240px; background:#8d45ff; }
.orb-two { top:850px; right:-250px; background:#3a8fff; }

.mw-topbar {
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:25px;
}

.mw-logo {
  display:flex;
  align-items:center;
  gap:11px;
  text-decoration:none;
  color:white;
}

.mw-logo>span {
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid #bd9aff;
  border-radius:13px;
  background:linear-gradient(135deg,#a66bff,#55328c);
  font-size:13px;
  font-weight:1000;
}

.mw-logo div {
  display:flex;
  flex-direction:column;
  gap:4px;
}

.mw-logo strong { font-size:13px; letter-spacing:2px; }
.mw-logo small { color:#a99bbf; font-size:8px; letter-spacing:1.6px; }

.mw-settings,.mw-bottom-nav a {
  display:flex;
  align-items:center;
  gap:8px;
  padding:11px 14px;
  border:1px solid #ffffff18;
  border-radius:10px;
  color:#ded0f5;
  background:#ffffff08;
  text-decoration:none;
  font-size:11px;
  font-weight:800;
}

/* PLAYER IDENTITY */

.mw-identity {
  overflow:hidden;
  border:1px solid var(--mw-main);
  border-radius:22px;
  background:var(--mw-bg);
  box-shadow:0 20px 65px #0006;
}

.mw-cover {
  position:relative;
  height:155px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:8px;
  overflow:hidden;
  background:radial-gradient(circle at 75% 25%,#a66bff88,transparent 24%),linear-gradient(120deg,#24113e,#17152b 60%,#48226a);
}

.mw-cover:after {
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(transparent,#10101e99);
  pointer-events:none;
}

.mw-cover-stars,.mw-cover-title,.mw-cover-subtitle {
  position:relative;
  z-index:1;
}

.mw-cover-stars {
  color:var(--mw-light);
  font-size:16px;
  letter-spacing:5px;
}

.mw-cover-title {
  color:white;
  font-size:23px;
  font-weight:1000;
  letter-spacing:4px;
  text-shadow:0 3px 20px #0008;
}

.mw-cover-subtitle {
  color:#e4d4ff;
  font-size:8px;
  letter-spacing:4px;
}

.mw-cover-decoration {
  position:absolute;
  z-index:1;
  right:8%;
  top:5px;
  color:#ffffff22;
  font-size:110px;
}

.mw-custom-banner-label {
  position:absolute;
  z-index:2;
  bottom:14px;
  left:18px;
  padding:7px 11px;
  border:1px solid #ffffff40;
  border-radius:20px;
  color:white;
  background:#08081699;
  font-size:8px;
  font-weight:950;
  letter-spacing:2px;
  backdrop-filter:blur(8px);
}

.mw-identity-content {
  position:relative;
  display:flex;
  align-items:center;
  gap:22px;
  padding:0 25px 22px;
  margin-top:-39px;
}

.mw-avatar-wrap {
  position:relative;
  flex-shrink:0;
  width:120px;
  height:120px;
  display:grid;
  place-items:center;
}

.mw-avatar-frame {
  width:108px;
  height:108px;
  display:grid;
  place-items:center;
  overflow:hidden;
  border:4px solid var(--mw-frame);
  border-radius:28px;
  color:#d7c3ff;
  background:#211632;
  box-shadow:0 0 0 4px #211039,0 0 28px var(--mw-frame);
  transition:.3s;
}

.mw-avatar-frame img {
  width:100%;
  height:100%;
  object-fit:cover;
}

.mw-frame-star {
  position:absolute;
  z-index:3;
  top:-7px;
  right:-3px;
  font-size:31px;
  text-shadow:0 0 16px currentColor;
}

.mw-level-pill {
  position:absolute;
  z-index:4;
  bottom:-8px;
  left:50%;
  transform:translateX(-50%);
  padding:5px 11px;
  border:1px solid #d0b1ff;
  border-radius:20px;
  color:white;
  background:#6741a4;
  font-size:9px;
  font-weight:950;
  white-space:nowrap;
}

.mw-avatar-particles {
  position:absolute;
  inset:-5px;
  pointer-events:none;
  color:var(--mw-effect);
  animation:mw-particles 9s linear infinite;
}

.mw-avatar-particles i {
  position:absolute;
  font-style:normal;
  font-size:19px;
  text-shadow:0 0 14px currentColor;
}

.mw-avatar-particles i:nth-child(1) { top:-5px; left:15px; }
.mw-avatar-particles i:nth-child(2) { right:-4px; top:30px; }
.mw-avatar-particles i:nth-child(3) { bottom:-5px; left:40px; }
.mw-avatar-particles i:nth-child(4) { left:-5px; top:60px; }

.mw-has-effect .mw-avatar-frame {
  animation:mw-glow 2s ease-in-out infinite alternate;
}

.mw-identity-info {
  min-width:0;
  flex:1;
  padding-top:37px;
}

.mw-eyebrow {
  color:var(--mw-light);
  font-size:9px;
  font-weight:950;
  letter-spacing:2px;
}

.mw-eyebrow span { color:var(--mw-main); }

.mw-identity-info h1 {
  margin:7px 0 10px;
  color:#fff;
  font-size:clamp(25px,4vw,36px);
  font-weight:1000;
  overflow-wrap:anywhere;
}

.mw-gradient-name {
  color:transparent!important;
  background:linear-gradient(90deg,var(--mw-name),var(--mw-name-light),var(--mw-name));
  background-clip:text;
  -webkit-background-clip:text;
  animation:mw-shine 4s linear infinite;
}

.mw-tags {
  display:flex;
  flex-wrap:wrap;
  gap:7px;
}

.mw-tags span {
  display:flex;
  align-items:center;
  gap:6px;
  padding:6px 9px;
  border:1px solid #ffffff20;
  border-radius:20px;
  color:#e4d8f8;
  background:#ffffff0b;
  font-size:9px;
  font-weight:900;
}

.mw-tags .plan-plus {
  color:#f5d894;
  border-color:#d6ad5966;
  background:#d6ad5915;
}

.mw-tags .plan-ultra {
  color:#dfc5ff;
  border-color:#bc8cff77;
  background:#9b6bff25;
}

.mw-identity-info p {
  margin:12px 0 0;
  color:#b8aecb;
  font-size:12px;
  line-height:1.7;
  overflow-wrap:anywhere;
}

.mw-identity-level {
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:3px;
  padding:13px;
  border:1px solid #ffffff18;
  border-radius:14px;
  background:#ffffff09;
}

.mw-identity-level span {
  color:#b9a2df;
  font-size:8px;
  font-weight:900;
  letter-spacing:1px;
}

.mw-identity-level strong { color:white; font-size:29px; }
.mw-identity-level small { color:#b5a6cb; font-size:9px; }

.mw-identity-bottom {
  display:flex;
  justify-content:space-between;
  gap:10px;
  padding:12px 22px;
  border-top:1px solid #ffffff18;
  color:#b7a5d2;
  font-size:8px;
  font-weight:900;
  letter-spacing:1.6px;
}

.mw-identity-bottom span:first-child {
  display:flex;
  align-items:center;
  gap:6px;
}

/* EQUIPPED COSMETICS */

.mw-equipped {
  margin:16px 0 20px;
  padding:17px;
  border:1px solid #ffffff16;
  border-radius:16px;
  background:#121426;
}

.mw-equipped-title {
  display:flex;
  align-items:center;
  gap:8px;
  margin-bottom:13px;
  color:#d2b7ff;
  font-size:10px;
  font-weight:950;
  letter-spacing:1.5px;
}

.mw-equipped-grid {
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:8px;
}

.mw-equipped-grid>div {
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:10px;
  border:1px solid #ffffff12;
  border-radius:10px;
  background:#ffffff05;
  color:#a99bbd;
}

.mw-equipped-grid>div.has-cosmetic {
  border-color:#a66bff66;
  background:#a66bff12;
  color:#d5b9ff;
}

.mw-equipped-grid span { font-size:9px; }

.mw-equipped-grid strong {
  overflow:hidden;
  color:#f1e8ff;
  font-size:10px;
  text-overflow:ellipsis;
  white-space:nowrap;
}

.mw-shop-link {
  display:inline-flex;
  align-items:center;
  gap:7px;
  margin-top:13px;
  color:#d1b3ff;
  text-decoration:none;
  font-size:11px;
  font-weight:900;
}

/* STATS */

.mw-stat-grid {
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:12px;
  margin-bottom:20px;
}

.mw-stat-grid article {
  display:flex;
  align-items:center;
  gap:12px;
  padding:16px;
  border:1px solid #ffffff13;
  border-radius:14px;
  background:#14182b;
}

.mw-stat-icon {
  width:42px;
  height:42px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:12px;
}

.mw-stat-icon svg { width:20px; }
.mw-stat-icon.purple { color:#c7a6ff; background:#9b6bff20; }
.mw-stat-icon.blue { color:#80c5ff; background:#409bff20; }
.mw-stat-icon.pink { color:#ff9bdc; background:#ff65c720; }

.mw-stat-grid article div:last-child {
  display:flex;
  flex-direction:column;
  gap:4px;
  min-width:0;
}

.mw-stat-grid strong { font-size:21px; }
.mw-stat-grid span { color:#a5a0b9; font-size:10px; }

/* PANELS */

.mw-panel {
  margin-bottom:17px;
  padding:22px;
  border:1px solid #ffffff14;
  border-radius:17px;
  background:linear-gradient(145deg,#171b30,#111426);
}

.mw-section-heading {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-bottom:19px;
  color:#c4a4ff;
}

.mw-section-heading small {
  color:#a98be7;
  font-size:8px;
  font-weight:950;
  letter-spacing:2px;
}

.mw-section-heading h2 {
  display:flex;
  align-items:center;
  gap:9px;
  margin:6px 0 0;
  color:#f5efff;
  font-size:19px;
}

.mw-level-label {
  padding:7px 10px;
  border:1px solid #a77aff55;
  border-radius:20px;
  color:#d5bbff;
  background:#9b6bff18;
  font-size:9px;
  font-weight:950;
  white-space:nowrap;
}

.mw-xp-line {
  display:flex;
  justify-content:space-between;
  gap:12px;
  margin:20px 0 10px;
}

.mw-xp-line strong { color:#d4b8ff; font-size:19px; }
.mw-xp-line span { color:#a5a0b9; font-size:10px; }

.mw-xp-track {
  height:11px;
  overflow:hidden;
  border-radius:20px;
  background:#080b17;
}

.mw-xp-track div {
  height:100%;
  border-radius:20px;
  background:linear-gradient(90deg,#7048d8,#bd83ff,#6abaff);
  box-shadow:0 0 16px #a77aff66;
  transition:width .5s;
}

.mw-xp-foot {
  display:flex;
  justify-content:space-between;
  margin-top:8px;
  color:#85849f;
  font-size:9px;
}

.mw-next-reward {
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:7px;
  margin-top:16px;
  padding:11px;
  border:1px solid #a77aff30;
  border-radius:10px;
  color:#b9b0ca;
  background:#9b6bff0c;
  font-size:10px;
}

.mw-next-reward svg,.mw-next-reward strong { color:#c4a4ff; }

/* VALORANT */

.mw-valorant {
  position:relative;
  display:flex;
  align-items:center;
  gap:18px;
  overflow:hidden;
  padding:18px;
  border:1px solid #a77aff25;
  border-radius:14px;
  background:linear-gradient(110deg,#252044,#151a30);
}

.mw-rank-icon {
  width:76px;
  height:76px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:16px;
  color:#c2a1ff;
  background:#9b6bff18;
}

.mw-rank-icon img {
  width:100%;
  height:100%;
  object-fit:contain;
}

.mw-valorant>div:nth-child(2) {
  position:relative;
  z-index:1;
}

.mw-valorant small {
  color:#a99acb;
  font-size:8px;
  letter-spacing:1.5px;
}

.mw-valorant h3 { margin:5px 0; font-size:23px; }

.mw-valorant span {
  display:flex;
  align-items:center;
  gap:7px;
  color:#aaa8c2;
  font-size:10px;
}

.mw-rank-v {
  position:absolute;
  right:20px;
  color:#ffffff08;
  font-size:100px;
  font-weight:1000;
}

/* BADGES AND REWARDS */

.mw-badges {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(140px,1fr));
  gap:10px;
}

.mw-badges article {
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:8px;
  padding:16px 9px;
  border:1px solid #ffffff13;
  border-radius:13px;
  background:#ffffff05;
  text-align:center;
}

.mw-badges article>div {
  width:45px;
  height:45px;
  display:grid;
  place-items:center;
  border-radius:14px;
  color:#bba0ff;
  background:#9b6bff18;
}

.mw-badges strong { font-size:11px; }
.mw-badges span { min-height:25px; color:#a5a0b9; font-size:9px; }
.mw-badges small { color:#b99aff; font-size:8px; font-weight:950; letter-spacing:1px; }
.mw-badges .locked { opacity:.4; filter:grayscale(.8); }
.mw-badges .unlocked { border-color:#a77aff44; background:#9b6bff0c; }

.mw-rewards {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:10px;
}

.mw-rewards article {
  display:flex;
  align-items:center;
  gap:11px;
  min-width:0;
  padding:13px;
  border:1px solid #ffffff13;
  border-radius:12px;
  background:#ffffff05;
}

.mw-rewards article.unlocked {
  border-color:#a77aff55;
  background:#9b6bff0d;
}

.mw-rewards article.locked { opacity:.5; }

.mw-reward-icon {
  width:40px;
  height:40px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  border-radius:11px;
  color:#c2a0ff;
  background:#9b6bff19;
}

.mw-rewards article>div:nth-child(2) {
  display:flex;
  flex:1;
  flex-direction:column;
  gap:5px;
  min-width:0;
}

.mw-rewards strong { font-size:10px; }
.mw-rewards span { color:#a5a0b9; font-size:9px; }
.mw-rewards small { color:#b99aff; font-size:8px; font-weight:900; }
.mw-rewards article>svg { flex-shrink:0; color:#a8e7c1; }

/* ARCADE */

.mw-empty,.mw-state {
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:11px;
  min-height:180px;
  padding:24px;
  border-radius:13px;
  color:#b99aff;
  background:#ffffff05;
  text-align:center;
}

.mw-empty h3,.mw-state h1 { margin:0; color:#f5efff; }
.mw-empty p,.mw-state p { color:#a5a0b9; font-size:11px; }
.mw-empty a,.mw-state a { color:#c5a5ff; font-size:11px; font-weight:850; text-decoration:none; }

.mw-score-list {
  display:flex;
  flex-direction:column;
  gap:9px;
}

.mw-score-list article {
  display:flex;
  align-items:center;
  gap:12px;
  padding:12px;
  border:1px solid #ffffff10;
  border-radius:11px;
  background:#ffffff05;
}

.mw-score-icon {
  width:40px;
  height:40px;
  display:grid;
  place-items:center;
  border-radius:11px;
  color:#b99aff;
  background:#9b6bff18;
}

.mw-score-list article>div:nth-child(2) {
  display:flex;
  flex:1;
  flex-direction:column;
  gap:5px;
  min-width:0;
}

.mw-score-list strong { font-size:11px; }

.mw-score-list span {
  display:flex;
  align-items:center;
  gap:5px;
  color:#a5a0b9;
  font-size:9px;
}

.mw-score-list b {
  color:#c5a5ff;
  font-size:11px;
  white-space:nowrap;
}

/* EDITOR */

.mw-editor {
  display:flex;
  flex-direction:column;
  gap:10px;
}

.mw-editor label {
  margin-top:7px;
  color:#c1a4ff;
  font-size:11px;
  font-weight:850;
}

.mw-avatar-editor {
  display:flex;
  align-items:center;
  gap:15px;
  padding:14px;
  border:1px solid #ffffff13;
  border-radius:13px;
  background:#ffffff05;
}

.mw-avatar-preview {
  width:68px;
  height:68px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  overflow:hidden;
  border:2px solid #a77aff;
  border-radius:17px;
  color:#c3a1ff;
  background:#201b38;
}

.mw-avatar-preview img {
  width:100%;
  height:100%;
  object-fit:cover;
}

.mw-avatar-editor>div:last-child {
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:7px;
}

.mw-avatar-editor strong { font-size:12px; }
.mw-avatar-editor span { color:#a5a0b9; font-size:9px; }

.mw-avatar-editor button,.mw-save {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  padding:10px 13px;
  border:1px solid #a77aff66;
  border-radius:9px;
  color:white;
  background:#7048bd;
  font-size:10px;
  font-weight:900;
  cursor:pointer;
}

/* BANNIÈRE PERSONNALISÉE */

.mw-banner-editor {
  display:flex;
  flex-direction:column;
  gap:12px;
  padding:15px;
  border:1px solid #a77aff45;
  border-radius:14px;
  background:linear-gradient(135deg,#9b6bff0c,#ffffff05);
}

.mw-banner-editor-heading {
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
}

.mw-banner-editor-heading>div {
  display:flex;
  flex-direction:column;
  gap:5px;
}

.mw-banner-editor-heading strong {
  color:#f4eaff;
  font-size:13px;
}

.mw-banner-editor-heading span {
  color:#aaa0bd;
  font-size:9px;
}

.mw-ultra-tag {
  display:flex;
  align-items:center;
  gap:5px;
  flex-shrink:0;
  padding:7px 9px;
  border:1px solid #bc8cff77;
  border-radius:20px;
  color:#dfc5ff!important;
  background:#9b6bff25;
  font-size:9px!important;
  font-weight:950;
  letter-spacing:1px;
}

.mw-banner-editor-preview {
  width:100%;
  height:135px;
  overflow:hidden;
  border:1px solid #a77aff66;
  border-radius:11px;
  background:#171329;
}

.mw-banner-editor-preview img {
  width:100%;
  height:100%;
  object-fit:cover;
}

.mw-banner-placeholder {
  height:100%;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:9px;
  color:#b99aff;
  background:radial-gradient(circle at center,#a66bff18,transparent 65%);
}

.mw-banner-placeholder span {
  font-size:9px;
  font-weight:900;
  letter-spacing:1.5px;
}

.mw-banner-actions {
  display:flex;
  flex-wrap:wrap;
  gap:9px;
}

.mw-banner-actions button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  padding:11px 14px;
  border:1px solid #a77aff66;
  border-radius:9px;
  color:white;
  background:#7048bd;
  font-size:10px;
  font-weight:900;
  cursor:pointer;
}

.mw-banner-actions button:disabled {
  opacity:.5;
  cursor:wait;
}

.mw-banner-actions .mw-banner-remove {
  border-color:#ff8b9b55;
  color:#ffb5c0;
  background:#ff6b8312;
}

.mw-banner-hint {
  color:#9288a7;
  font-size:9px;
}

.mw-banner-locked {
  display:flex;
  align-items:center;
  gap:10px;
  padding:12px;
  border:1px solid #a77aff30;
  border-radius:10px;
  color:#d5b9ff;
  background:#9b6bff12;
}

.mw-banner-locked>div {
  display:flex;
  flex-direction:column;
  gap:4px;
}

.mw-banner-locked strong {
  color:#e5d4ff;
  font-size:10px;
}

.mw-banner-locked span {
  color:#aaa0bd;
  font-size:9px;
}

.mw-editor textarea {
  width:100%;
  min-height:90px;
  padding:12px;
  border:1px solid #ffffff1c;
  border-radius:10px;
  color:white;
  background:#0c1020;
  font:inherit;
  font-size:12px;
  resize:vertical;
}

.mw-character-count {
  align-self:flex-end;
  color:#a5a0b9;
  font-size:9px;
}

.mw-rank-grid {
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:8px;
}

.mw-rank-grid button {
  position:relative;
  min-width:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:6px;
  padding:9px 3px;
  border:1px solid #ffffff17;
  border-radius:10px;
  color:#aaa7c0;
  background:#0d1121;
  cursor:pointer;
}

.mw-rank-grid button.selected {
  border-color:#b28aff;
  color:#d6c1ff;
  background:#9b6bff18;
}

.mw-rank-grid img {
  width:43px;
  height:43px;
  object-fit:contain;
}

.mw-rank-grid span {
  font-size:9px;
  font-weight:800;
  text-align:center;
}

.mw-rank-grid button>svg:last-child {
  position:absolute;
  top:3px;
  right:3px;
}

.mw-platforms {
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:9px;
}

.mw-platforms button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:13px;
  border:1px solid #ffffff17;
  border-radius:10px;
  color:#aaa7c0;
  background:#0d1121;
  cursor:pointer;
}

.mw-platforms button.selected {
  border-color:#b28aff;
  color:#d6c1ff;
  background:#9b6bff18;
}

.mw-save {
  width:100%;
  margin-top:10px;
  padding:13px;
}

.mw-save:disabled,.mw-avatar-editor button:disabled {
  opacity:.5;
  cursor:wait;
}

.mw-error {
  color:#ff9b9b;
  font-size:11px;
  overflow-wrap:anywhere;
}

.mw-bottom-nav {
  display:flex;
  flex-wrap:wrap;
  gap:9px;
  margin-top:24px;
}

.mw-settings:hover,.mw-bottom-nav a:hover {
  border-color:#a77aff;
  color:white;
}

.mw-spin { animation:mw-rotate 1s linear infinite; }

@keyframes mw-rotate {
  to { transform:rotate(360deg); }
}

@keyframes mw-particles {
  to { transform:rotate(360deg); }
}

@keyframes mw-glow {
  from { filter:drop-shadow(0 0 5px var(--mw-effect)); }
  to { filter:drop-shadow(0 0 17px var(--mw-effect)); }
}

@keyframes mw-shine {
  50% { filter:brightness(1.4); }
}

@media(max-width:700px) {
  .mw-profile { padding:20px 4% 60px; }

  .mw-identity-content {
    flex-wrap:wrap;
    gap:13px;
    padding:0 15px 18px;
  }

  .mw-avatar-wrap { width:88px; height:88px; }
  .mw-avatar-frame { width:80px; height:80px; border-radius:21px; }
  .mw-identity-info { padding-top:38px; }
  .mw-identity-info h1 { font-size:23px; }
  .mw-identity-level { margin-left:auto; }
  .mw-cover { height:125px; }
  .mw-cover-title { font-size:17px; }
  .mw-equipped-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .mw-stat-grid { grid-template-columns:1fr; }
  .mw-stat-grid article { padding:12px; }
  .mw-panel { padding:16px; }
  .mw-rewards { grid-template-columns:1fr; }
  .mw-rank-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .mw-xp-line { align-items:flex-start; flex-direction:column; }
}

@media(max-width:390px) {
  .mw-identity-level { display:none; }
  .mw-identity-info { flex-basis:100%; padding-top:12px; }
  .mw-cover { height:110px; }
  .mw-banner-editor-heading { align-items:flex-start; }
}
`