
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Snowflake, Gift, Clock, History, ArrowLeft,
  RefreshCw, Sparkles, CheckCircle, Lock
} from 'lucide-react'

export default function Flakes() {
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState([])
  const [lastClaim, setLastClaim] = useState(null)
  const [loading, setLoading] = useState(true)
  const [claiming, setClaiming] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadWallet() {
    setLoading(true)
    setError('')

    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData.user) {
      setError('Connecte-toi pour accéder à ton portefeuille.')
      setLoading(false)
      return
    }

    const userId = authData.user.id

    const { data: wallet, error: walletError } = await supabase
      .from('member_wallets')
      .select('balance')
      .eq('user_id', userId)
      .maybeSingle()

    if (walletError) {
      setError(walletError.message)
      setLoading(false)
      return
    }

    setBalance(wallet?.balance || 0)

    const { data: claim, error: claimError } = await supabase
      .from('daily_flake_claims')
      .select('last_claim_at')
      .eq('user_id', userId)
      .maybeSingle()

    if (claimError) {
      setError(claimError.message)
      setLoading(false)
      return
    }

    setLastClaim(claim?.last_claim_at || null)

    const { data: history, error: historyError } = await supabase
      .from('flake_transactions')
      .select('id, amount, reason, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)

    if (historyError) {
      setError(historyError.message)
    }

    setTransactions(history || [])
    setLoading(false)
  }

  async function claimDaily() {
    setClaiming(true)
    setMessage('')
    setError('')

    const { data, error: claimError } = await supabase
      .rpc('claim_daily_flakes')

    if (claimError) {
      setError(claimError.message)
      setClaiming(false)
      return
    }

    const result = Array.isArray(data) ? data[0] : data

    if (!result) {
      setError('Réponse invalide du serveur.')
      setClaiming(false)
      return
    }

    setBalance(result.new_balance ?? balance)
    setMessage(result.message || '')

    await loadWallet()
    setClaiming(false)
  }

  useEffect(() => {
    loadWallet()
  }, [])

  const nextClaim = lastClaim
    ? new Date(new Date(lastClaim).getTime() + 24 * 60 * 60 * 1000)
    : null

  const canClaim = !nextClaim || nextClaim.getTime() <= Date.now()

  return (
    <main className="mw-flakes">
      <style>{styles}</style>

      <header className="flakes-header">
        <Link to="/profile" className="back-link">
          <ArrowLeft size={17} /> Retour au profil
        </Link>
        <div className="flakes-symbol"><Snowflake size={35} /></div>
        <small>MIMI WORLD · CURRENCY</small>
        <h1>Mon portefeuille</h1>
        <p>Collectionne des Flocons et profite des récompenses Mimi World.</p>
      </header>

      {loading ? (
        <div className="flakes-state">
          <RefreshCw className="spin" /> Chargement du portefeuille...
        </div>
      ) : error && !balance && !transactions.length ? (
        <div className="flakes-state">
          <Lock size={30} />
          <p>{error}</p>
          <Link to="/login">Se connecter</Link>
        </div>
      ) : (
        <>
          <section className="balance-card">
            <div className="balance-decoration"><Sparkles /></div>
            <small>TON SOLDE DISPONIBLE</small>
            <div className="balance-number">
              <Snowflake size={35} />
              <strong>{balance.toLocaleString('fr-FR')}</strong>
            </div>
            <span>FLOCONS MIMI WORLD</span>
          </section>

          <section className="daily-card">
            <div className="daily-icon"><Gift size={27} /></div>
            <div className="daily-content">
              <small>RÉCOMPENSE QUOTIDIENNE</small>
              <h2>25 Flocons gratuits</h2>
              <p>
                Reviens chaque jour pour récupérer ta récompense.
              </p>
            </div>

            <button
              onClick={claimDaily}
              disabled={!canClaim || claiming}
            >
              {claiming ? (
                <RefreshCw size={17} className="spin" />
              ) : canClaim ? (
                <><Gift size={17} /> Récupérer</>
              ) : (
                <><Lock size={16} /> Déjà récupérée</>
              )}
            </button>

            {!canClaim && nextClaim && (
              <div className="next-claim">
                <Clock size={15} />
                Prochaine récompense :
                {nextClaim.toLocaleString('fr-FR')}
              </div>
            )}
          </section>

          {message && (
            <div className="feedback success">
              <CheckCircle size={17} /> {message}
            </div>
          )}

          {error && <div className="feedback error">{error}</div>}

          <section className="history-card">
            <div className="section-title">
              <div>
                <small>WALLET ACTIVITY</small>
                <h2><History size={21} /> Historique</h2>
              </div>
              <Snowflake />
            </div>

            {transactions.length === 0 ? (
              <div className="empty-history">
                <Snowflake size={30} />
                <strong>Aucune transaction</strong>
                <span>Tes futurs gains apparaîtront ici.</span>
              </div>
            ) : (
              <div className="transaction-list">
                {transactions.map(item => (
                  <article key={item.id}>
                    <div className="transaction-icon">
                      <Snowflake size={19} />
                    </div>
                    <div className="transaction-info">
                      <strong>{item.reason}</strong>
                      <span>
                        {new Date(item.created_at).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <b className={item.amount >= 0 ? 'positive' : 'negative'}>
                      {item.amount > 0 ? '+' : ''}{item.amount} ❄
                    </b>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}

const styles = `
.mw-flakes {
  --night:#091426;
  --panel:#172641;
  --red:#A52D3A;
  --gold:#D6AD59;
  --ivory:#F4EFE4;
  --muted:#C0B9AE;
  max-width:900px;
  min-height:100vh;
  margin:auto;
  padding:35px 6% 100px;
  color:var(--ivory);
}
.mw-flakes * { box-sizing:border-box; }
.flakes-header { text-align:center; margin-bottom:30px; }
.back-link {
  display:flex;
  align-items:center;
  gap:8px;
  width:max-content;
  color:var(--gold);
  text-decoration:none;
  font-size:13px;
}
.flakes-symbol {
  width:75px;
  height:75px;
  display:grid;
  place-items:center;
  margin:25px auto 15px;
  border:1px solid rgba(214,173,89,.4);
  border-radius:23px;
  color:var(--gold);
  background:rgba(214,173,89,.1);
}
.flakes-header small,.balance-card small,.daily-content small,.section-title small {
  color:var(--gold);
  font-size:10px;
  font-weight:900;
  letter-spacing:2px;
}
.flakes-header h1 { margin:9px 0; font-size:34px; }
.flakes-header p { color:var(--muted); font-size:13px; }
.balance-card {
  position:relative;
  overflow:hidden;
  padding:30px;
  border:1px solid rgba(214,173,89,.4);
  border-radius:20px;
  text-align:center;
  background:
    radial-gradient(circle at 80% 10%,rgba(214,173,89,.2),transparent 35%),
    linear-gradient(130deg,#1B2C49,#101B32);
}
.balance-decoration {
  position:absolute;
  top:20px;
  right:22px;
  color:rgba(214,173,89,.5);
}
.balance-number {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:14px;
  margin:15px 0 5px;
  color:var(--gold);
}
.balance-number strong { font-size:55px; }
.balance-card>span { color:var(--muted); font-size:10px; letter-spacing:2px; }
.daily-card,.history-card {
  margin-top:20px;
  padding:23px;
  border:1px solid rgba(214,173,89,.2);
  border-radius:17px;
  background:rgba(23,38,65,.9);
}
.daily-card {
  display:grid;
  grid-template-columns:auto 1fr auto;
  align-items:center;
  gap:15px;
}
.daily-icon,.transaction-icon {
  display:grid;
  place-items:center;
  color:var(--gold);
  background:rgba(214,173,89,.12);
  border-radius:13px;
}
.daily-icon { width:52px; height:52px; }
.daily-content h2 { margin:6px 0; font-size:19px; }
.daily-content p { margin:0; color:var(--muted); font-size:12px; }
.daily-card button {
  display:flex;
  align-items:center;
  justify-content:center;
  gap:8px;
  padding:12px 15px;
  border:0;
  border-radius:10px;
  color:var(--ivory);
  background:var(--red);
  font-weight:850;
  cursor:pointer;
}
.daily-card button:disabled { opacity:.55; cursor:not-allowed; }
.next-claim {
  grid-column:1/-1;
  display:flex;
  align-items:center;
  gap:7px;
  color:var(--muted);
  font-size:11px;
}
.feedback {
  display:flex;
  align-items:center;
  gap:9px;
  margin-top:15px;
  padding:13px;
  border-radius:10px;
  font-size:13px;
}
.feedback.success { color:#a9e3b2; background:rgba(80,160,100,.12); }
.feedback.error { color:#ffaaaa; background:rgba(180,50,50,.12); }
.section-title {
  display:flex;
  align-items:center;
  justify-content:space-between;
  color:var(--gold);
}
.section-title h2 {
  display:flex;
  align-items:center;
  gap:9px;
  margin:7px 0 0;
  color:var(--ivory);
  font-size:22px;
}
.empty-history {
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:9px;
  padding:35px 10px 15px;
  color:var(--gold);
}
.empty-history span { color:var(--muted); font-size:12px; }
.transaction-list { display:flex; flex-direction:column; gap:10px; margin-top:20px; }
.transaction-list article {
  display:flex;
  align-items:center;
  gap:12px;
  padding:13px;
  border-radius:12px;
  background:rgba(9,20,38,.45);
}
.transaction-icon { width:40px; height:40px; flex-shrink:0; }
.transaction-info { display:flex; flex:1; flex-direction:column; gap:5px; min-width:0; }
.transaction-info strong { font-size:12px; }
.transaction-info span { color:var(--muted); font-size:10px; }
.transaction-list b { white-space:nowrap; font-size:13px; }
.positive { color:#a9e3b2; }
.negative { color:#ffaaaa; }
.flakes-state {
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:15px;
  min-height:200px;
  color:var(--gold);
  text-align:center;
}
.flakes-state a { color:var(--gold); }
.spin { animation:flake-spin 1s linear infinite; }
@keyframes flake-spin { to { transform:rotate(360deg); } }
@media(max-width:600px) {
  .mw-flakes { padding:25px 5% 70px; }
  .daily-card { grid-template-columns:auto 1fr; }
  .daily-card button { grid-column:1/-1; width:100%; }
  .balance-number strong { font-size:42px; }
  .balance-card { padding:25px 15px; }
  .transaction-list article { flex-wrap:wrap; }
}
`
