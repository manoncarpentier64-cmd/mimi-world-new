
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Crown, Sparkles, Lock, CheckCircle, RefreshCw,
  Frame, Image as ImageIcon, Palette, Type,
  WandSparkles, ArrowLeft, ShoppingBag, Gem,
  Eye, Zap, X, Search, ShieldCheck, UserRound,
  RotateCcw, Monitor
} from 'lucide-react'

const categories = [
  { id: 'all', label: 'Tout', icon: Sparkles },
  { id: 'frame', label: 'Cadres', icon: Frame },
  { id: 'banner', label: 'Bannières', icon: ImageIcon },
  { id: 'theme', label: 'Thèmes', icon: Palette },
  { id: 'name_color', label: 'Pseudo', icon: Type },
  { id: 'effect', label: 'Effets', icon: WandSparkles }
]

const categoryColumns = {
  frame: 'frame_id',
  banner: 'banner_id',
  theme: 'theme_id',
  name_color: 'name_color_id',
  effect: 'effect_id'
}

const planLabels = {
  free: 'GRATUIT',
  plus: 'MIMI PLUS',
  ultra: 'MIMI ULTRA'
}

const palettes = {
  purple: {
    dark: '#17052f',
    main: '#9d42ff',
    light: '#edcaff',
    background: 'linear-gradient(135deg,#211039,#111426 65%,#34145b)'
  },
  pink: {
    dark: '#360b31',
    main: '#ff64c7',
    light: '#ffe0f4',
    background: 'linear-gradient(135deg,#3b1538,#211326 65%,#63214d)'
  },
  gold: {
    dark: '#291707',
    main: '#ffbf45',
    light: '#fff0b0',
    background: 'linear-gradient(135deg,#35230f,#171522 65%,#604018)'
  },
  ice: {
    dark: '#071d38',
    main: '#54d9ff',
    light: '#d5f8ff',
    background: 'linear-gradient(135deg,#102b48,#101729 65%,#174b69)'
  }
}

function getStyle(item) {
  const name = `${item?.name || ''} ${item?.id || ''}`.toLowerCase()

  if (/pink|rose|cherry|papillon|fleur|love/.test(name)) return 'pink'
  if (/gold|royal|couronne|dore|doré|or\b/.test(name)) return 'gold'
  if (/ice|winter|frozen|crystal|lune|moon|aurora|glace/.test(name)) return 'ice'

  return 'purple'
}

function CosmeticArtwork({ item }) {
  const palette = palettes[getStyle(item)]

  const symbols = {
    frame: '✧',
    banner: '✦',
    theme: '◈',
    name_color: 'Aa',
    effect: '✺'
  }

  return (
    <div
      className="mw-artwork"
      style={{
        '--art-main': palette.main,
        '--art-light': palette.light,
        '--art-dark': palette.dark,
        background: `radial-gradient(circle at 50% 40%,${palette.main}55,transparent 55%),linear-gradient(135deg,${palette.dark},#100b1b)`
      }}
    >
      <div className="mw-art-stars">✦　·　✧　·　✦</div>
      <div className="mw-art-symbol">{symbols[item.category] || '✦'}</div>
      <div className="mw-art-name">{item.name}</div>
      <div className="mw-art-category">{item.category.replace('_', ' ')}</div>
    </div>
  )
}

function getItemById(cosmetics, id) {
  if (!id) return null
  return cosmetics.find(item => item.id === id) || null
}

export default function PremiumShop() {
  const [cosmetics, setCosmetics] = useState([])
  const [customization, setCustomization] = useState({})
  const [membership, setMembership] = useState('free')
  const [isAdmin, setIsAdmin] = useState(false)

  const [profile, setProfile] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [equipping, setEquipping] = useState('')
  const [previewItem, setPreviewItem] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    loadShop()
  }, [])

  async function loadShop() {
    setLoading(true)
    setError('')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError

      const user = authData?.user

      if (!user) {
        setError('Connecte-toi pour accéder à la boutique.')
        return
      }

      const [
        cosmeticResult,
        subscriptionResult,
        profileResult,
        customizationResult
      ] = await Promise.all([
        supabase
          .from('premium_cosmetics')
          .select('*')
          .eq('is_active', true)
          .order('name'),

        supabase
          .from('member_subscriptions')
          .select('plan,status,current_period_end,updated_at')
          .eq('user_id', user.id)
          .in('status', ['active', 'trialing'])
          .order('updated_at', { ascending: false }),

        supabase
          .from('profiles')
          .select('username,avatar_url,bio,role')
          .eq('id', user.id)
          .maybeSingle(),

        supabase
          .from('profile_customizations')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()
      ])

      if (cosmeticResult.error) throw cosmeticResult.error
      if (subscriptionResult.error) throw subscriptionResult.error
      if (profileResult.error) throw profileResult.error
      if (customizationResult.error) throw customizationResult.error

      const now = new Date()

      const validSubscription = (subscriptionResult.data || []).find(sub => {
        const notExpired =
          !sub.current_period_end ||
          new Date(sub.current_period_end) > now

        return notExpired && ['free', 'plus', 'ultra'].includes(sub.plan)
      })

      setMembership(validSubscription?.plan || 'free')
      setIsAdmin(profileResult.data?.role === 'admin')
      setProfile(profileResult.data || {})
      setCosmetics(cosmeticResult.data || [])
      setCustomization(customizationResult.data || {})
    } catch (err) {
      console.error(err)
      setError(err.message || 'Impossible de charger la boutique.')
    } finally {
      setLoading(false)
    }
  }

  function canUse(item) {
    if (isAdmin) return true
    if (item.required_plan === 'free') return true

    if (item.required_plan === 'plus') {
      return membership === 'plus' || membership === 'ultra'
    }

    if (item.required_plan === 'ultra') {
      return membership === 'ultra'
    }

    return false
  }

  function isEquipped(item) {
    const column = categoryColumns[item.category]
    return column && customization?.[column] === item.id
  }

  function getCurrentItem(category) {
    const column = categoryColumns[category]
    return getItemById(cosmetics, customization?.[column])
  }

  function getDisplayedItem(category) {
    if (previewItem?.category === category) return previewItem
    return getCurrentItem(category)
  }

  const displayedFrame = getDisplayedItem('frame')
  const displayedBanner = getDisplayedItem('banner')
  const displayedTheme = getDisplayedItem('theme')
  const displayedNameColor = getDisplayedItem('name_color')
  const displayedEffect = getDisplayedItem('effect')

  const themePalette = displayedTheme
    ? palettes[getStyle(displayedTheme)]
    : null

  const framePalette = displayedFrame
    ? palettes[getStyle(displayedFrame)]
    : palettes.purple

  const bannerPalette = displayedBanner
    ? palettes[getStyle(displayedBanner)]
    : null

  const namePalette = displayedNameColor
    ? palettes[getStyle(displayedNameColor)]
    : null

  const effectPalette = displayedEffect
    ? palettes[getStyle(displayedEffect)]
    : null

  const previewStyle = useMemo(() => ({
    '--profile-main': themePalette?.main || '#9b6bff',
    '--profile-light': themePalette?.light || '#edcaff',
    '--profile-background': themePalette?.background ||
      'linear-gradient(145deg,#1b1d38,#101426 70%)',
    '--frame-main': framePalette.main,
    '--frame-light': framePalette.light,
    '--banner-main': bannerPalette?.main || '#9b6bff',
    '--banner-light': bannerPalette?.light || '#edcaff',
    '--name-main': namePalette?.main || '#d8c2ff',
    '--name-light': namePalette?.light || '#ffffff',
    '--effect-main': effectPalette?.main || '#9b6bff'
  }), [
    themePalette,
    framePalette,
    bannerPalette,
    namePalette,
    effectPalette
  ])

  async function equip(item) {
    if (!canUse(item)) {
      setMessage(
        `Un abonnement ${planLabels[item.required_plan] || item.required_plan} est nécessaire.`
      )
      return
    }

    setEquipping(item.id)
    setMessage('')
    setError('')

    try {
      const { error: equipError } = await supabase.rpc(
        'equip_profile_cosmetic',
        {
          p_category: item.category,
          p_cosmetic_id: item.id
        }
      )

      if (equipError) throw equipError

      const column = categoryColumns[item.category]

      setCustomization(previous => ({
        ...previous,
        [column]: item.id
      }))

      setPreviewItem(null)
      setMessage(`${item.name} est maintenant équipé sur ton profil !`)
    } catch (err) {
      setError(err.message || "Impossible d'équiper cet objet.")
    } finally {
      setEquipping('')
    }
  }

  async function unequip(category) {
    setEquipping(category)
    setError('')
    setMessage('')

    try {
      const { error: equipError } = await supabase.rpc(
        'equip_profile_cosmetic',
        {
          p_category: category,
          p_cosmetic_id: null
        }
      )

      if (equipError) throw equipError

      const column = categoryColumns[category]

      setCustomization(previous => ({
        ...previous,
        [column]: null
      }))

      setPreviewItem(null)
      setMessage('Personnalisation retirée de ton profil.')
    } catch (err) {
      setError(err.message || 'Impossible de retirer cet objet.')
    } finally {
      setEquipping('')
    }
  }

  const visibleItems = cosmetics.filter(item => {
    const categoryMatch =
      activeCategory === 'all' || item.category === activeCategory

    const searchMatch =
      `${item.name} ${item.description || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())

    return categoryMatch && searchMatch
  })

  const equippedCount = cosmetics.filter(isEquipped).length

  const previewing = Boolean(previewItem)

  return (
    <main className="mw-shop">
      <style>{styles}</style>

      <div className="mw-container">
        <Link to="/premium" className="mw-back">
          <ArrowLeft size={17} /> Retour au Premium
        </Link>

        <section className="mw-hero">
          <div className="mw-hero-icon">
            <ShoppingBag size={34} />
          </div>

          <h1>La boutique Mimi World</h1>
          <p>
            Personnalise ton profil et crée une identité qui te ressemble.
          </p>

          <div className="mw-membership">
            <Crown size={15} />
            TON COMPTE : {isAdmin ? 'ADMINISTRATEUR' : planLabels[membership]}
          </div>
        </section>

        <div className="mw-stats">
          <div className="mw-stat">
            <Gem size={19} />
            <span><strong>{cosmetics.length}</strong> cosmétiques</span>
          </div>

          <div className="mw-stat">
            <CheckCircle size={19} />
            <span><strong>{equippedCount}</strong> équipés</span>
          </div>

          <div className="mw-stat">
            <ShieldCheck size={19} />
            <span>Collections Plus et Ultra</span>
          </div>
        </div>

        {message && <div className="mw-message">{message}</div>}
        {error && <div className="mw-error">{error}</div>}

        {!loading && profile && (
          <section className="mw-live-section">
            <div className="mw-live-heading">
              <div>
                <span>APERÇU EN DIRECT</span>
                <h2><Eye size={21} /> Ton profil personnalisé</h2>
                <p>
                  Essaie les cosmétiques : ton aperçu change sans modifier ton vrai profil.
                </p>
              </div>

              {previewing && (
                <button
                  className="mw-reset-preview"
                  onClick={() => setPreviewItem(null)}
                >
                  <RotateCcw size={15} /> Annuler l'essai
                </button>
              )}
            </div>

            {previewing && (
              <div className="mw-preview-notice">
                <Sparkles size={16} />
                Tu essaies : <strong>{previewItem.name}</strong>.
                Ce changement n'est pas encore enregistré.
              </div>
            )}

            <div
              className={`mw-live-profile ${displayedEffect ? 'has-effect' : ''}`}
              style={previewStyle}
            >
              <div
                className="mw-live-banner"
                style={displayedBanner ? {
                  background: `radial-gradient(circle at 80% 30%,${bannerPalette.light}99,transparent 20%),radial-gradient(circle at 20% 80%,${bannerPalette.main}99,transparent 40%),linear-gradient(120deg,${bannerPalette.dark},#111426 65%,${bannerPalette.main})`
                } : {}}
              >
                <div className="mw-banner-stars">✦　✧　·　✦　·　✧</div>
                <span>{displayedBanner?.name || 'MIMI WORLD'}</span>
                <small>YOUR OWN UNIVERSE</small>
              </div>

              <div className="mw-live-content">
                <div className={`mw-live-avatar ${displayedEffect ? 'effect-on' : ''}`}>
                  <div
                    className="mw-live-avatar-frame"
                    style={{
                      borderColor: framePalette.main,
                      boxShadow: `0 0 0 3px ${framePalette.dark},0 0 25px ${framePalette.main}88`
                    }}
                  >
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt="Ton avatar" />
                    ) : (
                      <UserRound size={48} />
                    )}
                  </div>

                  {displayedFrame && (
                    <div
                      className="mw-frame-decoration"
                      style={{ color: framePalette.light }}
                    >
                      ✦
                    </div>
                  )}

                  {displayedEffect && (
                    <div className="mw-avatar-effect">
                      <span>✦</span>
                      <span>✧</span>
                      <span>·</span>
                      <span>✦</span>
                    </div>
                  )}
                </div>

                <div className="mw-live-details">
                  <div className="mw-live-label">PLAYER PROFILE</div>

                  <h3
                    className={displayedNameColor ? 'gradient-name' : ''}
                    style={displayedNameColor ? {
                      backgroundImage: `linear-gradient(90deg,${namePalette.main},${namePalette.light},${namePalette.main})`
                    } : {}}
                  >
                    {profile.username || 'Membre'}
                  </h3>

                  <div className="mw-live-tags">
                    <span><UserRound size={12} /> Membre</span>
                    {membership !== 'free' && (
                      <span><Crown size={12} /> {planLabels[membership]}</span>
                    )}
                    {isAdmin && <span><ShieldCheck size={12} /> Admin</span>}
                  </div>

                  <p>
                    {profile.bio || 'Bienvenue sur mon profil Mimi World !'}
                  </p>
                </div>
              </div>

              <div className="mw-live-footer">
                <span><Sparkles size={13} /> MIMI WORLD</span>
                <span>PROFIL PERSONNALISÉ</span>
              </div>
            </div>

            <div className="mw-active-cosmetics">
              {[
                ['Cadre', displayedFrame],
                ['Bannière', displayedBanner],
                ['Thème', displayedTheme],
                ['Pseudo', displayedNameColor],
                ['Effet', displayedEffect]
              ].map(([label, item]) => (
                <div key={label} className={item ? 'active' : ''}>
                  <span>{label}</span>
                  <strong>{item?.name || 'Par défaut'}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mw-heading">
          <h2><Sparkles size={21} /> Toutes les collections</h2>
          <span>{visibleItems.length} résultats</span>
        </div>

        <div className="mw-search">
          <Search size={17} />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Rechercher un cosmétique..."
          />
        </div>

        <div className="mw-categories">
          {categories.map(category => {
            const Icon = category.icon

            return (
              <button
                key={category.id}
                className={`mw-category ${activeCategory === category.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(category.id)}
              >
                <Icon size={16} /> {category.label}
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="mw-empty">
            <RefreshCw className="mw-spin" size={27} />
            <p>Chargement de la boutique...</p>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="mw-empty">
            <ShoppingBag size={35} />
            <p>Aucun cosmétique trouvé.</p>
          </div>
        ) : (
          <div className="mw-grid">
            {visibleItems.map(item => {
              const available = canUse(item)
              const equipped = isEquipped(item)
              const isTrying = previewItem?.id === item.id
              const planClass = item.required_plan || 'free'

              return (
                <article
                  className={`mw-card ${isTrying ? 'trying' : ''}`}
                  key={item.id}
                >
                  <div className="mw-preview">
                    <CosmeticArtwork item={item} />

                    {isTrying && (
                      <div className="mw-trying-label">
                        <Eye size={13} /> ESSAI EN COURS
                      </div>
                    )}

                    {equipped && (
                      <div className="mw-equipped-label">
                        <CheckCircle size={13} /> ÉQUIPÉ
                      </div>
                    )}
                  </div>

                  <div className="mw-info">
                    <div className="mw-topline">
                      <span className={`mw-plan ${planClass}`}>
                        {planLabels[planClass] || planClass.toUpperCase()}
                      </span>
                    </div>

                    <h3>{item.name}</h3>
                    <p>
                      {item.description ||
                        'Une personnalisation exclusive pour ton profil.'}
                    </p>

                    <button
                      className={`mw-btn secondary ${isTrying ? 'trying-button' : ''}`}
                      onClick={() => setPreviewItem(item)}
                    >
                      <Eye size={15} />
                      {isTrying ? 'Aperçu actif' : 'Essayer sur mon profil'}
                    </button>

                    <button
                      className={`mw-btn ${!available ? 'locked' : ''} ${equipped ? 'equipped' : ''}`}
                      disabled={equipping !== '' || !available || equipped}
                      onClick={() => equip(item)}
                    >
                      {equipping === item.id ? (
                        <RefreshCw size={15} className="mw-spin" />
                      ) : equipped ? (
                        <><CheckCircle size={15} /> Déjà équipé</>
                      ) : !available ? (
                        <><Lock size={15} /> Abonnement requis</>
                      ) : (
                        <><Zap size={15} /> Équiper définitivement</>
                      )}
                    </button>

                    {equipped && (
                      <button
                        className="mw-btn remove-button"
                        disabled={equipping !== ''}
                        onClick={() => unequip(item.category)}
                      >
                        Retirer du profil
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="mw-footer">
          <p>Les essais sont temporaires. Seul le bouton Équiper enregistre ton choix.</p>
          <Link to="/profile">Voir mon profil →</Link>
        </div>
      </div>
    </main>
  )
}

const styles = `
.mw-shop {
  min-height:100vh;
  padding:30px 5% 70px;
  color:#fff;
  background:radial-gradient(ellipse at 50% 0%,#7130a855,transparent 45%),#0b0712;
}
.mw-shop * { box-sizing:border-box; }
.mw-container { max-width:1450px; margin:auto; }
.mw-back {
  display:inline-flex; gap:8px; align-items:center;
  color:#d0b4ee; text-decoration:none; margin-bottom:24px;
  font-size:13px;
}
.mw-hero {
  text-align:center; padding:48px 20px 38px;
  border:1px solid #c18bff55; border-radius:26px;
  background:radial-gradient(ellipse at 50% 110%,#a65de65a,transparent 65%),linear-gradient(135deg,#28133d,#150d21);
  box-shadow:0 20px 70px #0007;
}
.mw-hero-icon {
  width:75px; height:75px; display:grid; place-items:center;
  margin:0 auto 17px; border-radius:23px;
  background:linear-gradient(135deg,#c18aff,#7040a6);
}
.mw-hero h1 { font-size:clamp(30px,5vw,47px); margin:0 0 12px; font-weight:950; }
.mw-hero p { color:#d1bee3; margin:0; font-size:14px; }
.mw-membership {
  display:inline-flex; align-items:center; gap:8px;
  margin-top:22px; padding:10px 17px;
  border:1px solid #ffffff25; border-radius:30px;
  background:#ffffff0d; color:#ead9ff;
  font-size:10px; font-weight:950;
}
.mw-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:22px 0 35px; }
.mw-stat {
  display:flex; justify-content:center; align-items:center; gap:10px;
  padding:15px; border:1px solid #ffffff16;
  border-radius:14px; background:#ffffff08;
  color:#cfc1df; font-size:12px;
}
.mw-stat svg { color:#c18aff; }
.mw-stat strong { color:white; font-size:17px; }
.mw-heading {
  display:flex; justify-content:space-between; align-items:center;
  gap:12px; margin:30px 0 17px;
}
.mw-heading h2 { display:flex; align-items:center; gap:9px; font-size:21px; margin:0; }
.mw-heading h2 svg { color:#c18aff; }
.mw-search {
  display:flex; align-items:center; gap:10px;
  margin-bottom:18px; padding:13px 15px;
  border:1px solid #ffffff20; border-radius:12px;
  background:#ffffff08; color:#bda9d1;
}
.mw-search input {
  width:100%; border:0; outline:0;
  background:transparent; color:white; font-size:13px;
}
.mw-categories { display:flex; flex-wrap:wrap; gap:9px; margin:18px 0 25px; }
.mw-category {
  display:flex; align-items:center; gap:8px;
  padding:11px 15px; border:1px solid #ffffff1b;
  border-radius:11px; color:#c8bed8; background:#ffffff08;
  cursor:pointer; font-size:12px; font-weight:750;
}
.mw-category.active {
  color:white; border-color:#bd8aff;
  background:linear-gradient(135deg,#9659c9,#613b8c);
}
.mw-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(245px,1fr)); gap:18px; }
.mw-card {
  overflow:hidden; border:1px solid #ffffff18;
  border-radius:17px; background:linear-gradient(160deg,#211a2d,#14101c);
  transition:.22s;
}
.mw-card:hover { transform:translateY(-4px); border-color:#b47ce4a0; }
.mw-card.trying { border-color:#c18aff; box-shadow:0 0 22px #a45bff25; }
.mw-preview { height:185px; position:relative; overflow:hidden; background:#170c25; }
.mw-artwork {
  width:100%; height:100%; display:flex;
  flex-direction:column; align-items:center; justify-content:center;
  gap:8px; position:relative; overflow:hidden;
}
.mw-artwork:before,.mw-artwork:after {
  content:""; position:absolute; width:180px; height:180px;
  border:1px solid var(--art-main); border-radius:50%;
  opacity:.22; box-shadow:0 0 35px var(--art-main);
}
.mw-artwork:after { width:125px; height:125px; }
.mw-art-stars { color:var(--art-light); letter-spacing:4px; font-size:13px; }
.mw-art-symbol {
  z-index:1; color:var(--art-light);
  font-size:57px; font-weight:950;
  text-shadow:0 0 24px var(--art-main);
}
.mw-art-name { z-index:1; font-size:15px; font-weight:950; text-align:center; padding:0 12px; }
.mw-art-category { z-index:1; color:var(--art-light); font-size:9px; text-transform:uppercase; letter-spacing:2px; }
.mw-trying-label,.mw-equipped-label {
  position:absolute; top:10px; right:10px;
  display:flex; align-items:center; gap:5px;
  padding:6px 9px; border-radius:20px;
  background:#25143b; color:#e7c9ff;
  font-size:9px; font-weight:950;
}
.mw-equipped-label { right:auto; left:10px; color:#9df0c0; background:#123b2b; }
.mw-info { padding:15px; }
.mw-topline { display:flex; justify-content:space-between; align-items:center; gap:7px; margin-bottom:11px; }
.mw-plan { font-size:9px; font-weight:950; letter-spacing:1px; padding:6px 9px; border-radius:7px; background:#ffffff12; color:#d7c5f4; }
.mw-plan.plus { color:#f5d58b; background:#c18b2922; }
.mw-plan.ultra { color:#d8aaff; background:#a34ce82b; }
.mw-info h3 { margin:0 0 7px; font-size:16px; }
.mw-info p { color:#a99db9; font-size:12px; line-height:1.5; min-height:36px; margin:0 0 13px; }
.mw-btn {
  width:100%; display:flex; align-items:center; justify-content:center; gap:8px;
  border:1px solid #ffffff10; border-radius:10px;
  padding:11px; color:white;
  background:linear-gradient(110deg,#9259c7,#7042a0);
  font-weight:850; font-size:12px; cursor:pointer;
}
.mw-btn.secondary { margin-bottom:7px; background:#ffffff0c; color:#d9c8eb; border-color:#ffffff20; }
.mw-btn.trying-button { border-color:#c18aff; background:#7042a044; }
.mw-btn.locked { background:#393242; color:#b7adbf; }
.mw-btn.equipped { background:linear-gradient(110deg,#267451,#1d5b40); }
.mw-btn:disabled { opacity:.6; cursor:default; }
.mw-btn.remove-button { margin-top:7px; background:#7b343422; color:#ffb5b5; border-color:#ff8b8b33; }
.mw-message,.mw-error {
  padding:13px 16px; border-radius:12px; margin:15px 0;
  background:#245c4630; color:#a8f0cb;
  border:1px solid #6be0a533; font-size:13px;
}
.mw-error { background:#7d303030; color:#ffb5b5; border-color:#ff8b8b33; }
.mw-empty {
  text-align:center; padding:55px 20px; color:#bcb1ce;
  border:1px dashed #ffffff25; border-radius:18px; background:#ffffff06;
}
.mw-footer { text-align:center; color:#887d98; margin-top:38px; font-size:12px; line-height:1.7; }
.mw-footer a { color:#c99aff; text-decoration:none; }

/* APERÇU DU VRAI PROFIL */
.mw-live-section {
  margin:28px 0 38px; padding:22px;
  border:1px solid #a77aff55; border-radius:20px;
  background:linear-gradient(145deg,#1a1428,#100d1c);
  box-shadow:0 15px 50px #0005;
}
.mw-live-heading {
  display:flex; align-items:center; justify-content:space-between;
  gap:15px; margin-bottom:18px;
}
.mw-live-heading span {
  color:#bd96ff; font-size:9px; font-weight:950; letter-spacing:2px;
}
.mw-live-heading h2 {
  display:flex; align-items:center; gap:9px;
  margin:6px 0; font-size:21px;
}
.mw-live-heading h2 svg { color:#c18aff; }
.mw-live-heading p { margin:0; color:#a99db9; font-size:11px; line-height:1.6; }
.mw-reset-preview {
  display:flex; align-items:center; gap:7px; flex-shrink:0;
  padding:10px 13px; border:1px solid #ffffff25;
  border-radius:10px; color:#e4d4fa; background:#ffffff0c;
  cursor:pointer; font-size:11px; font-weight:800;
}
.mw-preview-notice {
  display:flex; align-items:center; flex-wrap:wrap; gap:7px;
  margin-bottom:14px; padding:11px 13px;
  border:1px solid #b98aff55; border-radius:10px;
  color:#d9c5f5; background:#9b6bff18; font-size:11px;
}
.mw-preview-notice svg { color:#d5aaff; }
.mw-live-profile {
  --profile-main:#9b6bff;
  --profile-light:#edcaff;
  position:relative; overflow:hidden;
  border:1px solid var(--profile-main);
  border-radius:18px;
  background:var(--profile-background);
  box-shadow:0 12px 35px #0005;
  transition:background .3s,border-color .3s;
}
.mw-live-banner {
  height:125px; position:relative; overflow:hidden;
  display:flex; flex-direction:column; justify-content:center; align-items:center;
  gap:7px; color:white;
  background:
    radial-gradient(circle at 75% 30%,#9b6bff88,transparent 25%),
    linear-gradient(120deg,#24113e,#17152b 60%,#48226a);
  transition:background .3s;
}
.mw-live-banner:after {
  content:""; position:absolute; inset:0;
  background:linear-gradient(transparent,#0b0b17aa);
}
.mw-banner-stars { z-index:1; color:var(--profile-light); font-size:18px; letter-spacing:5px; }
.mw-live-banner span { z-index:1; font-size:20px; font-weight:950; letter-spacing:3px; text-shadow:0 2px 12px #0008; }
.mw-live-banner small { z-index:1; color:#e8d8ff; font-size:8px; letter-spacing:4px; }
.mw-live-content {
  position:relative; display:flex; align-items:center; gap:19px;
  padding:0 22px 20px; margin-top:-35px; z-index:2;
}
.mw-live-avatar {
  position:relative; width:105px; height:105px;
  flex-shrink:0; display:grid; place-items:center;
}
.mw-live-avatar-frame {
  width:94px; height:94px; overflow:hidden;
  display:grid; place-items:center;
  border:4px solid #9b6bff; border-radius:25px;
  color:#d9c5ff; background:#211632;
  transition:border-color .3s,box-shadow .3s;
}
.mw-live-avatar-frame img { width:100%; height:100%; object-fit:cover; }
.mw-frame-decoration {
  position:absolute; top:-7px; right:-4px;
  z-index:3; font-size:30px; text-shadow:0 0 15px currentColor;
}
.mw-avatar-effect {
  position:absolute; inset:-5px; pointer-events:none;
  color:var(--effect-main); animation:mw-effect-spin 8s linear infinite;
}
.mw-avatar-effect span { position:absolute; font-size:19px; text-shadow:0 0 12px currentColor; }
.mw-avatar-effect span:nth-child(1) { top:-5px; left:15px; }
.mw-avatar-effect span:nth-child(2) { right:-4px; top:30px; }
.mw-avatar-effect span:nth-child(3) { bottom:-5px; left:35px; }
.mw-avatar-effect span:nth-child(4) { left:-5px; top:55px; }
.mw-live-avatar.effect-on .mw-live-avatar-frame { animation:mw-avatar-glow 2s ease-in-out infinite alternate; }
.mw-live-details { min-width:0; padding-top:31px; }
.mw-live-label { color:var(--profile-light); font-size:8px; font-weight:950; letter-spacing:2px; }
.mw-live-details h3 {
  margin:6px 0 9px; color:#f6efff;
  font-size:clamp(22px,4vw,30px); font-weight:950; overflow-wrap:anywhere;
}
.mw-live-details h3.gradient-name {
  width:fit-content; max-width:100%;
  color:transparent; background-clip:text; -webkit-background-clip:text;
  animation:mw-name-shine 4s linear infinite;
}
.mw-live-tags { display:flex; flex-wrap:wrap; gap:7px; }
.mw-live-tags span {
  display:flex; align-items:center; gap:5px;
  padding:5px 8px; border:1px solid #ffffff25;
  border-radius:20px; color:#e1d3f5; background:#ffffff0c;
  font-size:9px; font-weight:850;
}
.mw-live-details p {
  margin:10px 0 0; color:#bcb0d0; font-size:11px;
  line-height:1.6; overflow-wrap:anywhere;
}
.mw-live-footer {
  display:flex; justify-content:space-between; gap:10px;
  padding:12px 20px; border-top:1px solid #ffffff18;
  color:#a89bbd; font-size:8px; font-weight:900; letter-spacing:1.5px;
}
.mw-live-footer span:first-child { display:flex; align-items:center; gap:6px; color:var(--profile-light); }
.mw-active-cosmetics {
  display:grid; grid-template-columns:repeat(5,minmax(0,1fr));
  gap:8px; margin-top:13px;
}
.mw-active-cosmetics div {
  min-width:0; display:flex; flex-direction:column; gap:5px;
  padding:10px; border:1px solid #ffffff12;
  border-radius:10px; background:#ffffff05;
}
.mw-active-cosmetics div.active { border-color:#a77aff55; background:#9b6bff12; }
.mw-active-cosmetics span { color:#9d91ae; font-size:9px; }
.mw-active-cosmetics strong {
  overflow:hidden; color:#e5d7f8; font-size:10px;
  text-overflow:ellipsis; white-space:nowrap;
}
@keyframes mw-effect-spin { to { transform:rotate(360deg); } }
@keyframes mw-avatar-glow {
  from { box-shadow:0 0 12px var(--effect-main); }
  to { box-shadow:0 0 30px var(--effect-main); }
}
@keyframes mw-name-shine { 50% { filter:brightness(1.35); } }
.mw-spin { animation:mw-spin 1s linear infinite; }
@keyframes mw-spin { to { transform:rotate(360deg); } }

@media(max-width:700px) {
  .mw-stats { grid-template-columns:1fr; }
  .mw-live-section { padding:14px; }
  .mw-live-heading { align-items:flex-start; flex-direction:column; }
  .mw-active-cosmetics { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .mw-live-content { gap:10px; padding:0 12px 16px; }
  .mw-live-avatar { width:78px; height:78px; }
  .mw-live-avatar-frame { width:70px; height:70px; border-radius:19px; }
  .mw-live-details { padding-top:30px; }
  .mw-live-details h3 { font-size:20px; }
  .mw-live-banner { height:105px; }
  .mw-live-banner span { font-size:16px; }
  .mw-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
  .mw-preview { height:135px; }
  .mw-info { padding:11px; }
  .mw-info h3 { font-size:14px; }
  .mw-info p { font-size:11px; }
}
@media(max-width:390px) {
  .mw-grid { grid-template-columns:1fr; }
}
`
