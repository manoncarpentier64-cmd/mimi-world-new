
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Crown, Sparkles, Lock, CheckCircle, RefreshCw,
  Frame, Image as ImageIcon, Palette, Type,
  WandSparkles, ArrowLeft, ShoppingBag, Star,
  Gem, Eye, Zap
} from 'lucide-react'

const categories = [
  { id: 'all', label: 'Tout', icon: Sparkles },
  { id: 'frame', label: 'Cadres', icon: Frame },
  { id: 'banner', label: 'Bannières', icon: ImageIcon },
  { id: 'theme', label: 'Thèmes', icon: Palette },
  { id: 'name_color', label: 'Couleurs', icon: Type },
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

export default function PremiumShop() {
  const [cosmetics, setCosmetics] = useState([])
  const [customization, setCustomization] = useState({})
  const [activeCategory, setActiveCategory] = useState('all')
  const [membership, setMembership] = useState('free')
  const [loading, setLoading] = useState(true)
  const [equipping, setEquipping] = useState('')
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

      const user = authData?.user

      if (authError || !user) {
        setError('Connecte-toi pour accéder à la boutique.')
        setLoading(false)
        return
      }

      const { data: cosmeticData, error: cosmeticError } =
        await supabase
          .from('premium_cosmetics')
          .select('*')
          .eq('is_active', true)
          .order('name')

      if (cosmeticError) throw cosmeticError

      const { data: subscriptions, error: subscriptionError } =
        await supabase
          .from('member_subscriptions')
          .select('plan,status,current_period_end,updated_at')
          .eq('user_id', user.id)
          .in('status', ['active', 'trialing'])
          .order('updated_at', { ascending: false })

      if (subscriptionError) throw subscriptionError

      const now = new Date()

      const validSubscription = (subscriptions || []).find(sub => {
        const notExpired =
          !sub.current_period_end ||
          new Date(sub.current_period_end) > now

        return (
          notExpired &&
          ['free', 'plus', 'ultra'].includes(sub.plan)
        )
      })

      setMembership(validSubscription?.plan || 'free')
      setCosmetics(cosmeticData || [])

      await loadCustomization(user.id)
    } catch (err) {
      console.error('Erreur boutique :', err)
      setError(err.message || 'Impossible de charger la boutique.')
    } finally {
      setLoading(false)
    }
  }

  async function loadCustomization(userId) {
    const { data, error: customizationError } =
      await supabase
        .from('profile_customizations')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

    if (customizationError) {
      setError(customizationError.message)
      return
    }

    setCustomization(data || {})
  }

  function canUse(item) {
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

  async function equip(item) {
    if (!canUse(item)) {
      setMessage(`Abonnement ${planLabels[item.required_plan]} requis.`)
      return
    }

    setEquipping(item.id)
    setMessage('')
    setError('')

    try {
      const { data, error: equipError } = await supabase.rpc(
        'equip_profile_cosmetic',
        {
          p_category: item.category,
          p_cosmetic_id: item.id
        }
      )

      if (equipError) throw equipError

      if (data === false) {
        throw new Error("Impossible d'équiper cet objet.")
      }

      setMessage(`${item.name} équipé !`)

      const { data: authData } = await supabase.auth.getUser()

      if (authData?.user) {
        await loadCustomization(authData.user.id)
      }
    } catch (err) {
      setError(err.message || "Impossible d'équiper cet objet.")
    } finally {
      setEquipping('')
    }
  }

  async function unequip(category) {
    setEquipping(category)
    setMessage('')
    setError('')

    try {
      const { error: equipError } = await supabase.rpc(
        'equip_profile_cosmetic',
        {
          p_category: category,
          p_cosmetic_id: null
        }
      )

      if (equipError) throw equipError

      setMessage('Personnalisation retirée.')

      const { data: authData } = await supabase.auth.getUser()

      if (authData?.user) {
        await loadCustomization(authData.user.id)
      }
    } catch (err) {
      setError(err.message || 'Impossible de retirer cet objet.')
    } finally {
      setEquipping('')
    }
  }

  function getPreviewClass(item) {
    const id = item.id.toLowerCase()

    if (id.includes('ultra')) return 'preview-ultra'
    if (id.includes('gold') || id.includes('royal')) return 'preview-gold'

    if (
      id.includes('purple') ||
      id.includes('violet') ||
      id.includes('galaxy') ||
      id.includes('nebula')
    ) return 'preview-purple'

    if (id.includes('pink')) return 'preview-pink'

    return 'preview-default'
  }

  function getPreviewContent(item) {
    const previewClass = getPreviewClass(item)

    if (item.preview_url) {
      return (
        <div
          className="real-preview-image"
          style={{
            backgroundImage: `url("${item.preview_url}")`
          }}
        >
          <span className="preview-image-label">
            {item.name}
          </span>
        </div>
      )
    }

    if (item.category === 'frame') {
      return (
        <div className="frame-showcase">
          <div className={`mock-avatar ${previewClass}`}>
            <span>M</span>
            <div className="avatar-star">✦</div>
          </div>
          <div className="preview-caption">TON CADRE DE PROFIL</div>
        </div>
      )
    }

    if (item.category === 'banner') {
      return (
        <div className={`mock-banner ${previewClass}`}>
          <div className="banner-stars">✦　✧　✦</div>
          <div className="banner-title">MIMI WORLD</div>
          <div className="banner-subtitle">YOUR OWN UNIVERSE</div>
          <div className="banner-decoration">✧</div>
        </div>
      )
    }

    if (item.category === 'theme') {
      return (
        <div className={`theme-showcase ${previewClass}`}>
          <div className="theme-window">
            <div className="theme-top">
              <span />
              <span />
              <span />
            </div>
            <div className="theme-content">
              <div className="theme-sidebar" />
              <div className="theme-lines">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="theme-footer" />
          </div>
          <div className="preview-caption">THÈME DE TON ESPACE</div>
        </div>
      )
    }

    if (item.category === 'name_color') {
      return (
        <div className={`name-showcase ${previewClass}`}>
          <div className="name-sparkles">✦ ✧ ✦</div>
          <div className={`mock-name ${previewClass}`}>Mimi</div>
          <div className="preview-caption">COULEUR DE PSEUDO</div>
        </div>
      )
    }

    return (
      <div className={`effect-showcase ${previewClass}`}>
        <div className="effect-orbit orbit-one" />
        <div className="effect-orbit orbit-two" />
        <div className="effect-main">
          <Sparkles size={42} />
        </div>
        <div className="effect-stars">✦　✧　✦</div>
        <div className="preview-caption">EFFET SPÉCIAL</div>
      </div>
    )
  }

  const visibleCosmetics = cosmetics.filter(item =>
    activeCategory === 'all' || item.category === activeCategory
  )

  const equippedCount = cosmetics.filter(isEquipped).length

  return (
    <main className="premium-shop-page">
      <style>{`
        .premium-shop-page {
          min-height: 100vh;
          padding: 35px 5% 65px;
          color: #f7f3ff;
          background:
            radial-gradient(ellipse at 50% 0%, #482565 0%, transparent 42%),
            radial-gradient(ellipse at 100% 50%, #29173d 0%, transparent 35%),
            #100d18;
        }

        .shop-container { max-width: 1280px; margin: auto; }

        .shop-back {
          display: inline-flex; align-items: center; gap: 8px;
          color: #cbb8ed; text-decoration: none; margin-bottom: 25px;
          transition: .2s;
        }

        .shop-back:hover { color: white; transform: translateX(-3px); }

        .shop-hero {
          position: relative; overflow: hidden; text-align: center;
          padding: 55px 20px 45px; border: 1px solid #c18bff35;
          border-radius: 27px;
          background:
            radial-gradient(ellipse at 50% 120%, #8e50bd42, transparent 65%),
            linear-gradient(135deg, #28183e, #171322 75%);
          margin-bottom: 27px; box-shadow: 0 18px 60px #00000035;
        }

        .shop-hero::before, .shop-hero::after {
          content: '✦'; position: absolute; color: #d7b2ff;
          font-size: 30px; opacity: .35;
        }

        .shop-hero::before { top: 28px; left: 9%; }
        .shop-hero::after { bottom: 25px; right: 10%; }

        .shop-hero-icon {
          width: 75px; height: 75px; display: grid; place-items: center;
          margin: 0 auto 17px; border-radius: 23px;
          color: #f0d7ff;
          background: linear-gradient(135deg, #a76ce8, #7040a6);
          box-shadow: 0 0 35px #a76ce866;
        }

        .shop-hero h1 {
          font-size: clamp(29px, 5vw, 46px); margin: 0 0 12px;
          font-weight: 950; letter-spacing: -1px;
        }

        .shop-hero p { color: #c5b6d6; margin: 0; font-size: 15px; }

        .shop-membership {
          display: inline-flex; align-items: center; gap: 8px;
          margin-top: 22px; padding: 10px 17px; border-radius: 30px;
          border: 1px solid #ffffff20; background: #ffffff10;
          color: #ead9ff; font-size: 11px; font-weight: 900;
          letter-spacing: 1px;
        }

        .shop-stats {
          display: flex; justify-content: center; flex-wrap: wrap;
          gap: 12px; margin: 22px 0 30px;
        }

        .shop-stat {
          display: flex; align-items: center; gap: 9px;
          padding: 12px 17px; border: 1px solid #ffffff14;
          border-radius: 13px; background: #ffffff08;
          color: #cfc1df; font-size: 12px;
        }

        .shop-stat strong { color: white; font-size: 15px; }

        .shop-section-heading {
          display: flex; align-items: center; justify-content: space-between;
          gap: 15px; margin: 35px 0 17px;
        }

        .shop-section-heading h2 { margin: 0; font-size: 21px; }
        .shop-section-heading span { color: #a99ab9; font-size: 12px; }

        .shop-categories {
          display: flex; flex-wrap: wrap; gap: 9px; margin: 20px 0 25px;
        }

        .shop-category {
          display: flex; align-items: center; gap: 8px;
          padding: 11px 15px; border: 1px solid #ffffff18;
          border-radius: 12px; color: #c8bed8; background: #ffffff08;
          cursor: pointer; font-size: 13px; transition: .2s;
        }

        .shop-category:hover {
          border-color: #b17ce5; background: #8c55c51c; color: white;
        }

        .shop-category.active {
          color: white; border-color: #b17ce5;
          background: linear-gradient(135deg, #9659c9, #613b8c);
          box-shadow: 0 5px 20px #8c55c533;
        }

        .shop-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
          gap: 19px;
        }

        .cosmetic-card {
          overflow: hidden; border: 1px solid #ffffff18;
          border-radius: 19px;
          background: linear-gradient(160deg, #211a2d, #17131f);
          transition: transform .22s, border-color .22s, box-shadow .22s;
        }

        .cosmetic-card:hover {
          transform: translateY(-5px); border-color: #a875d866;
          box-shadow: 0 14px 35px #00000045;
        }

        .cosmetic-preview {
          height: 175px; display: grid; place-items: center;
          position: relative; overflow: hidden;
          background: radial-gradient(circle at 50% 45%, #69458a 0%, #342344 55%, #21192e 100%);
        }

        .cosmetic-preview::before {
          content: ''; position: absolute; inset: 0; opacity: .2;
          background-image: radial-gradient(#ffffff 1px, transparent 1px);
          background-size: 19px 19px; pointer-events: none;
        }

        .real-preview-image {
          position: absolute; inset: 0; background-size: cover;
          background-position: center; display: flex;
          align-items: end; justify-content: center;
        }

        .preview-image-label {
          width: 100%; padding: 10px; text-align: center;
          font-size: 12px; font-weight: 900;
          background: linear-gradient(transparent, #100d18dd);
        }

        .frame-showcase, .theme-showcase, .name-showcase, .effect-showcase {
          width: 100%; height: 100%; display: flex; align-items: center;
          justify-content: center; flex-direction: column; position: relative;
        }

        .mock-avatar {
          position: relative; width: 91px; height: 91px;
          border-radius: 50%; display: grid; place-items: center;
          font-size: 34px; font-weight: 950; color: white;
          border: 5px solid #bca8d1;
          background: linear-gradient(145deg, #8b70a8, #34233f);
          box-shadow: 0 0 25px #00000055, inset 0 0 12px #ffffff30;
        }

        .avatar-star {
          position: absolute; right: -9px; top: -9px;
          color: #fff0bb; font-size: 23px; text-shadow: 0 0 12px #ffda7a;
        }

        .preview-caption {
          margin-top: 12px; color: #ffffffa8; font-size: 9px;
          font-weight: 900; letter-spacing: 2px;
        }

        .mock-banner {
          width: 88%; height: 105px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          flex-direction: column; position: relative; overflow: hidden;
          color: white; border: 1px solid #ffffff35;
          box-shadow: 0 10px 25px #00000045;
        }

        .mock-banner::before, .mock-banner::after {
          content: ''; position: absolute; width: 130px; height: 130px;
          border: 1px solid #ffffff35; border-radius: 50%;
        }

        .mock-banner::before { left: -60px; top: -65px; }
        .mock-banner::after { right: -60px; bottom: -65px; }
        .banner-stars { font-size: 11px; opacity: .8; }
        .banner-title { font-size: 18px; font-weight: 950; letter-spacing: 3px; text-shadow: 0 2px 10px #00000055; }
        .banner-subtitle { font-size: 7px; letter-spacing: 3px; opacity: .8; }
        .banner-decoration { position: absolute; right: 15px; bottom: 7px; font-size: 23px; opacity: .5; }

        .theme-window {
          width: 155px; padding: 9px; border-radius: 12px;
          background: #241a31; border: 1px solid #ffffff30;
          box-shadow: 0 10px 25px #00000055;
        }

        .theme-top { display: flex; gap: 4px; padding-bottom: 8px; border-bottom: 1px solid #ffffff15; }
        .theme-top span { width: 6px; height: 6px; border-radius: 50%; background: #b88be4; }
        .theme-content { display: flex; gap: 9px; height: 55px; padding: 10px 0; }
        .theme-sidebar { width: 30px; border-radius: 5px; background: #8755b7; }
        .theme-lines { flex: 1; display: flex; flex-direction: column; gap: 6px; }
        .theme-lines i { display: block; height: 7px; border-radius: 5px; background: #a77bd0; }
        .theme-lines i:nth-child(2) { width: 75%; }
        .theme-lines i:nth-child(3) { width: 48%; }
        .theme-footer { height: 6px; border-radius: 5px; background: #ffffff18; }

        .name-showcase { gap: 0; }
        .name-sparkles { font-size: 17px; letter-spacing: 12px; margin-left: 12px; color: #f0d5ff; }
        .mock-name { font-size: 43px; font-weight: 950; letter-spacing: -2px; text-shadow: 0 0 18px currentColor; }
        .effect-showcase { color: #e1c4ff; }
        .effect-main { z-index: 1; filter: drop-shadow(0 0 15px currentColor); }
        .effect-orbit { position: absolute; width: 95px; height: 95px; border: 1px solid currentColor; border-radius: 50%; opacity: .5; }
        .orbit-one { transform: rotateX(65deg) rotateZ(25deg); }
        .orbit-two { transform: rotateX(65deg) rotateZ(-45deg); }
        .effect-stars { position: absolute; top: 28px; font-size: 13px; letter-spacing: 13px; }

        .preview-default { border-color: #c5b5da; background: linear-gradient(135deg, #76628c, #b6a4c9); }
        .mock-banner.preview-default { background: linear-gradient(110deg, #746782, #b6a4c9); }
        .preview-purple { border-color: #bd8af0; background: linear-gradient(135deg, #48216e, #a15bd2); }
        .mock-banner.preview-purple { background: linear-gradient(110deg, #512078, #a15bd2); }
        .preview-gold { border-color: #e8c36f; background: linear-gradient(135deg, #77521b, #d6ad50); }
        .mock-banner.preview-gold { background: linear-gradient(110deg, #77521b, #d6ad50); }
        .preview-ultra { border-color: #d59cff; background: linear-gradient(135deg, #301052, #9c4cdb); box-shadow: 0 0 24px #a34ce855; }
        .mock-banner.preview-ultra { background: linear-gradient(110deg, #35105b, #b15be9); }
        .preview-pink { border-color: #ed91c9; background: linear-gradient(135deg, #8b3c70, #dc7bb8); }
        .mock-banner.preview-pink { background: linear-gradient(110deg, #8b3c70, #dc7bb8); }

        .mock-name.preview-default { color: #fff; }
        .mock-name.preview-purple { color: #d0a2ff; }
        .mock-name.preview-gold { color: #f1ce79; }
        .mock-name.preview-ultra { color: #e0b2ff; }
        .mock-name.preview-pink { color: #ff9edb; }

        .cosmetic-info { padding: 17px; }
        .cosmetic-topline { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 12px; }
        .cosmetic-plan { display: inline-block; font-size: 9px; font-weight: 950; letter-spacing: 1px; padding: 6px 9px; border-radius: 7px; background: #ffffff12; color: #d7c5f4; }
        .cosmetic-plan.plus { color: #f5d58b; background: #c18b2922; }
        .cosmetic-plan.ultra { color: #d8aaff; background: #a34ce82b; }
        .equipped-label { color: #8de1b6; font-size: 10px; font-weight: 900; }
        .cosmetic-info h3 { margin: 0 0 7px; font-size: 17px; }
        .cosmetic-info p { color: #a99db9; font-size: 12px; line-height: 1.5; min-height: 37px; margin: 0 0 15px; }

        .cosmetic-button {
          width: 100%; display: flex; align-items: center;
          justify-content: center; gap: 8px; border: 0;
          border-radius: 10px; padding: 12px; color: white;
          background: linear-gradient(110deg, #9259c7, #7042a0);
          font-weight: 850; cursor: pointer; transition: .2s;
        }

        .cosmetic-button:hover:not(:disabled) { filter: brightness(1.15); transform: translateY(-1px); }
        .cosmetic-button:disabled { opacity: .65; cursor: default; }
        .cosmetic-button.locked { background: #393242; color: #b7adbf; }
        .cosmetic-button.equipped { background: linear-gradient(110deg, #267451, #1d5b40); }
        .cosmetic-remove { margin-top: 8px; background: #393242; }

        .shop-message, .shop-error {
          padding: 13px 16px; border-radius: 12px; margin: 15px 0;
          background: #245c4630; color: #a8f0cb; border: 1px solid #6be0a533;
        }

        .shop-error { background: #7d303030; color: #ffb5b5; border-color: #ff8b8b33; }

        .shop-empty {
          text-align: center; padding: 55px 20px; color: #bcb1ce;
          border: 1px dashed #ffffff25; border-radius: 18px;
          background: #ffffff06;
        }

        .shop-empty p { margin-bottom: 0; }
        .shop-footer { text-align: center; color: #887d98; margin-top: 38px; font-size: 12px; line-height: 1.7; }
        .shop-footer a { color: #c99aff; text-decoration: none; }

        @media(max-width: 600px) {
          .premium-shop-page { padding: 20px 4% 45px; }
          .shop-hero { padding: 38px 15px; }
          .shop-category { font-size: 12px; padding: 9px 11px; }
          .shop-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
          .shop-section-heading { align-items: flex-start; flex-direction: column; }
        }
      `}</style>

      <div className="shop-container">
        <Link to="/premium" className="shop-back">
          <ArrowLeft size={17} />
          Retour au Premium
        </Link>

        <section className="shop-hero">
          <div className="shop-hero-icon">
            <ShoppingBag size={34} />
          </div>

          <h1>La boutique Mimi World</h1>
          <p>Crée un profil à ton image avec des personnalisations exclusives.</p>

          <div className="shop-membership">
            <Crown size={15} />
            TON COMPTE : {planLabels[membership] || 'GRATUIT'}
          </div>
        </section>

        <div className="shop-stats">
          <div className="shop-stat">
            <Gem size={18} />
            <span><strong>{cosmetics.length}</strong> objets disponibles</span>
          </div>

          <div className="shop-stat">
            <CheckCircle size={18} />
            <span><strong>{equippedCount}</strong> personnalisations équipées</span>
          </div>

          <div className="shop-stat">
            <Eye size={18} />
            <span>Aperçus des cosmétiques</span>
          </div>
        </div>

        {message && <div className="shop-message">{message}</div>}
        {error && <div className="shop-error">{error}</div>}

        <div className="shop-section-heading">
          <h2><Sparkles size={20} /> Découvre les cosmétiques</h2>
          <span>{visibleCosmetics.length} objet(s) affiché(s)</span>
        </div>

        <div className="shop-categories">
          {categories.map(category => {
            const Icon = category.icon

            return (
              <button
                key={category.id}
                className={`shop-category ${activeCategory === category.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(category.id)}
              >
                <Icon size={16} />
                {category.label}
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="shop-empty">
            <RefreshCw className="animate-spin" size={27} />
            <p>Chargement de la boutique...</p>
          </div>
        ) : visibleCosmetics.length === 0 ? (
          <div className="shop-empty">
            <ShoppingBag size={35} />
            <p>Aucun objet dans cette catégorie pour le moment.</p>
          </div>
        ) : (
          <div className="shop-grid">
            {visibleCosmetics.map(item => {
              const available = canUse(item)
              const equipped = isEquipped(item)
              const planClass = item.required_plan || 'free'

              return (
                <article className="cosmetic-card" key={item.id}>
                  <div className="cosmetic-preview">
                    {getPreviewContent(item)}
                  </div>

                  <div className="cosmetic-info">
                    <div className="cosmetic-topline">
                      <span className={`cosmetic-plan ${planClass}`}>
                        {planLabels[planClass] || planClass.toUpperCase()}
                      </span>

                      {equipped && (
                        <span className="equipped-label">
                          <CheckCircle size={12} /> ÉQUIPÉ
                        </span>
                      )}
                    </div>

                    <h3>{item.name}</h3>

                    <p>
                      {item.description ||
                        'Un objet exclusif pour personnaliser ton profil Mimi World.'}
                    </p>

                    <button
                      className={`cosmetic-button ${!available ? 'locked' : ''} ${equipped ? 'equipped' : ''}`}
                      disabled={equipping !== ''}
                      onClick={() => equip(item)}
                    >
                      {equipping === item.id ? (
                        <RefreshCw size={16} />
                      ) : equipped ? (
                        <><CheckCircle size={16} /> Équipé</>
                      ) : !available ? (
                        <><Lock size={16} /> Abonnement requis</>
                      ) : (
                        <><Zap size={16} /> Équiper</>
                      )}
                    </button>

                    {equipped && (
                      <button
                        className="cosmetic-button cosmetic-remove"
                        disabled={equipping !== ''}
                        onClick={() => unequip(item.category)}
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="shop-footer">
          <p>
            Les aperçus représentent les personnalisations disponibles.
            Certains objets nécessitent un abonnement actif.
          </p>
          <Link to="/profile">Voir mon profil personnalisé →</Link>
        </div>
      </div>
    </main>
  )
}
