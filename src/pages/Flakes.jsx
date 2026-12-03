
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

    if (historyError) setError(historyError.message)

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
    setMessage(result.message || 'Récompense récupérée !')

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
          <ArrowLeft size={17} />
          Retour au profil
        </Link>

        <div className="flakes-symbol">
          <Snowflake size={35} />
        </div>

        <div className="flakes-eyebrow">
          MIMI WORLD · CURRENCY
        </div>

        <h1>Mon portefeuille</h1>
        <p>
          Collectionne des Flocons et profite des récompenses Mimi World.
        </p>
      </header>

      {loading ? (
        <div className="flakes-state">
          <RefreshCw className="spin" />
          Chargement du portefeuille...
        </div>
      ) : error && !balance && !transactions.length ? (
        <div className="flakes-state error-state">
          <Lock size={30} />
          <p>{error}</p>
          <Link to="/login">Se connecter</Link>
        </div>
      ) : (
        <>
          <section className="balance-card">
            <div className="balance-glow" />
            <div className="balance-decoration">
              <Sparkles size={25} />
            </div>

            <div className="balance-label">
              TON SOLDE DISPONIBLE
            </div>

            <div className="balance-number">
              <Snowflake size={38} />
              <strong>{balance.toLocaleString('fr-FR')}</strong>
            </div>

            <span className="balance-caption">
              FLOCONS MIMI WORLD
            </span>

            <div className="balance-bottom">
              <span>✦</span>
              Ta monnaie virtuelle Mimi World
              <span>✦</span>
            </div>
          </section>

          <section className="daily-card">
            <div className="daily-icon">
              <Gift size={27} />
            </div>

            <div className="daily-content">
              <small>RÉCOMPENSE QUOTIDIENNE</small>
              <h2>25 Flocons gratuits</h2>
              <p>
                Reviens chaque jour pour récupérer ta récompense.
              </p>

              {!canClaim && nextClaim && (
                <div className="next-claim">
                  <Clock size={14} />
                  Prochaine récompense :
                  {nextClaim.toLocaleString('fr-FR')}
                </div>
              )}
            </div>

            <button
              className="claim-button"
              onClick={claimDaily}
              disabled={!canClaim || claiming}
            >
              {claiming ? (
                <RefreshCw size={17} className="spin" />
              ) : canClaim ? (
                <>
                  <Gift size={17} />
                  Récupérer
                </>
              ) : (
                <>
                  <CheckCircle size={17} />
                  Déjà récupérée
                </>
              )}
            </button>
          </section>

          {message && (
            <div className="feedback success">
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          {error && (
            <div className="feedback error">
              {error}
            </div>
          )}

          <section className="history-card">
            <div className="section-title">
              <div>
                <small>WALLET ACTIVITY</small>
                <h2>
                  <History size={22} />
                  Historique
                </h2>
                <p>Retrouve tes derniers mouvements de Flocons.</p>
              </div>

              <div className="history-decoration">
                <Snowflake size={25} />
              </div>
            </div>

            {transactions.length === 0 ? (
              <div className="empty-history">
                <div className="empty-icon">
                  <History size={27} />
                </div>
                <strong>Aucune transaction</strong>
                <span>
                  Tes futurs gains et dépenses apparaîtront ici.
                </span>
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
                      {item.amount > 0 ? '+' : ''}
                      {item.amount} ❄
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
  --purple: #A855F7;
  --pink: #E879F9;
  --deep: #08060D;
  --panel: #171020;
  --panel-light: #21152E;
  --text: #F7F0FF;
  --muted: #A99BB8;
  --border: rgba(168,85,247,.22);

  width: 100%;
  max-width: 1150px;
  min-height: 100vh;
  margin: auto;
  padding: 35px 5% 100px;
  color: var(--text);
  background: transparent;
  box-sizing: border-box;
}

.mw-flakes * {
  box-sizing: border-box;
}

.mw-flakes ::selection {
  color: white;
  background: #8737C7;
}

.flakes-header {
  position: relative;
  text-align: center;
  margin-bottom: 35px;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 8px;
  width: max-content;
  color: #C78BFA;
  text-decoration: none;
  font-size: 13px;
  font-weight: 700;
  transition: .2s;
}

.back-link:hover {
  color: var(--pink);
  transform: translateX(-3px);
}

.flakes-symbol {
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  margin: 25px auto 16px;
  border: 1px solid rgba(168,85,247,.4);
  border-radius: 23px;
  color: var(--pink);
  background: linear-gradient(145deg,rgba(168,85,247,.2),rgba(232,121,249,.06));
  box-shadow: 0 0 35px rgba(168,85,247,.13);
}

.flakes-eyebrow {
  display: table;
  margin: auto;
  padding: 6px 12px;
  border: 1px solid rgba(168,85,247,.2);
  border-radius: 30px;
  color: #D7A5FF;
  background: rgba(168,85,247,.09);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 2px;
}

.flakes-header h1 {
  margin: 15px 0 8px;
  color: var(--text);
  font-size: clamp(29px,4vw,40px);
  font-weight: 900;
  letter-spacing: -1px;
}

.flakes-header p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

/* SOLDE */

.balance-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 38px 25px 28px;
  border: 1px solid rgba(168,85,247,.38);
  border-radius: 23px;
  text-align: center;
  background:
    radial-gradient(ellipse at 50% 110%,rgba(168,85,247,.25),transparent 55%),
    linear-gradient(135deg,#21142F,#130D1D 65%,#21132D);
  box-shadow: 0 15px 45px rgba(0,0,0,.2);
}

.balance-glow {
  position: absolute;
  z-index: -1;
  width: 300px;
  height: 300px;
  top: -220px;
  left: calc(50% - 150px);
  border-radius: 50%;
  background: rgba(168,85,247,.22);
  filter: blur(35px);
}

.balance-decoration {
  position: absolute;
  top: 22px;
  right: 24px;
  color: rgba(232,121,249,.65);
}

.balance-label {
  color: #D7A5FF;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 2px;
}

.balance-number {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin: 18px 0 5px;
  color: var(--pink);
}

.balance-number strong {
  font-size: clamp(45px,7vw,65px);
  font-weight: 950;
  letter-spacing: -2px;
  text-shadow: 0 0 25px rgba(232,121,249,.2);
}

.balance-caption {
  color: #C4B3D3;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.balance-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
  color: #8F7B9E;
  font-size: 10px;
}

.balance-bottom span {
  color: var(--purple);
}

/* RÉCOMPENSE */

.daily-card,
.history-card {
  margin-top: 20px;
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 19px;
  background: linear-gradient(145deg,rgba(29,19,41,.96),rgba(17,12,25,.96));
  box-shadow: 0 12px 35px rgba(0,0,0,.15);
}

.daily-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 17px;
}

.daily-icon,
.transaction-icon {
  display: grid;
  place-items: center;
  color: var(--pink);
  background: rgba(168,85,247,.13);
  border: 1px solid rgba(168,85,247,.17);
  border-radius: 15px;
}

.daily-icon {
  width: 58px;
  height: 58px;
}

.daily-content small,
.section-title small {
  color: #C78BFA;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 2px;
}

.daily-content h2 {
  margin: 7px 0;
  color: var(--text);
  font-size: 20px;
}

.daily-content p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.claim-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-width: 150px;
  padding: 14px 18px;
  border: 1px solid rgba(232,121,249,.3);
  border-radius: 12px;
  color: white;
  background: linear-gradient(135deg,#9333EA,#C026D3);
  font-size: 13px;
  font-weight: 850;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(168,85,247,.2);
  transition: .2s;
}

.claim-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 9px 25px rgba(168,85,247,.35);
}

.claim-button:disabled {
  opacity: .55;
  cursor: not-allowed;
  box-shadow: none;
}

.next-claim {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  color: #B89BCB;
  font-size: 11px;
}

/* MESSAGES */

.feedback {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 15px;
  padding: 14px;
  border: 1px solid transparent;
  border-radius: 12px;
  font-size: 13px;
}

.feedback.success {
  color: #C4F3D0;
  border-color: rgba(74,222,128,.2);
  background: rgba(74,222,128,.08);
}

.feedback.error {
  color: #FFAAAA;
  border-color: rgba(248,113,113,.2);
  background: rgba(248,113,113,.08);
}

/* HISTORIQUE */

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
  color: var(--text);
  font-size: 23px;
}

.section-title h2 svg {
  color: var(--pink);
}

.section-title p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.history-decoration {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  color: var(--pink);
  background: rgba(168,85,247,.1);
}

.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 42px 10px 20px;
  text-align: center;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  margin-bottom: 5px;
  border: 1px solid var(--border);
  border-radius: 18px;
  color: var(--pink);
  background: rgba(168,85,247,.1);
}

.empty-history strong {
  color: var(--text);
  font-size: 14px;
}

.empty-history span {
  color: var(--muted);
  font-size: 12px;
}

.transaction-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 23px;
}

.transaction-list article {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
  padding: 14px;
  border: 1px solid rgba(168,85,247,.09);
  border-radius: 13px;
  background: rgba(8,6,13,.4);
  transition: .2s;
}

.transaction-list article:hover {
  border-color: rgba(168,85,247,.3);
  background: rgba(168,85,247,.06);
}

.transaction-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
}

.transaction-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.transaction-info strong {
  overflow-wrap: anywhere;
  color: var(--text);
  font-size: 13px;
}

.transaction-info span {
  color: var(--muted);
  font-size: 10px;
}

.transaction-list b {
  white-space: nowrap;
  font-size: 14px;
}

.positive {
  color: #86E6A3;
}

.negative {
  color: #F58EAE;
}

/* CHARGEMENT */

.flakes-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  min-height: 240px;
  color: var(--pink);
  text-align: center;
}

.flakes-state p {
  color: var(--muted);
}

.flakes-state a {
  color: #D7A5FF;
  font-weight: 800;
}

.error-state {
  padding: 25px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--panel);
}

.spin {
  animation: flake-spin 1s linear infinite;
}

@keyframes flake-spin {
  to { transform: rotate(360deg); }
}

/* RESPONSIVE */

@media(max-width:650px) {
  .mw-flakes {
    padding: 24px 16px 70px;
  }

  .flakes-header {
    margin-bottom: 25px;
  }

  .flakes-header h1 {
    font-size: 29px;
  }

  .balance-card {
    padding: 30px 15px 23px;
  }

  .balance-number {
    gap: 9px;
  }

  .balance-number svg {
    width: 28px;
  }

  .daily-card {
    grid-template-columns: auto 1fr;
    gap: 13px;
    padding: 19px;
  }

  .daily-icon {
    width: 49px;
    height: 49px;
  }

  .daily-content h2 {
    font-size: 17px;
  }

  .daily-content p {
    line-height: 1.5;
  }

  .claim-button {
    grid-column: 1 / -1;
    width: 100%;
  }

  .history-card {
    padding: 19px;
  }

  .section-title h2 {
    font-size: 21px;
  }

  .transaction-list article {
    padding: 11px;
    gap: 10px;
  }

  .transaction-info strong {
    font-size: 12px;
  }

  .transaction-list b {
    font-size: 12px;
  }
}

@media(max-width:380px) {
  .mw-flakes {
    padding-right: 12px;
    padding-left: 12px;
  }

  .balance-number strong {
    font-size: 39px;
  }

  .history-decoration {
    display: none;
  }
}
`
