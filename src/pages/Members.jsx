
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Users, Search, Crown, ShieldCheck, UserRound,
  RefreshCw, ArrowUpRight, Snowflake, Sparkles, Star
} from 'lucide-react'

export default function Members() {
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadMembers() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, role')
      .order('username', { ascending: true })

    if (error) {
      setError('Impossible de charger les membres pour le moment.')
      setMembers([])
    } else {
      const sorted = [...(data || [])].sort((a, b) => {
        const priority = { admin: 0, moderator: 1 }
        return (priority[a.role] ?? 2) - (priority[b.role] ?? 2)
      })
      setMembers(sorted)
    }

    setLoading(false)
  }

  useEffect(() => {
    loadMembers()
  }, [])

  const filteredMembers = useMemo(() => {
    return members.filter(member =>
      (member.username || '')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  }, [members, search])

  function getRole(role) {
    if (role === 'admin') return 'Administration'
    if (role === 'moderator') return 'Modération'
    return 'Membre'
  }

  function getRoleIcon(role) {
    if (role === 'admin') return Crown
    if (role === 'moderator') return ShieldCheck
    return UserRound
  }

  function isFounder(member) {
    return (member.username || '').toLowerCase() === 'mimi'
  }

  function getInitial(member) {
    return (member.username || 'M').trim().charAt(0).toUpperCase()
  }

  return (
    <main className="members-page">
      <style>{`
        .members-page {
          --m-night:#101B32;
          --m-deep:#091426;
          --m-red:#A52D3A;
          --m-red-dark:#76212D;
          --m-gold:#D6AD59;
          --m-ivory:#F4EFE4;
          --m-muted:#C0B9AE;
          --m-panel:rgba(23,38,65,.88);
          --m-border:rgba(214,173,89,.22);
          min-height:100vh;
          padding:45px 7% 100px;
          color:var(--m-ivory);
          background:
            radial-gradient(ellipse at 50% 0%,rgba(165,45,58,.17),transparent 42%),
            linear-gradient(145deg,var(--m-night),var(--m-deep) 75%);
        }
        .members-page *{box-sizing:border-box}
        .members-hero{
          position:relative;min-height:330px;display:flex;
          align-items:center;overflow:hidden;padding:50px;
          border:1px solid var(--m-border);border-radius:26px;
          background:linear-gradient(120deg,rgba(165,45,58,.3),#101B32 75%);
        }
        .members-hero-content{position:relative;z-index:1;max-width:650px}
        .members-eyebrow,.members-small-title{
          display:inline-flex;align-items:center;gap:9px;
          color:var(--m-gold);font-size:11px;font-weight:800;letter-spacing:3px
        }
        .members-hero h1{
          margin:22px 0 15px;font-size:clamp(45px,7vw,75px);
          line-height:.98;font-weight:900;letter-spacing:-3px
        }
        .members-hero h1 span{display:block;color:var(--m-gold)}
        .members-hero p,.members-heading p{color:var(--m-muted);line-height:1.7}
        .members-count{
          display:inline-flex;align-items:center;gap:10px;margin-top:20px;
          padding:12px 17px;border:1px solid var(--m-border);
          border-radius:12px;color:var(--m-gold);background:rgba(255,255,255,.04)
        }
        .members-count strong{color:var(--m-ivory);font-size:20px}
        .members-count span{color:var(--m-muted);font-size:13px}
        .members-hero-decoration{position:absolute;right:10%;color:rgba(214,173,89,.12)}
        .members-directory{margin-top:65px}
        .members-heading{
          display:flex;align-items:center;justify-content:space-between;
          gap:20px;margin-bottom:25px
        }
        .members-heading h2{margin:10px 0;font-size:clamp(26px,4vw,36px)}
        .members-refresh,.members-state button{
          display:inline-flex;align-items:center;gap:9px;padding:12px 16px;
          border:1px solid var(--m-border);border-radius:11px;
          color:var(--m-ivory);background:rgba(23,38,65,.9);cursor:pointer
        }
        .members-refresh:hover,.members-state button:hover{
          border-color:var(--m-gold);color:var(--m-gold)
        }
        .members-refresh:disabled{opacity:.5;cursor:not-allowed}
        .members-search{
          display:flex;align-items:center;gap:12px;padding:0 17px;
          margin-bottom:25px;border:1px solid var(--m-border);
          border-radius:13px;color:var(--m-gold);background:rgba(9,20,38,.8)
        }
        .members-search:focus-within{border-color:var(--m-gold)}
        .members-search input{
          width:100%;padding:16px 0;border:none;outline:none;
          color:var(--m-ivory);background:transparent;font-size:14px
        }
        .members-search input::placeholder{color:#898d98}
        .members-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
        .member-card{
          padding:23px;border:1px solid var(--m-border);
          border-radius:18px;background:var(--m-panel);
          transition:.25s;position:relative;overflow:hidden
        }
        .member-card:hover{
          transform:translateY(-4px);border-color:rgba(214,173,89,.5);
          box-shadow:0 12px 35px rgba(0,0,0,.2)
        }
        .member-card.founder{border-color:rgba(214,173,89,.55)}
        .member-card-top{
          display:flex;align-items:center;justify-content:space-between;gap:10px
        }
        .member-avatar{
          width:55px;height:55px;display:grid;place-items:center;
          border-radius:17px;color:var(--m-gold);
          background:linear-gradient(145deg,rgba(165,45,58,.35),rgba(214,173,89,.12));
          border:1px solid rgba(214,173,89,.3);
          font-size:23px;font-weight:900
        }
        .member-role,.founder-badge{
          display:inline-flex;align-items:center;gap:6px;padding:7px 10px;
          border-radius:20px;font-size:11px;font-weight:700;
          color:var(--m-ivory);background:rgba(214,173,89,.1);
          border:1px solid rgba(214,173,89,.15)
        }
        .member-role.admin,.founder-badge{color:var(--m-gold);border-color:rgba(214,173,89,.35)}
        .member-role.moderator{color:#e7c7c7;background:rgba(165,45,58,.15)}
        .member-card h3{margin:21px 0 6px;font-size:20px;overflow-wrap:anywhere}
        .member-description{color:var(--m-muted);font-size:13px}
        .member-profile-link{
          display:flex;align-items:center;justify-content:space-between;
          margin-top:20px;padding-top:15px;
          border-top:1px solid rgba(214,173,89,.13);
          color:var(--m-gold);text-decoration:none;font-size:13px;font-weight:700
        }
        .member-profile-link:hover{color:var(--m-ivory)}
        .members-state{
          display:flex;flex-direction:column;align-items:center;
          justify-content:center;gap:12px;min-height:220px;
          border:1px solid var(--m-border);border-radius:18px;
          color:var(--m-gold);background:rgba(23,38,65,.65);
          text-align:center;padding:25px
        }
        .members-state h3{color:var(--m-ivory)}
        .members-state p{color:var(--m-muted)}
        .members-spin{animation:members-rotate 1s linear infinite}
        @keyframes members-rotate{to{transform:rotate(360deg)}}
        .members-bottom{
          display:flex;flex-direction:column;align-items:center;text-align:center;
          margin-top:80px;padding:45px 20px;border:1px solid var(--m-border);
          border-radius:22px;background:linear-gradient(120deg,rgba(165,45,58,.2),rgba(23,38,65,.8))
        }
        .members-bottom>svg{color:var(--m-gold)}
        .members-bottom h2{margin:18px 0 5px;font-size:28px}
        .members-bottom p{color:var(--m-muted)}
        .members-bottom a{
          margin-top:15px;padding:13px 18px;border-radius:11px;
          color:var(--m-ivory);background:linear-gradient(120deg,var(--m-red),var(--m-red-dark));
          border:1px solid rgba(214,173,89,.3);text-decoration:none;font-weight:800
        }
        .members-bottom a:hover{background:var(--m-gold);color:var(--m-deep)}
        @media(max-width:900px){.members-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:600px){
          .members-page{padding:25px 5% 70px}
          .members-hero{padding:30px 22px}
          .members-hero-decoration{right:-25px;bottom:10px}
          .members-hero-decoration svg{width:90px;height:90px}
          .members-grid{grid-template-columns:1fr}
          .members-heading{align-items:flex-start;flex-direction:column}
        }
      `}</style>

      <section className="members-hero">
        <div className="members-hero-content">
          <span className="members-eyebrow">
            <Snowflake size={16}/> MIMI WORLD · CHRISTMAS COMMUNITY
          </span>
          <h1>OUR<span> MEMBERS</span></h1>
          <p>Découvre les joueurs et les personnes qui font vivre Mimi World chaque jour.</p>
          <div className="members-count">
            <Users size={19}/>
            <strong>{members.length}</strong>
            <span>membres inscrits</span>
          </div>
        </div>
        <div className="members-hero-decoration"><Users size={125} strokeWidth={0.8}/></div>
      </section>

      <section className="members-directory">
        <div className="members-heading">
          <div>
            <span className="members-small-title"><Sparkles size={13}/> DIRECTORY</span>
            <h2>La communauté</h2>
            <p>Retrouve les membres de Mimi World.</p>
          </div>
          <button className="members-refresh" onClick={loadMembers} disabled={loading}>
            <RefreshCw size={16}/> Actualiser
          </button>
        </div>

        <div className="members-search">
          <Search size={19}/>
          <input
            placeholder="Rechercher un pseudo..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="members-state">
            <RefreshCw className="members-spin" size={25}/>
            <p>Chargement des membres...</p>
          </div>
        ) : error ? (
          <div className="members-state">
            <p>{error}</p>
            <button onClick={loadMembers}>Réessayer</button>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="members-state">
            <Users size={35}/>
            <h3>Aucun membre trouvé</h3>
            <p>Essaie avec un autre pseudo.</p>
          </div>
        ) : (
          <div className="members-grid">
            {filteredMembers.map(member => {
              const RoleIcon = getRoleIcon(member.role)
              const founder = isFounder(member)

              return (
                <article className={`member-card ${founder ? 'founder' : ''}`} key={member.id}>
                  <div className="member-card-top">
                    <div className="member-avatar">{getInitial(member)}</div>
                    <span className={`member-role ${member.role || 'member'}`}>
                      <RoleIcon size={13}/> {getRole(member.role)}
                    </span>
                  </div>

                  <h3>{member.username || 'Membre Mimi World'}</h3>

                  {founder && (
                    <span className="founder-badge">
                      <Star size={13} fill="currentColor"/> Fondatrice
                    </span>
                  )}

                  <p className="member-description">
                    Membre de la communauté Mimi World
                  </p>

                  <Link
                    to={`/profile?id=${encodeURIComponent(member.id)}`}
                    className="member-profile-link"
                  >
                    Voir le profil <ArrowUpRight size={16}/>
                  </Link>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="members-bottom">
        <Snowflake size={30}/>
        <h2>La communauté, c'est vous.</h2>
        <p>Chaque membre participe à faire grandir Mimi World.</p>
        <Link to="/community">Découvrir la communauté</Link>
      </section>
    </main>
  )
}
