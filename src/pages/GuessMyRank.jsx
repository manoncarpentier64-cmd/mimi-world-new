
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  ArrowLeft, Trophy, Target, Upload, Send,
  Eye, Crown, RefreshCw, Sparkles, ImagePlus,
  CheckCircle, Medal, Gamepad2, Snowflake,
  Crosshair, Star, ShieldCheck
} from 'lucide-react'

const BUCKET = 'guess-my-rank'

const ranks = [
  'Fer 1', 'Fer 2', 'Fer 3',
  'Bronze 1', 'Bronze 2', 'Bronze 3',
  'Silver 1', 'Silver 2', 'Silver 3',
  'Gold 1', 'Gold 2', 'Gold 3',
  'Platinum 1', 'Platinum 2', 'Platinum 3',
  'Diamond 1', 'Diamond 2', 'Diamond 3',
  'Ascendant 1', 'Ascendant 2', 'Ascendant 3',
  'Immortal 1', 'Immortal 2', 'Immortal 3',
  'Radiant'
]

const rankTierIds = {
  'Fer 1': 3, 'Fer 2': 4, 'Fer 3': 5,
  'Bronze 1': 6, 'Bronze 2': 7, 'Bronze 3': 8,
  'Silver 1': 9, 'Silver 2': 10, 'Silver 3': 11,
  'Gold 1': 12, 'Gold 2': 13, 'Gold 3': 14,
  'Platinum 1': 15, 'Platinum 2': 16, 'Platinum 3': 17,
  'Diamond 1': 18, 'Diamond 2': 19, 'Diamond 3': 20,
  'Ascendant 1': 21, 'Ascendant 2': 22, 'Ascendant 3': 23,
  'Immortal 1': 24, 'Immortal 2': 25, 'Immortal 3': 26,
  'Radiant': 27
}

function getRankStyle(rank) {
  if (!rank) return { color: '#C0B9AE', label: 'NON CLASSÉ' }

  if (rank.startsWith('Fer')) return { color: '#A8A8A8', label: 'FER' }
  if (rank.startsWith('Bronze')) return { color: '#CD8C59', label: 'BRONZE' }
  if (rank.startsWith('Silver')) return { color: '#C8D2DF', label: 'SILVER' }
  if (rank.startsWith('Gold')) return { color: '#E8B94F', label: 'GOLD' }
  if (rank.startsWith('Platinum')) return { color: '#65D6C1', label: 'PLATINUM' }
  if (rank.startsWith('Diamond')) return { color: '#83B9FF', label: 'DIAMOND' }
  if (rank.startsWith('Ascendant')) return { color: '#64D99A', label: 'ASCENDANT' }
  if (rank.startsWith('Immortal')) return { color: '#E87587', label: 'IMMORTAL' }
  if (rank === 'Radiant') return { color: '#FFE58A', label: 'RADIANT' }

  return { color: '#D6AD59', label: rank }
}

function RankLogo({ rank, rankIcons, size = 48 }) {
  const tierId = rankTierIds[rank]
  const image = rankIcons[tierId]
  const style = getRankStyle(rank)

  return (
    <span
      className="gmr-logo-wrap"
      style={{
        '--rank-color': style.color,
        width: size,
        height: size
      }}
    >
      {image ? (
        <img src={image} alt={`Emblème ${rank}`} loading="lazy" />
      ) : (
        <span className="gmr-logo-fallback">◆</span>
      )}
    </span>
  )
}

function RankBadge({ rank, rankIcons }) {
  const style = getRankStyle(rank)

  return (
    <div
      className={`gmr-rank-badge ${rank === 'Radiant' ? 'gmr-radiant' : ''}`}
      style={{ '--rank-color': style.color }}
    >
      <RankLogo rank={rank} rankIcons={rankIcons} size={58} />
      <span className="gmr-rank-text">
        <small>{style.label}</small>
        <strong>{rank}</strong>
      </span>
    </div>
  )
}

function RankPicker({ value, onChange, rankIcons, label }) {
  return (
    <div className="gmr-picker">
      {label && <span className="gmr-label">{label}</span>}

      <div className="gmr-rank-grid">
        {ranks.map(rank => {
          const style = getRankStyle(rank)
          const selected = value === rank

          return (
            <button
              type="button"
              key={rank}
              className={`gmr-rank-option ${selected ? 'selected' : ''}`}
              onClick={() => onChange(rank)}
              style={{ '--rank-color': style.color }}
              aria-pressed={selected}
            >
              <RankLogo rank={rank} rankIcons={rankIcons} size={43} />
              <span>{rank}</span>
              {selected && <CheckCircle size={14} className="gmr-selected-check" />}
            </button>
          )
        })}
      </div>

      {!value && (
        <p className="gmr-picker-hint">Sélectionne un rang dans la liste.</p>
      )}

      {value && (
        <div className="gmr-picked">
          <RankLogo rank={value} rankIcons={rankIcons} size={35} />
          <span>Rang sélectionné : <strong>{value}</strong></span>
        </div>
      )}
    </div>
  )
}

export default function GuessMyRank() {
  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('Membre')
  const [posts, setPosts] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [myVotes, setMyVotes] = useState([])
  const [selectedRanks, setSelectedRanks] = useState({})
  const [description, setDescription] = useState('')
  const [actualRank, setActualRank] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [rankIcons, setRankIcons] = useState({})

  useEffect(() => {
    initialize()
    loadRankIcons()
  }, [])

  async function loadRankIcons() {
    try {
      const response = await fetch(
        'https://valorant-api.com/v1/competitivetiers'
      )

      if (!response.ok) throw new Error('API indisponible')

      const result = await response.json()
      const sets = result.data || []
      const icons = {}

      // Récupération des emblèmes dans tous les ensembles
      sets.forEach(set => {
        ;(set.tiers || []).forEach(tier => {
          if (tier.largeIcon && tier.tier >= 3 && tier.tier <= 27) {
            icons[tier.tier] = tier.largeIcon
          }
        })
      })

      setRankIcons(icons)
    } catch (err) {
      console.error('Erreur chargement logos Valorant :', err)
      setRankIcons({})
    }
  }

  async function initialize() {
    const { data } = await supabase.auth.getUser()
    const currentUser = data?.user || null

    setUser(currentUser)

    if (currentUser) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', currentUser.id)
        .maybeSingle()

      if (profile?.username) {
        setUsername(profile.username)
      } else if (currentUser.user_metadata?.username) {
        setUsername(currentUser.user_metadata.username)
      }
    }

    await loadData(currentUser)
  }

  async function loadData(currentUser = user) {
    setLoading(true)
    setError('')

    const { data: challenges, error: challengeError } = await supabase
      .from('guess_my_rank_public')
      .select('*')
      .order('created_at', { ascending: false })

    if (challengeError) {
      setError('Impossible de charger les défis. Vérifie le SQL Supabase.')
      setLoading(false)
      return
    }

    const formattedPosts = (challenges || []).map(post => ({
      ...post,
      image_url: supabase.storage
        .from(BUCKET)
        .getPublicUrl(post.image_path).data.publicUrl
    }))

    setPosts(formattedPosts)

    if (currentUser) {
      const { data: votes } = await supabase
        .from('guess_my_rank_votes')
        .select('submission_id')
        .eq('user_id', currentUser.id)

      setMyVotes((votes || []).map(vote => vote.submission_id))
    } else {
      setMyVotes([])
    }

    const { data: scores } = await supabase
      .from('guess_my_rank_leaderboard')
      .select('*')
      .order('points', { ascending: false })
      .limit(10)

    if (scores?.length) {
      const ids = [...new Set(scores.map(score => score.user_id))]

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', ids)

      setLeaderboard(scores.map(score => ({
        ...score,
        username:
          profiles?.find(profile => profile.id === score.user_id)?.username ||
          'Joueur'
      })))
    } else {
      setLeaderboard([])
    }

    setLoading(false)
  }

  async function submitChallenge(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!user) {
      setError('Connecte-toi pour proposer une capture.')
      return
    }

    if (!file || !actualRank) {
      setError('Ajoute une capture et sélectionne ton vrai rang.')
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Formats acceptés : JPG, PNG et WEBP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ta capture ne doit pas dépasser 5 Mo.')
      return
    }

    setSending(true)

    const id = crypto.randomUUID()
    const extension = file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
        ? 'webp'
        : 'jpg'

    const path = `${user.id}/${id}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      setError("Impossible d'envoyer ta capture. Vérifie les règles du stockage.")
      setSending(false)
      return
    }

    const { error: insertError } = await supabase
      .from('guess_my_rank_submissions')
      .insert({
        id,
        user_id: user.id,
        display_name: username,
        description: description.trim(),
        image_path: path,
        actual_rank: actualRank
      })

    if (insertError) {
      await supabase.storage.from(BUCKET).remove([path])
      setError("Impossible de publier ton défi. Vérifie les permissions Supabase.")
      setSending(false)
      return
    }

    setDescription('')
    setActualRank('')
    setFile(null)
    setSuccess('Ta capture a été publiée ! Les membres peuvent maintenant deviner ton rang.')

    const input = document.getElementById('guess-rank-file')
    if (input) input.value = ''

    await loadData(user)
    setSending(false)
  }

  async function vote(post) {
    setError('')
    setSuccess('')

    if (!user) {
      setError('Connecte-toi pour voter.')
      return
    }

    if (post.user_id === user.id) {
      setError('Tu ne peux pas voter sur ton propre défi.')
      return
    }

    if (myVotes.includes(post.id)) {
      setError('Tu as déjà voté sur ce défi.')
      return
    }

    const guessedRank = selectedRanks[post.id]

    if (!guessedRank) {
      setError('Sélectionne un rang avant de voter.')
      return
    }

    const { error: voteError } = await supabase
      .from('guess_my_rank_votes')
      .insert({
        submission_id: post.id,
        user_id: user.id,
        guessed_rank: guessedRank
      })

    if (voteError) {
      setError('Ton vote n’a pas pu être enregistré. Tu as peut-être déjà voté.')
      return
    }

    setSuccess('Vote enregistré ! Le résultat sera disponible après la révélation.')
    await loadData(user)
  }

  async function reveal(postId) {
    setError('')
    setSuccess('')

    const { error: revealError } = await supabase.rpc(
      'reveal_guess_my_rank',
      { p_submission_id: postId }
    )

    if (revealError) {
      setError('Impossible de révéler le rang.')
      return
    }

    setSuccess('Le vrai rang a été révélé !')
    await loadData(user)
  }

  return (
    <main className="gmr-page">
      <style>{`
        .gmr-page {
          --g-bg:#091426;--g-night:#101B32;--g-panel:#172641;
          --g-panel2:#20314C;--g-red:#A52D3A;--g-red-dark:#76212D;
          --g-gold:#D6AD59;--g-ivory:#F4EFE4;--g-muted:#C0B9AE;
          --g-border:rgba(214,173,89,.23);
          min-height:100vh;padding:125px 6% 90px;color:var(--g-ivory);
          background:radial-gradient(ellipse at 15% 10%,rgba(165,45,58,.12),transparent 30%),
          radial-gradient(ellipse at 85% 30%,rgba(214,173,89,.07),transparent 30%),
          linear-gradient(145deg,#101B32,#091426 65%,#070F1D);
          position:relative;overflow:hidden;
        }
        .gmr-page *{box-sizing:border-box}
        .gmr-container{max-width:1200px;margin:auto;position:relative;z-index:1}
        .gmr-back{display:inline-flex;align-items:center;gap:9px;color:var(--g-muted);
          text-decoration:none;margin-bottom:25px;font-size:13px;font-weight:700;transition:.2s}
        .gmr-back:hover{color:var(--g-gold);transform:translateX(-4px)}
        .gmr-hero{position:relative;overflow:hidden;padding:55px 50px;border:1px solid var(--g-border);
          border-radius:27px;background:radial-gradient(circle at 85% 20%,rgba(214,173,89,.16),transparent 30%),
          radial-gradient(circle at 100% 100%,rgba(165,45,58,.2),transparent 35%),
          linear-gradient(125deg,#20314C,#172641 65%,#351D2A);box-shadow:0 25px 70px rgba(0,0,0,.25)}
        .gmr-hero::before{content:'';position:absolute;width:280px;height:280px;right:-80px;top:-90px;
          border:1px solid rgba(214,173,89,.12);border-radius:50%;
          box-shadow:0 0 0 25px rgba(214,173,89,.025),0 0 0 55px rgba(214,173,89,.025)}
        .gmr-hero-decoration{position:absolute;right:9%;top:50%;transform:translateY(-50%);
          color:rgba(214,173,89,.16);pointer-events:none}
        .gmr-hero-decoration svg{width:180px;height:180px;stroke-width:.8}
        .gmr-kicker{display:inline-flex;align-items:center;gap:9px;color:var(--g-gold);
          font-size:11px;letter-spacing:3px;font-weight:900;text-transform:uppercase}
        .gmr-kicker svg{animation:gmr-sparkle 3s ease-in-out infinite}
        .gmr-hero h1{position:relative;font-size:clamp(38px,6vw,72px);margin:20px 0 12px;
          letter-spacing:-3px;line-height:1;font-weight:1000}
        .gmr-hero h1 span{color:var(--g-gold);text-shadow:0 0 35px rgba(214,173,89,.2)}
        .gmr-hero p{max-width:620px;color:var(--g-muted);line-height:1.8;font-size:14px;position:relative}
        .gmr-hero-tag{display:inline-flex;align-items:center;gap:8px;margin-top:20px;padding:9px 14px;
          border:1px solid rgba(214,173,89,.3);border-radius:30px;background:rgba(9,20,38,.35);
          color:var(--g-gold);font-size:11px;font-weight:800;letter-spacing:1px}
        .gmr-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:22px 0 35px}
        .gmr-stat{display:flex;align-items:center;gap:16px;padding:20px;
          background:linear-gradient(145deg,rgba(32,49,76,.9),rgba(17,30,52,.95));
          border:1px solid var(--g-border);border-radius:17px;transition:.25s}
        .gmr-stat:hover{transform:translateY(-4px);border-color:rgba(214,173,89,.55)}
        .gmr-stat-icon{width:45px;height:45px;flex-shrink:0;display:grid;place-items:center;
          border-radius:13px;color:var(--g-gold);background:rgba(214,173,89,.1);
          border:1px solid rgba(214,173,89,.18)}
        .gmr-stat strong{display:block;color:var(--g-ivory);font-size:26px;line-height:1.2;margin-bottom:4px}
        .gmr-stat span{color:var(--g-muted);font-size:11px;font-weight:700}
        .gmr-panel{padding:27px;margin-top:24px;border:1px solid var(--g-border);
          background:linear-gradient(145deg,rgba(23,38,65,.96),rgba(11,22,40,.98));
          border-radius:20px;box-shadow:0 15px 40px rgba(0,0,0,.13)}
        .gmr-panel h2{display:flex;align-items:center;gap:11px;margin:0 0 20px;font-size:19px;font-weight:900}
        .gmr-panel h2 svg,.gmr-section-title svg{color:var(--g-gold)}
        .gmr-panel h2::after{content:'';height:1px;flex:1;margin-left:8px;
          background:linear-gradient(90deg,var(--g-border),transparent)}
        .gmr-form{display:grid;gap:19px}
        .gmr-label{display:block;margin-bottom:10px;color:var(--g-gold);font-size:12px;
          font-weight:900;letter-spacing:.5px}
        .gmr-input{width:100%;padding:14px 15px;color:var(--g-ivory);background:#0B1628;
          border:1px solid rgba(214,173,89,.2);border-radius:11px;font:inherit;font-size:13px;outline:none}
        .gmr-input:focus{border-color:var(--g-gold);box-shadow:0 0 0 3px rgba(214,173,89,.08)}
        .gmr-file{padding:24px;border:1px dashed rgba(214,173,89,.45);border-radius:15px;
          background:radial-gradient(circle at 50% 0%,rgba(214,173,89,.07),transparent 70%),rgba(9,20,38,.55)}
        .gmr-file input{display:block;width:100%;margin-top:15px;color:var(--g-muted);font-size:12px}
        .gmr-file input::file-selector-button{padding:10px 14px;margin-right:12px;
          border:1px solid rgba(214,173,89,.35);border-radius:8px;background:var(--g-panel2);
          color:var(--g-gold);font-weight:800;cursor:pointer}
        .gmr-button{display:inline-flex;justify-content:center;align-items:center;gap:9px;padding:13px 20px;
          border:1px solid rgba(214,173,89,.45);border-radius:11px;
          background:linear-gradient(135deg,var(--g-red),var(--g-red-dark));color:var(--g-ivory);
          font-size:13px;font-weight:900;cursor:pointer;text-decoration:none;transition:.25s}
        .gmr-button:hover:not(:disabled){transform:translateY(-3px);border-color:var(--g-gold)}
        .gmr-button:disabled{opacity:.45;cursor:not-allowed}
        .gmr-small{color:var(--g-muted);font-size:12px;line-height:1.8}
        .gmr-notice,.gmr-error,.gmr-success{display:flex;align-items:center;gap:9px;margin-top:15px;
          padding:13px 15px;border-radius:11px;font-size:12px;line-height:1.6}
        .gmr-notice{background:rgba(214,173,89,.08);border:1px solid rgba(214,173,89,.2);color:var(--g-gold)}
        .gmr-error{background:rgba(165,45,58,.12);border:1px solid rgba(242,165,165,.2);color:#F2A5A5}
        .gmr-success{background:rgba(91,153,111,.1);border:1px solid rgba(143,205,158,.2);color:#B8D9B6}
        .gmr-layout{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:25px;align-items:start;margin-top:35px}
        .gmr-section-title{display:flex;align-items:center;gap:11px;margin:0 0 20px;font-size:22px;font-weight:950}
        .gmr-challenge{overflow:hidden;margin-bottom:20px;border:1px solid var(--g-border);border-radius:19px;
          background:linear-gradient(145deg,#172641,#111E34);box-shadow:0 12px 35px rgba(0,0,0,.16);transition:.25s}
        .gmr-challenge:hover{transform:translateY(-3px);border-color:rgba(214,173,89,.48)}
        .gmr-challenge-head{display:flex;justify-content:space-between;align-items:center;gap:10px;
          padding:17px 21px;border-bottom:1px solid var(--g-border);background:rgba(9,20,38,.25)}
        .gmr-player{display:flex;align-items:center;gap:9px;color:var(--g-ivory);font-weight:900;font-size:14px}
        .gmr-player::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--g-gold)}
        .gmr-date{color:var(--g-muted);font-size:11px}
        .gmr-challenge-body{padding:21px}
        .gmr-image{display:block;width:100%;max-height:440px;object-fit:contain;border-radius:13px;
          background:#080F1D;border:1px solid rgba(214,173,89,.13)}
        .gmr-description{color:var(--g-muted);line-height:1.7;margin:16px 0;white-space:pre-wrap;font-size:13px}
        .gmr-vote-area{margin-top:19px;padding:18px;border-radius:14px;background:rgba(9,20,38,.65);border:1px solid var(--g-border)}
        .gmr-result{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;
          padding:19px;margin-top:18px;background:linear-gradient(110deg,rgba(214,173,89,.12),rgba(165,45,58,.08));
          border:1px solid rgba(214,173,89,.4);border-radius:14px}
        .gmr-rank-badge{display:inline-flex;align-items:center;gap:13px;padding:13px 18px;
          border:1px solid color-mix(in srgb,var(--rank-color) 45%,transparent);border-radius:13px;
          background:color-mix(in srgb,var(--rank-color) 10%,#091426);color:var(--rank-color)}
        .gmr-logo-wrap{display:inline-grid;place-items:center;flex-shrink:0}
        .gmr-logo-wrap img{width:100%;height:100%;object-fit:contain;
          filter:drop-shadow(0 0 7px color-mix(in srgb,var(--rank-color) 40%,transparent))}
        .gmr-logo-fallback{color:var(--rank-color);font-size:25px}
        .gmr-rank-text small{display:block;font-size:9px;letter-spacing:2px;font-weight:900;opacity:.8}
        .gmr-rank-text strong{display:block;margin-top:3px;font-size:19px;font-weight:950}
        .gmr-radiant{border-color:#FFE58A;background:linear-gradient(120deg,rgba(255,229,138,.18),rgba(214,173,89,.06));
          box-shadow:0 0 22px rgba(255,229,138,.15);animation:radiant-glow 2.5s ease-in-out infinite}
        .gmr-ranking-item{display:flex;align-items:center;justify-content:space-between;gap:10px;
          padding:14px 0;border-bottom:1px solid var(--g-border)}
        .gmr-ranking-item:last-child{border-bottom:0}
        .gmr-ranking-name{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:800}
        .gmr-ranking-name span{overflow-wrap:anywhere}
        .gmr-ranking-number{display:grid;place-items:center;width:25px;height:25px;border-radius:8px;
          background:rgba(214,173,89,.1);color:var(--g-gold);font-size:11px;font-weight:900}
        .gmr-points{color:var(--g-gold);font-size:12px;font-weight:950;white-space:nowrap}
        .gmr-empty{padding:30px 20px;text-align:center;color:var(--g-muted);
          border:1px dashed var(--g-border);border-radius:15px;background:rgba(9,20,38,.25)}
        .gmr-empty svg{color:var(--g-gold);margin-bottom:10px}
        .gmr-empty h3{color:var(--g-ivory);margin:5px 0}
        .gmr-empty p{font-size:12px;line-height:1.6}
        .gmr-how-item{display:flex;gap:12px;align-items:flex-start;margin:16px 0;color:var(--g-muted);font-size:12px;line-height:1.6}
        .gmr-how-number{flex-shrink:0;display:grid;place-items:center;width:27px;height:27px;border-radius:8px;
          color:var(--g-gold);background:rgba(214,173,89,.1);border:1px solid var(--g-border);font-weight:900;font-size:11px}
        .gmr-loading{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--g-gold)}
        .gmr-spin{animation:gmr-rotate 1.5s linear infinite}
        .gmr-picker{margin-top:5px}
        .gmr-rank-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}
        .gmr-rank-option{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
          gap:7px;min-height:91px;padding:10px 5px;border:1px solid rgba(214,173,89,.16);
          border-radius:12px;background:rgba(9,20,38,.65);color:var(--g-muted);
          font-size:10px;font-weight:800;cursor:pointer;transition:.2s}
        .gmr-rank-option:hover{transform:translateY(-3px);border-color:var(--rank-color);background:rgba(32,49,76,.8)}
        .gmr-rank-option.selected{border:1px solid var(--rank-color);color:var(--g-ivory);
          background:color-mix(in srgb,var(--rank-color) 13%,#091426);
          box-shadow:0 0 15px color-mix(in srgb,var(--rank-color) 16%,transparent)}
        .gmr-selected-check{position:absolute;right:6px;top:6px;color:var(--rank-color)}
        .gmr-picker-hint{margin:12px 0 0;color:var(--g-muted);font-size:11px}
        .gmr-picked{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 13px;
          border:1px solid var(--g-border);border-radius:11px;background:rgba(214,173,89,.06);
          color:var(--g-muted);font-size:12px}
        .gmr-picked strong{color:var(--g-gold)}
        @keyframes gmr-rotate{to{transform:rotate(360deg)}}
        @keyframes gmr-sparkle{0%,100%{opacity:.65;transform:scale(.95)}50%{opacity:1;transform:scale(1.12)}}
        @keyframes radiant-glow{0%,100%{box-shadow:0 0 12px rgba(255,229,138,.12)}50%{box-shadow:0 0 28px rgba(255,229,138,.32)}}
        @media(max-width:900px){.gmr-layout{grid-template-columns:1fr}.gmr-hero-decoration{right:5%;opacity:.6}}
        @media(max-width:600px){
          .gmr-page{padding:105px 5% 60px}.gmr-hero{padding:35px 23px}
          .gmr-hero h1{letter-spacing:-2px}.gmr-hero-decoration{right:-30px;opacity:.3}
          .gmr-hero-decoration svg{width:130px;height:130px}.gmr-panel{padding:20px}
          .gmr-stats{gap:8px}.gmr-stat{padding:13px 9px;flex-direction:column;align-items:flex-start;gap:9px}
          .gmr-stat-icon{width:35px;height:35px}.gmr-stat strong{font-size:21px}
          .gmr-stat span{font-size:10px}.gmr-challenge-head{align-items:flex-start;flex-direction:column}
          .gmr-challenge-body{padding:14px}.gmr-section-title{font-size:19px}
          .gmr-rank-badge{padding:10px 12px}.gmr-rank-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
        }
        @media(prefers-reduced-motion:reduce){.gmr-page *,.gmr-page *::before,.gmr-page *::after{
          animation-duration:.01ms!important;transition-duration:.01ms!important}}
      `}</style>

      <div className="gmr-container">
        <Link className="gmr-back" to="/community">
          <ArrowLeft size={17} />
          Retour à la communauté
        </Link>

        <section className="gmr-hero">
          <div className="gmr-hero-decoration"><Crosshair /></div>
          <div className="gmr-kicker"><Snowflake size={16} /> MIMI WORLD · VALORANT</div>
          <h1>GUESS MY <span>RANK</span></h1>
          <p>
            Tu penses pouvoir reconnaître le rang d'un joueur ?
            Observe sa capture, fais ton pronostic et découvre si tu avais raison !
            Montre tes connaissances et grimpe dans le classement de Mimi World.
          </p>
          <div className="gmr-hero-tag"><Star size={14} /> LE CHALLENGE DES JOUEURS</div>
        </section>

        <div className="gmr-stats">
          <div className="gmr-stat">
            <div className="gmr-stat-icon"><ImagePlus size={21} /></div>
            <div><strong>{posts.length}</strong><span>Défis publiés</span></div>
          </div>
          <div className="gmr-stat">
            <div className="gmr-stat-icon"><Target size={21} /></div>
            <div><strong>{myVotes.length}</strong><span>Votes effectués</span></div>
          </div>
          <div className="gmr-stat">
            <div className="gmr-stat-icon"><Trophy size={21} /></div>
            <div><strong>{leaderboard.length}</strong><span>Joueurs classés</span></div>
          </div>
        </div>

        <section className="gmr-panel">
          <h2><ImagePlus size={22} /> Proposer ma capture</h2>

          {!user ? (
            <>
              <p className="gmr-small">Connecte-toi pour proposer une capture et participer au jeu.</p>
              <Link className="gmr-button" to="/login">
                <ShieldCheck size={17} /> Se connecter
              </Link>
            </>
          ) : (
            <form className="gmr-form" onSubmit={submitChallenge}>
              <div>
                <label className="gmr-label" htmlFor="guess-rank-file">TA CAPTURE VALORANT</label>
                <div className="gmr-file">
                  <Upload size={25} color="#D6AD59" />
                  <p className="gmr-small">
                    Ajoute une capture de ton gameplay ou de ton profil compétitif.
                    <br />JPG, PNG ou WEBP · 5 Mo maximum
                  </p>
                  <input
                    id="guess-rank-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={event => setFile(event.target.files?.[0] || null)}
                  />
                  {file && (
                    <p className="gmr-small">
                      <CheckCircle size={14} color="#B8D9B6" /> Fichier sélectionné : {file.name}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="gmr-label" htmlFor="guess-rank-description">
                  TON PETIT MESSAGE (FACULTATIF)
                </label>
                <input
                  id="guess-rank-description"
                  className="gmr-input"
                  value={description}
                  maxLength={180}
                  onChange={event => setDescription(event.target.value)}
                  placeholder="Ex : Vous pensez que je suis quel rank ?"
                />
              </div>

              <RankPicker
                label="TON VRAI RANG (CACHÉ AUX AUTRES)"
                value={actualRank}
                onChange={setActualRank}
                rankIcons={rankIcons}
              />

              <button className="gmr-button" type="submit" disabled={sending || !file || !actualRank}>
                <Send size={17} />
                {sending ? 'Publication...' : 'Publier mon défi'}
              </button>

              <p className="gmr-small">
                Ton rang reste secret jusqu'à sa révélation.
                Les autres membres ne peuvent voter qu'une seule fois.
              </p>
            </form>
          )}
        </section>

        {error && <div className="gmr-error">{error}</div>}
        {success && <div className="gmr-success">{success}</div>}

        <div className="gmr-layout">
          <section>
            <h2 className="gmr-section-title"><Target size={23} /> Les défis des membres</h2>

            {loading ? (
              <div className="gmr-empty">
                <div className="gmr-loading">
                  <RefreshCw size={22} className="gmr-spin" /> Chargement des défis...
                </div>
              </div>
            ) : posts.length === 0 ? (
              <div className="gmr-empty">
                <Gamepad2 size={32} />
                <h3>Aucun défi pour le moment</h3>
                <p>Sois le premier à proposer ta capture !</p>
              </div>
            ) : (
              posts.map(post => {
                const isOwner = user?.id === post.user_id
                const alreadyVoted = myVotes.includes(post.id)

                return (
                  <article className="gmr-challenge" key={post.id}>
                    <div className="gmr-challenge-head">
                      <span className="gmr-player">{post.display_name}</span>
                      <span className="gmr-date">
                        {new Date(post.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>

                    <div className="gmr-challenge-body">
                      <img className="gmr-image" src={post.image_url} alt="Capture Valorant à analyser" />

                      {post.description && <p className="gmr-description">{post.description}</p>}

                      {post.status === 'revealed' ? (
                        <div className="gmr-result">
                          <div>
                            <span className="gmr-small">✦ VRAI RANG RÉVÉLÉ</span>
                            <div style={{ marginTop: 12 }}>
                              <RankBadge rank={post.revealed_rank} rankIcons={rankIcons} />
                            </div>
                          </div>
                          <CheckCircle color="#D6AD59" size={29} />
                        </div>
                      ) : isOwner ? (
                        <div className="gmr-vote-area">
                          <p className="gmr-small">
                            Ton rang est caché. Tu peux révéler la réponse lorsque tu le souhaites.
                          </p>
                          <button className="gmr-button" onClick={() => reveal(post.id)}>
                            <Eye size={17} /> Révéler mon rang
                          </button>
                        </div>
                      ) : alreadyVoted ? (
                        <div className="gmr-notice">
                          <CheckCircle size={16} /> Ton vote est enregistré. Attends la révélation !
                        </div>
                      ) : !user ? (
                        <div className="gmr-vote-area">
                          <p className="gmr-small">Connecte-toi pour deviner le rang de ce joueur.</p>
                          <Link className="gmr-button" to="/login">
                            <ShieldCheck size={17} /> Se connecter
                          </Link>
                        </div>
                      ) : (
                        <div className="gmr-vote-area">
                          <RankPicker
                            label="QUEL EST SON RANG SELON TOI ?"
                            value={selectedRanks[post.id] || ''}
                            onChange={rank => setSelectedRanks(previous => ({
                              ...previous,
                              [post.id]: rank
                            }))}
                            rankIcons={rankIcons}
                          />
                          <button
                            className="gmr-button"
                            style={{ marginTop: 13 }}
                            onClick={() => vote(post)}
                            disabled={!selectedRanks[post.id]}
                          >
                            <Target size={17} /> Valider mon pronostic
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                )
              })
            )}
          </section>

          <aside>
            <section className="gmr-panel" style={{ marginTop: 0 }}>
              <h2><Trophy size={22} /> Classement</h2>
              <p className="gmr-small">10 points par bonne réponse après révélation.</p>

              {leaderboard.length === 0 ? (
                <div className="gmr-empty">Le classement apparaîtra après les premières révélations.</div>
              ) : (
                leaderboard.map((player, index) => (
                  <div className="gmr-ranking-item" key={player.user_id}>
                    <div className="gmr-ranking-name">
                      {index === 0 ? (
                        <Crown size={19} color="#D6AD59" />
                      ) : index === 1 ? (
                        <Medal size={19} color="#C0B9AE" />
                      ) : (
                        <span className="gmr-ranking-number">{index + 1}</span>
                      )}
                      <span>{player.username}</span>
                    </div>
                    <span className="gmr-points">{player.points} pts</span>
                  </div>
                ))
              )}
            </section>

            <section className="gmr-panel">
              <h2><Sparkles size={21} /> Comment jouer ?</h2>
              <div className="gmr-how-item"><span className="gmr-how-number">01</span><span><strong>Publie</strong> une capture de ton gameplay.</span></div>
              <div className="gmr-how-item"><span className="gmr-how-number">02</span><span><strong>Devine</strong> le rang des autres membres.</span></div>
              <div className="gmr-how-item"><span className="gmr-how-number">03</span><span><strong>Découvre</strong> le vrai rang après révélation.</span></div>
              <div className="gmr-how-item"><span className="gmr-how-number">04</span><span><strong>Gagne</strong> 10 points par bonne réponse !</span></div>
            </section>

            <div className="gmr-panel">
              <div className="gmr-kicker"><Snowflake size={15} /> MIMI WORLD</div>
              <p className="gmr-small" style={{ marginTop: 12 }}>
                Un jeu communautaire pour tester tes connaissances Valorant
                et partager tes meilleurs moments avec les membres.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
