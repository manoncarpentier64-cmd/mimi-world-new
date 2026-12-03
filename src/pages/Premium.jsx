
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Crown, Sparkles, Check, Star, ShoppingBag,
  Users, CalendarDays, Gift, Trophy,
  ShieldCheck, LockKeyhole, ArrowRight,
  Gamepad2, Medal, Gem
} from 'lucide-react'

const plans = [
  {
    id: 'plus',
    name: 'MIMI PLUS',
    price: '2,99 €',
    description: 'Pour profiter pleinement de la communauté Mimi World.',
    color: 'plus',
    features: [
      'Accès aux espaces VIP',
      'Participation aux événements Premium',
      'Récompense mensuelle',
      'Bonus de Flocons chaque mois',
      'Badge Mimi Plus',
      'Avantages exclusifs sur le site'
    ]
  },
  {
    id: 'ultra',
    name: 'MIMI ULTRA',
    price: '9,99 €',
    description: 'Le niveau supérieur de l’expérience Mimi World.',
    color: 'ultra',
    features: [
      'Tous les avantages Mimi Plus',
      'Accès aux événements Ultra',
      'Récompenses mensuelles améliorées',
      'Bonus de Flocons supplémentaire',
      'Statut Ultra exclusif',
      'Accès anticipé aux nouveautés',
      'Avantages VIP supplémentaires'
    ]
  }
]

const benefits = [
  {
    icon: Users,
    title: 'Espace VIP',
    description: 'Retrouve les membres Premium dans des espaces réservés, pour discuter et partager tes parties.',
    tag: 'COMMUNAUTÉ',
    color: 'gold'
  },
  {
    icon: CalendarDays,
    title: 'Événements privés',
    description: 'Participe à des soirées gaming, des défis communautaires et des événements réservés aux abonnés.',
    tag: 'ÉVÉNEMENTS',
    color: 'purple'
  },
  {
    icon: Gift,
    title: 'Récompenses mensuelles',
    description: 'Retrouve chaque mois des récompenses à récupérer : Flocons, packs et surprises Mimi World.',
    tag: 'RÉCOMPENSES',
    color: 'red'
  },
  {
    icon: Trophy,
    title: 'Progression exclusive',
    description: 'Profite d’avantages supplémentaires pour accompagner ton évolution sur Mimi World.',
    tag: 'PROGRESSION',
    color: 'gold'
  }
]

export default function Premium() {
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState(null)
  const [checkoutError, setCheckoutError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadMembership() {
      try {
        const {
          data: { user: currentUser }
        } = await supabase.auth.getUser()

        if (!mounted) return

        if (currentUser) {
          const { data, error } = await supabase
            .from('member_subscriptions')
            .select('plan, status, current_period_end')
            .eq('user_id', currentUser.id)
            .in('status', ['active', 'trialing', 'past_due'])
            .limit(1)
            .maybeSingle()

          if (!error && mounted) {
            setSubscription(data)
          }
        }
      } catch (error) {
        console.error('Erreur Premium :', error)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadMembership()

    return () => {
      mounted = false
    }
  }, [])

  async function handleCheckout(plan) {
    try {
      setCheckoutLoading(plan)
      setCheckoutError('')

      const {
        data: { session },
        error: sessionError
      } = await supabase.auth.getSession()

      if (sessionError || !session) {
        setCheckoutError('Connecte-toi pour choisir un abonnement.')
        return
      }

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ plan })
      })

      const data = await response.json()

      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Impossible de démarrer le paiement.')
      }

      window.location.href = data.url
    } catch (error) {
      console.error('Erreur paiement :', error)
      setCheckoutError(error.message || 'Une erreur est survenue.')
    } finally {
      setCheckoutLoading(null)
    }
  }

  const currentPlan = subscription?.plan || 'free'
  const isPremium = ['plus', 'ultra'].includes(currentPlan)

  const planLabel =
    currentPlan === 'ultra'
      ? 'Mimi Ultra'
      : currentPlan === 'plus'
        ? 'Mimi Plus'
        : 'Membre gratuit'

  return (
    <main className="premium-page">
      <style>{`
        .premium-page {
          --p-bg: #08060D;
          --p-panel: #171020;
          --p-panel-light: #21152E;
          --p-purple: #A855F7;
          --p-pink: #E879F9;
          --p-text: #F7F0FF;
          --p-muted: #B9A9C9;
          --p-border: rgba(168,85,247,.22);

          min-height: 100vh;
          padding: 55px 5% 90px;
          color: var(--p-text);
          background:
            radial-gradient(ellipse at 50% 0%,rgba(168,85,247,.19),transparent 43%),
            radial-gradient(ellipse at 90% 40%,rgba(232,121,249,.08),transparent 38%),
            var(--p-bg);
        }

        .premium-page * {
          box-sizing: border-box;
        }

        .premium-container {
          max-width: 1100px;
          margin: auto;
        }

        .premium-hero {
          text-align: center;
          margin-bottom: 40px;
        }

        .premium-eyebrow {
          color: var(--p-pink);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .premium-hero-icon {
          width: 78px;
          height: 78px;
          margin: 20px auto;
          display: grid;
          place-items: center;
          border-radius: 24px;
          color: var(--p-pink);
          background: linear-gradient(135deg,#59258B,#A855F7);
          border: 1px solid rgba(232,121,249,.3);
          box-shadow: 0 0 35px rgba(168,85,247,.2);
        }

        .premium-hero h1 {
          font-size: clamp(35px,6vw,58px);
          margin: 13px 0;
          font-weight: 950;
          letter-spacing: -2px;
        }

        .premium-hero p {
          color: var(--p-muted);
          line-height: 1.8;
          max-width: 620px;
          margin: auto;
        }

        .premium-status {
          max-width: 650px;
          margin: 30px auto 45px;
          padding: 17px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border: 1px solid var(--p-border);
          border-radius: 15px;
          background: linear-gradient(110deg,rgba(168,85,247,.12),rgba(232,121,249,.04));
        }

        .premium-status-label {
          color: var(--p-muted);
          font-size: 11px;
          margin-bottom: 5px;
        }

        .premium-status strong {
          color: var(--p-text);
          font-size: 15px;
        }

        .premium-status-icon {
          color: var(--p-pink);
        }

        .premium-section-title {
          text-align: center;
          margin: 65px 0 28px;
        }

        .premium-section-title span {
          color: var(--p-pink);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .premium-section-title h2 {
          font-size: clamp(25px,4vw,36px);
          margin: 10px 0;
        }

        .premium-section-title p {
          color: var(--p-muted);
          font-size: 13px;
        }

        .premium-benefits {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
          margin: 30px 0 55px;
        }

        .premium-benefit {
          padding: 24px;
          border: 1px solid var(--p-border);
          border-radius: 18px;
          background: linear-gradient(145deg,var(--p-panel-light),var(--p-panel));
          transition: .2s;
        }

        .premium-benefit:hover {
          transform: translateY(-4px);
          border-color: rgba(232,121,249,.5);
          box-shadow: 0 12px 30px rgba(168,85,247,.08);
        }

        .premium-benefit-icon {
          width: 47px;
          height: 47px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          color: var(--p-purple);
          background: rgba(168,85,247,.13);
          margin-bottom: 17px;
        }

        .premium-benefit.purple .premium-benefit-icon,
        .premium-benefit.red .premium-benefit-icon {
          color: var(--p-pink);
          background: rgba(232,121,249,.12);
        }

        .premium-benefit-tag {
          color: var(--p-pink);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .premium-benefit h3 {
          font-size: 19px;
          margin: 9px 0;
        }

        .premium-benefit p {
          color: var(--p-muted);
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .premium-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 24px;
          max-width: 900px;
          margin: 35px auto;
        }

        .premium-card {
          padding: 30px;
          border: 1px solid var(--p-border);
          border-radius: 22px;
          background: linear-gradient(145deg,#21152E,#120D1B);
          box-shadow: 0 15px 40px rgba(0,0,0,.25);
          transition: .25s;
        }

        .premium-card:hover {
          transform: translateY(-4px);
          border-color: rgba(168,85,247,.5);
        }

        .premium-card.ultra {
          border-color: rgba(232,121,249,.45);
          background:
            radial-gradient(circle at top right,rgba(232,121,249,.13),transparent 50%),
            linear-gradient(145deg,#321B43,#171020);
          box-shadow: 0 0 35px rgba(232,121,249,.08);
        }

        .premium-plan-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: rgba(168,85,247,.15);
          color: var(--p-purple);
        }

        .premium-card.ultra .premium-plan-icon {
          color: var(--p-pink);
          background: rgba(232,121,249,.15);
        }

        .premium-card h3 {
          margin: 20px 0 5px;
          font-size: 23px;
        }

        .premium-description {
          min-height: 42px;
          color: var(--p-muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .premium-price {
          margin: 20px 0;
          font-size: 38px;
          font-weight: 950;
        }

        .premium-price small {
          font-size: 13px;
          color: var(--p-muted);
          font-weight: 500;
        }

        .premium-features {
          display: grid;
          gap: 14px;
          padding: 20px 0 25px;
          border-top: 1px solid rgba(168,85,247,.18);
        }

        .premium-feature {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: #E9DDF5;
          font-size: 13px;
          line-height: 1.5;
        }

        .premium-feature svg {
          color: var(--p-purple);
          flex-shrink: 0;
        }

        .premium-card.ultra .premium-feature svg {
          color: var(--p-pink);
        }

        .premium-button {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          width: 100%;
          padding: 14px;
          border: 1px solid transparent;
          border-radius: 11px;
          color: white;
          background: linear-gradient(110deg,#8B3BD0,#A855F7);
          font-weight: 900;
          text-decoration: none;
          cursor: pointer;
          transition: .2s;
        }

        .premium-button:hover:not(:disabled) {
          filter: brightness(1.15);
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(168,85,247,.2);
        }

        .premium-button:disabled {
          opacity: .65;
          cursor: wait;
        }

        .premium-card.ultra .premium-button {
          background: linear-gradient(110deg,#B34DE0,#E879F9);
        }

        .premium-button.current {
          color: var(--p-pink);
          background: rgba(232,121,249,.09);
          border: 1px solid rgba(232,121,249,.3);
          cursor: default;
        }

        .premium-button.current:hover {
          transform: none;
          box-shadow: none;
          filter: none;
        }

        .premium-links {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 14px;
          margin: 35px 0;
        }

        .premium-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 17px 12px;
          border: 1px solid var(--p-border);
          border-radius: 13px;
          color: #E9DDF5;
          background: rgba(255,255,255,.025);
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          transition: .2s;
        }

        .premium-link:hover {
          border-color: var(--p-pink);
          color: var(--p-pink);
          background: rgba(168,85,247,.08);
          transform: translateY(-2px);
        }

        .premium-link.rewards-link {
          border-color: rgba(232,121,249,.4);
          background: linear-gradient(135deg,rgba(232,121,249,.12),rgba(168,85,247,.08));
          color: var(--p-pink);
        }

        .premium-link.rewards-link:hover {
          background: rgba(232,121,249,.16);
          box-shadow: 0 0 22px rgba(232,121,249,.1);
        }

        .premium-note {
          text-align: center;
          color: #9586A5;
          font-size: 11px;
          line-height: 1.8;
          margin-top: 35px;
        }

        .premium-error {
          color: #F0A5FA;
          text-align: center;
          margin: 15px auto;
          font-size: 13px;
        }

        @media(max-width:700px) {
          .premium-grid,
          .premium-benefits {
            grid-template-columns: 1fr;
          }

          .premium-links {
            grid-template-columns: 1fr;
          }

          .premium-status {
            align-items: flex-start;
          }

          .premium-card {
            padding: 24px;
          }
        }

        @media(prefers-reduced-motion:reduce) {
          .premium-page *,
          .premium-page *::before,
          .premium-page *::after {
            animation-duration: .01ms!important;
            transition-duration: .01ms!important;
          }
        }
      `}</style>

      <div className="premium-container">
        <header className="premium-hero">
          <div className="premium-eyebrow">
            ✦ MIMI WORLD MEMBERSHIP ✦
          </div>

          <div className="premium-hero-icon">
            <Crown size={38} />
          </div>

          <h1>Bien plus que Premium.</h1>

          <p>
            Rejoins les membres privilégiés de Mimi World.
            Profite d’événements exclusifs, de récompenses
            et d’avantages sur toute la communauté.
          </p>
        </header>

        <section className="premium-status">
          <div>
            <div className="premium-status-label">
              TON ABONNEMENT
            </div>

            <strong>
              {loading ? 'Chargement...' : planLabel}
            </strong>

            {subscription?.current_period_end && (
              <div className="premium-status-label" style={{ marginTop: 6 }}>
                Fin de période :{' '}
                {new Date(subscription.current_period_end).toLocaleDateString('fr-FR')}
              </div>
            )}
          </div>

          <div className="premium-status-icon">
            {isPremium ? <Crown size={30} /> : <LockKeyhole size={27} />}
          </div>
        </section>

        <section>
          <div className="premium-section-title">
            <span>TES AVANTAGES</span>
            <h2>Un abonnement qui sert vraiment</h2>
            <p>Des avantages pour jouer, participer et profiter de Mimi World.</p>
          </div>

          <div className="premium-benefits">
            {benefits.map((benefit) => {
              const Icon = benefit.icon

              return (
                <article className={`premium-benefit ${benefit.color}`} key={benefit.title}>
                  <div className="premium-benefit-icon">
                    <Icon size={24} />
                  </div>
                  <span className="premium-benefit-tag">{benefit.tag}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section>
          <div className="premium-section-title">
            <span>CHOISIS TON NIVEAU</span>
            <h2>Quel membre Mimi World veux-tu être ?</h2>
            <p>Deux abonnements, avec des avantages différents.</p>
          </div>

          <div className="premium-grid">
            {plans.map(plan => {
              const isCurrent = currentPlan === plan.id
              const Icon = plan.id === 'plus' ? Star : Crown

              return (
                <article className={`premium-card ${plan.color}`} key={plan.id}>
                  <div className="premium-plan-icon">
                    <Icon size={26} />
                  </div>

                  <h3>{plan.name}</h3>
                  <p className="premium-description">{plan.description}</p>

                  <div className="premium-price">
                    {plan.price}
                    <small> / mois</small>
                  </div>

                  <div className="premium-features">
                    {plan.features.map(feature => (
                      <div className="premium-feature" key={feature}>
                        <Check size={17} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {isCurrent ? (
                    <div className="premium-button current">
                      <ShieldCheck size={17} />
                      Ton abonnement actuel
                    </div>
                  ) : (
                    <button
                      className="premium-button"
                      onClick={() => handleCheckout(plan.id)}
                      disabled={checkoutLoading !== null}
                    >
                      <Sparkles size={17} />
                      {checkoutLoading === plan.id
                        ? 'Préparation du paiement...'
                        : `Choisir ${plan.name}`}
                    </button>
                  )}
                </article>
              )
            })}
          </div>

          {checkoutError && (
            <p className="premium-error" role="alert">
              {checkoutError}
            </p>
          )}
        </section>

        <section>
          <div className="premium-section-title">
            <span>TON ESPACE MEMBRE</span>
            <h2>Profite de Mimi World</h2>
            <p>Accède rapidement à tes récompenses et aux activités du site.</p>
          </div>

          <div className="premium-links">
            <Link to="/premium-rewards" className="premium-link rewards-link">
              <Gift size={18} />
              Mes récompenses
              <ArrowRight size={15} />
            </Link>

            <Link to="/community" className="premium-link">
              <Users size={18} />
              Communauté
              <ArrowRight size={15} />
            </Link>

            <Link to="/community/soirees" className="premium-link">
              <CalendarDays size={18} />
              Soirées
              <ArrowRight size={15} />
            </Link>

            <Link to="/flakes" className="premium-link">
              <Gem size={18} />
              Mes Flocons
              <ArrowRight size={15} />
            </Link>

            <Link to="/leaderboard" className="premium-link">
              <Medal size={18} />
              Classement
              <ArrowRight size={15} />
            </Link>

            <Link to="/profile" className="premium-link">
              <Gamepad2 size={18} />
              Mon profil
              <ArrowRight size={15} />
            </Link>

            <Link to="/premium-shop" className="premium-link">
              <ShoppingBag size={18} />
              Boutique cosmétique
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <p className="premium-note">
          Les abonnements sont gérés par Stripe.
          Les avantages et récompenses sont soumis à la synchronisation
          de ton abonnement.
        </p>
      </div>
    </main>
  )
}
