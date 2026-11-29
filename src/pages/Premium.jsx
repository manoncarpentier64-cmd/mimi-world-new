
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Crown, Sparkles, Check, Lock, Star,
  Palette, Image, ShieldCheck, Snowflake,
  ArrowLeft, RefreshCw
} from 'lucide-react'

const plans = [
  {
    id: 'plus',
    name: 'MIMI PLUS',
    price: '2,99',
    subtitle: 'Pour les membres qui veulent aller plus loin',
    color: '#B9A2FF',
    icon: Star,
    benefits: [
      'Badge Mimi Plus sur ton profil',
      'Cadre de profil exclusif',
      'Bannière personnalisée',
      '2 thèmes de profil supplémentaires',
      'Accès au salon Discord VIP'
    ]
  },
  {
    id: 'ultra',
    name: 'MIMI ULTRA',
    price: '9,99',
    subtitle: 'L’expérience Mimi World complète',
    color: '#D6AD59',
    icon: Crown,
    popular: true,
    benefits: [
      'Tous les avantages Mimi Plus',
      'Badge ULTRA exclusif',
      'Cadres de profil premium',
      'Thèmes avancés',
      'Bannière animée',
      'Accès au salon Discord ULTRA',
      'Cosmétiques exclusifs'
    ]
  }
]

export default function Premium() {
  const [user, setUser] = useState(null)
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadPremium()
  }, [])

  async function loadPremium() {
    setLoading(true)

    const { data: authData } = await supabase.auth.getUser()
    const currentUser = authData.user

    setUser(currentUser)

    if (currentUser) {
      const { data, error } = await supabase
        .from('member_subscriptions')
        .select('plan, status, current_period_end')
        .eq('user_id', currentUser.id)
        .maybeSingle()

      if (error) {
        setMessage('Impossible de charger ton abonnement.')
      } else {
        setSubscription(data)
      }
    }

    setLoading(false)
  }

  function choosePlan(plan) {
    if (!user) {
      setMessage('Connecte-toi pour découvrir les abonnements.')
      return
    }

    setMessage(
      `Le paiement de Mimi ${plan === 'plus' ? 'Plus' : 'Ultra'} sera bientôt disponible.`
    )
  }

  const activeSubscription =
    subscription &&
    ['active', 'trialing'].includes(subscription.status)

  return (
    <main className="premium-page">
      <style>{styles}</style>

      <Link to="/" className="premium-back">
        <ArrowLeft size={17} /> Retour à l'accueil
      </Link>

      <header className="premium-hero">
        <div className="premium-decoration">
          <Snowflake />
          <Sparkles />
          <Snowflake />
        </div>

        <span className="premium-eyebrow">
          ✦ MIMI WORLD MEMBERSHIP ✦
        </span>

        <div className="premium-crown">
          <Crown size={38} />
        </div>

        <h1>Un peu plus de magie.</h1>
        <p>
          Découvre les abonnements Mimi World et personnalise
          encore plus ton expérience communautaire.
        </p>

        {activeSubscription && (
          <div className="premium-current">
            <Check size={17} />
            Ton abonnement actuel : Mimi {subscription.plan === 'plus' ? 'Plus' : 'Ultra'}
          </div>
        )}
      </header>

      {loading ? (
        <div className="premium-loading">
          <RefreshCw className="premium-spin" />
          Chargement...
        </div>
      ) : (
        <>
          <section className="premium-plans">
            {plans.map(plan => {
              const Icon = plan.icon
              const isCurrent =
                activeSubscription && subscription.plan === plan.id

              return (
                <article
                  key={plan.id}
                  className={`premium-card ${plan.popular ? 'premium-featured' : ''}`}
                  style={{ '--plan-color': plan.color }}
                >
                  {plan.popular && (
                    <div className="premium-popular">
                      <Sparkles size={13} /> LE PLUS COMPLET
                    </div>
                  )}

                  <div className="premium-plan-icon">
                    <Icon size={28} />
                  </div>

                  <span className="premium-plan-label">
                    MEMBERSHIP
                  </span>

                  <h2>{plan.name}</h2>
                  <p className="premium-subtitle">{plan.subtitle}</p>

                  <div className="premium-price">
                    <strong>{plan.price} €</strong>
                    <span>/ mois</span>
                  </div>

                  <div className="premium-divider" />

                  <div className="premium-benefits">
                    {plan.benefits.map(benefit => (
                      <div key={benefit}>
                        <Check size={16} />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    className="premium-button"
                    onClick={() => choosePlan(plan.id)}
                    disabled={Boolean(isCurrent)}
                  >
                    {isCurrent ? (
                      <><Check size={17} /> Abonnement actuel</>
                    ) : (
                      <>Découvrir {plan.name} <Sparkles size={16} /></>
                    )}
                  </button>

                  <small className="premium-secure">
                    <Lock size={12} /> Paiement bientôt disponible
                  </small>
                </article>
              )
            })}
          </section>

          {message && (
            <div className="premium-message">
              {message}
            </div>
          )}
        </>
      )}

      <section className="premium-note">
        <ShieldCheck size={23} />
        <div>
          <strong>La Mimi World reste accessible à tous.</strong>
          <p>
            Les fonctionnalités gratuites restent disponibles.
            Premium ajoute des avantages cosmétiques et communautaires.
          </p>
        </div>
      </section>

      <footer className="premium-footer">
        <span>✦ MIMI WORLD ✦</span>
        <p>Merci de faire partie de l'aventure.</p>
      </footer>
    </main>
  )
}

const styles = `
.premium-page {
  --night:#091426;
  --panel:#172641;
  --gold:#D6AD59;
  --ivory:#F4EFE4;
  --muted:#C0B9AE;
  max-width:1100px;
  min-height:100vh;
  margin:auto;
  padding:35px 5% 90px;
  color:var(--ivory);
}
.premium-page * { box-sizing:border-box; }

.premium-back {
  display:inline-flex;
  align-items:center;
  gap:8px;
  color:var(--muted);
  text-decoration:none;
  font-size:13px;
  margin-bottom:35px;
}
.premium-back:hover { color:var(--gold); }

.premium-hero {
  text-align:center;
  padding:30px 15px 55px;
}
.premium-decoration {
  display:flex;
  justify-content:center;
  gap:18px;
  color:var(--gold);
  margin-bottom:25px;
}
.premium-eyebrow {
  color:var(--gold);
  font-size:11px;
  font-weight:900;
  letter-spacing:3px;
}
.premium-crown {
  width:75px;
  height:75px;
  display:grid;
  place-items:center;
  margin:20px auto;
  border:1px solid rgba(214,173,89,.4);
  border-radius:22px;
  color:var(--gold);
  background:rgba(214,173,89,.1);
}
.premium-hero h1 {
  margin:0;
  font-size:clamp(32px,6vw,52px);
  font-weight:950;
}
.premium-hero p {
  max-width:570px;
  margin:15px auto;
  color:var(--muted);
  line-height:1.7;
}
.premium-current {
  display:inline-flex;
  align-items:center;
  gap:8px;
  margin-top:12px;
  padding:10px 16px;
  border:1px solid rgba(214,173,89,.4);
  border-radius:30px;
  color:var(--gold);
  background:rgba(214,173,89,.08);
  font-size:12px;
}
.premium-plans {
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:22px;
  align-items:stretch;
}
.premium-card {
  position:relative;
  display:flex;
  flex-direction:column;
  padding:30px;
  border:1px solid rgba(185,162,255,.3);
  border-radius:20px;
  background:linear-gradient(145deg,#192744,#101B32);
}
.premium-featured {
  border-color:rgba(214,173,89,.65);
  box-shadow:0 12px 45px rgba(0,0,0,.2);
}
.premium-popular {
  position:absolute;
  top:-13px;
  left:50%;
  transform:translateX(-50%);
  display:flex;
  align-items:center;
  gap:6px;
  padding:7px 13px;
  border-radius:20px;
  color:#091426;
  background:var(--gold);
  font-size:9px;
  font-weight:950;
  letter-spacing:1px;
  white-space:nowrap;
}
.premium-plan-icon {
  width:53px;
  height:53px;
  display:grid;
  place-items:center;
  border-radius:15px;
  color:var(--plan-color);
  background:color-mix(in srgb,var(--plan-color) 13%,transparent);
  margin-bottom:20px;
}
.premium-plan-label {
  color:var(--plan-color);
  font-size:9px;
  font-weight:900;
  letter-spacing:2px;
}
.premium-card h2 {
  margin:8px 0;
  font-size:26px;
  letter-spacing:1px;
}
.premium-subtitle {
  min-height:38px;
  margin:0;
  color:var(--muted);
  font-size:12px;
  line-height:1.6;
}
.premium-price {
  display:flex;
  align-items:baseline;
  gap:8px;
  margin:25px 0;
}
.premium-price strong {
  color:var(--plan-color);
  font-size:37px;
  font-weight:950;
}
.premium-price span {
  color:var(--muted);
  font-size:12px;
}
.premium-divider {
  height:1px;
  background:rgba(214,173,89,.2);
  margin-bottom:22px;
}
.premium-benefits {
  display:flex;
  flex-direction:column;
  gap:15px;
  flex:1;
  margin-bottom:27px;
}
.premium-benefits div {
  display:flex;
  align-items:flex-start;
  gap:10px;
  color:var(--ivory);
  font-size:12px;
  line-height:1.5;
}
.premium-benefits svg {
  flex-shrink:0;
  color:var(--plan-color);
}
.premium-button {
  display:flex;
  justify-content:center;
  align-items:center;
  gap:9px;
  width:100%;
  padding:15px;
  border:1px solid var(--plan-color);
  border-radius:11px;
  color:var(--night);
  background:var(--plan-color);
  font-weight:900;
  cursor:pointer;
  transition:.2s;
}
.premium-button:hover:not(:disabled) {
  filter:brightness(1.1);
  transform:translateY(-2px);
}
.premium-button:disabled {
  opacity:.65;
  cursor:default;
}
.premium-secure {
  display:flex;
  justify-content:center;
  align-items:center;
  gap:6px;
  margin-top:14px;
  color:var(--muted);
  font-size:10px;
}
.premium-message {
  margin-top:22px;
  padding:15px;
  border:1px solid rgba(214,173,89,.3);
  border-radius:12px;
  color:var(--gold);
  background:rgba(214,173,89,.08);
  text-align:center;
  font-size:13px;
}
.premium-loading {
  display:flex;
  justify-content:center;
  align-items:center;
  gap:12px;
  padding:50px;
  color:var(--gold);
}
.premium-note {
  display:flex;
  align-items:flex-start;
  gap:15px;
  margin-top:35px;
  padding:22px;
  border:1px solid rgba(214,173,89,.2);
  border-radius:15px;
  background:rgba(23,38,65,.7);
}
.premium-note>svg {
  flex-shrink:0;
  color:var(--gold);
}
.premium-note strong { font-size:13px; }
.premium-note p {
  margin:7px 0 0;
  color:var(--muted);
  font-size:12px;
  line-height:1.6;
}
.premium-footer {
  margin-top:50px;
  text-align:center;
  color:var(--muted);
}
.premium-footer span {
  color:var(--gold);
  font-size:11px;
  font-weight:900;
  letter-spacing:3px;
}
.premium-footer p { font-size:12px; }
.premium-spin { animation:premium-rotate 1s linear infinite; }
@keyframes premium-rotate { to { transform:rotate(360deg); } }

@media(max-width:700px) {
  .premium-plans { grid-template-columns:1fr; }
  .premium-card { padding:25px 20px; }
  .premium-hero { padding-bottom:40px; }
}
`
