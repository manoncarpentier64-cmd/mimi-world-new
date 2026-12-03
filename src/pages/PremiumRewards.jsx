
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import {
  Gift, Snowflake, Crown, CheckCircle,
  Lock, RefreshCw, Sparkles
} from 'lucide-react'

export default function PremiumRewards() {
  const [user, setUser] = useState(null)
  const [plan, setPlan] = useState('free')
  const [rewards, setRewards] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState(null)
  const [message, setMessage] = useState('')

  const month = new Date()
  const rewardMonth = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  ).toISOString().slice(0, 10)

  async function loadData() {
    setLoading(true)
    setMessage('')

    const { data: auth } = await supabase.auth.getUser()
    const currentUser = auth?.user

    setUser(currentUser)

    if (!currentUser) {
      setLoading(false)
      return
    }

    const { data: subscription } = await supabase
      .from('member_subscriptions')
      .select('plan, status')
      .eq('user_id', currentUser.id)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle()

    const activePlan = ['plus', 'ultra'].includes(subscription?.plan)
      ? subscription.plan
      : 'free'

    setPlan(activePlan)

    const { data: rewardData, error: rewardError } = await supabase
      .from('premium_rewards')
      .select('*')
      .eq('active', true)
      .order('reward_value', { ascending: true })

    if (rewardError) {
      setMessage('Impossible de charger les récompenses.')
    } else {
      setRewards(rewardData || [])
    }

    const { data: claimData } = await supabase
      .from('premium_reward_claims')
      .select('reward_id, reward_month')
      .eq('user_id', currentUser.id)
      .eq('reward_month', rewardMonth)

    setClaims(claimData || [])
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  async function claimReward(reward) {
    if (!user || claiming) return

    setClaiming(reward.id)
    setMessage('')

    const { data, error } = await supabase.rpc(
      'claim_premium_reward',
      {
        p_reward_id: reward.id
      }
    )

    if (error || !data?.success) {
      setMessage(data?.message || error?.message || 'Impossible de récupérer cette récompense.')
    } else {
      setMessage('Ta récompense a bien été récupérée !')
      await loadData()
    }

    setClaiming(null)
  }

  const canAccess = (requiredPlan) => {
    if (plan === 'ultra') return true
    if (plan === 'plus') return requiredPlan === 'plus'
    return false
  }

  const hasClaimed = (reward) =>
    claims.some(
      claim =>
        claim.reward_id === reward.id &&
        claim.reward_month === rewardMonth
    )

  return (
    <main className="premium-rewards-page">
      <style>{`
        .premium-rewards-page {
          min-height:100vh;
          padding:55px 5% 90px;
          color:#f4efe4;
          background:
            radial-gradient(ellipse at 50% 0%,#49301f 0%,transparent 42%),
            #101b32;
        }

        .pr-container { max-width:1050px;margin:auto; }

        .pr-hero { text-align:center;margin-bottom:40px; }

        .pr-eyebrow {
          color:#d6ad59;font-size:11px;font-weight:900;
          letter-spacing:3px;
        }

        .pr-hero-icon {
          width:72px;height:72px;margin:20px auto;
          display:grid;place-items:center;border-radius:22px;
          color:#f4d38b;background:#76502a;
        }

        .pr-hero h1 {
          font-size:clamp(32px,5vw,48px);
          margin:10px 0;
        }

        .pr-hero p { color:#bdb0cb;line-height:1.7; }

        .pr-plan {
          max-width:500px;margin:25px auto 40px;
          padding:17px;border:1px solid #d6ad5940;
          border-radius:14px;background:#d6ad590c;
          text-align:center;
        }

        .pr-plan strong { color:#d6ad59; }

        .pr-grid {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:20px;
        }

        .pr-card {
          padding:25px;border:1px solid #ffffff20;
          border-radius:18px;background:#192942;
        }

        .pr-card h2 { font-size:19px;margin:15px 0 8px; }

        .pr-card p {
          color:#bdb0cb;font-size:13px;line-height:1.7;
        }

        .pr-value {
          font-size:27px;font-weight:950;
          color:#d6ad59;margin:18px 0;
        }

        .pr-tag {
          display:inline-flex;align-items:center;gap:6px;
          padding:6px 10px;border-radius:30px;
          color:#d6ad59;background:#d6ad5918;
          font-size:10px;font-weight:900;
        }

        .pr-button {
          width:100%;padding:13px;border:0;
          border-radius:10px;background:#d6ad59;
          color:#101b32;font-weight:900;cursor:pointer;
          display:flex;align-items:center;justify-content:center;gap:8px;
        }

        .pr-button:disabled {
          opacity:.6;cursor:not-allowed;
        }

        .pr-button.claimed {
          color:#a9d8b7;background:#244536;
        }

        .pr-button.locked {
          color:#aaa;background:#ffffff12;
        }

        .pr-message {
          margin:20px 0;padding:13px;border-radius:10px;
          background:#d6ad5915;color:#e8d39e;
          text-align:center;font-size:13px;
        }

        .pr-empty {
          grid-column:1/-1;text-align:center;
          padding:35px;color:#bdb0cb;
        }

        @media(max-width:650px) {
          .pr-grid { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="pr-container">
        <header className="pr-hero">
          <div className="pr-eyebrow">MIMI WORLD MEMBERSHIP</div>
          <div className="pr-hero-icon"><Gift size={34} /></div>
          <h1>Mes récompenses</h1>
          <p>
            Tes cadeaux mensuels t'attendent.
            Récupère les récompenses réservées à ton abonnement.
          </p>
        </header>

        <div className="pr-plan">
          Ton abonnement :{' '}
          <strong>
            {loading ? 'Chargement...' :
              plan === 'ultra' ? 'Mimi Ultra' :
              plan === 'plus' ? 'Mimi Plus' : 'Gratuit'}
          </strong>
        </div>

        {message && <div className="pr-message">{message}</div>}

        {!user && !loading && (
          <div className="pr-empty">
            Connecte-toi pour accéder à tes récompenses.
          </div>
        )}

        {loading ? (
          <div className="pr-empty">
            <RefreshCw className="animate-spin" />
            <p>Chargement des récompenses...</p>
          </div>
        ) : user && (
          <div className="pr-grid">
            {rewards.map(reward => {
              const accessible = canAccess(reward.required_plan)
              const claimed = hasClaimed(reward)
              const isFlakes = reward.reward_type === 'flakes'

              return (
                <article className="pr-card" key={reward.id}>
                  <span className="pr-tag">
                    {reward.required_plan === 'ultra'
                      ? <Crown size={13} />
                      : <Sparkles size={13} />}
                    {reward.required_plan.toUpperCase()}
                  </span>

                  <h2>{reward.title}</h2>
                  <p>{reward.description}</p>

                  <div className="pr-value">
                    {isFlakes
                      ? <><Snowflake size={22} /> {reward.reward_value} Flocons</>
                      : <><Gift size={22} /> {reward.reward_value} pack(s)</>}
                  </div>

                  {claimed ? (
                    <button className="pr-button claimed" disabled>
                      <CheckCircle size={17} />
                      Déjà récupérée
                    </button>
                  ) : !accessible ? (
                    <button className="pr-button locked" disabled>
                      <Lock size={17} />
                      Réservée aux membres {reward.required_plan === 'ultra' ? 'Ultra' : 'Plus'}
                    </button>
                  ) : (
                    <button
                      className="pr-button"
                      disabled={claiming !== null}
                      onClick={() => claimReward(reward)}
                    >
                      {claiming === reward.id
                        ? 'Récupération...'
                        : 'Récupérer ma récompense'}
                    </button>
                  )}
                </article>
              )
            })}

            {rewards.length === 0 && (
              <div className="pr-empty">
                Aucune récompense disponible pour le moment.
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
