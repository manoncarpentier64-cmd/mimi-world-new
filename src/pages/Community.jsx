
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Gamepad2, Clapperboard, Trophy, MessageCircle,
  ArrowUpRight, HeartHandshake, ShieldCheck,
  Crown, Medal, CalendarDays, ChevronRight,
  Sparkles, Users
} from 'lucide-react'

const discordUrl = 'https://discord.gg/xgNwcyFWp'

const activities = [
  {
    number: '01',
    title: 'Parties personnalisées',
    description: 'Retrouve les membres de Mimi World pour des parties Valorant sur console ou PC. Forme ton équipe et découvre de nouveaux joueurs.',
    details: ['Parties Valorant', 'Console et PC', 'Équipes entre membres', 'Tous les niveaux'],
    icon: Gamepad2,
    path: '/community/parties',
    button: 'Découvrir les parties'
  },
  {
    number: '02',
    title: 'Soirées communautaires',
    description: 'Participe aux soirées organisées avec la communauté : films, animations, discussions vocales et activités à partager.',
    details: ['Soirées cinéma', 'Animations Discord', 'Jeux en vocal', 'Rendez-vous entre membres'],
    icon: Clapperboard,
    path: '/community/soirees',
    button: 'Voir les soirées'
  },
  {
    number: '03',
    title: 'Défis & événements',
    description: 'Relève les défis de Mimi World, participe aux mini-jeux et tente de grimper dans les classements.',
    details: ['Challenges gaming', 'Mini-jeux et quiz', 'Classements arcade', 'Événements spéciaux'],
    icon: Trophy,
    path: '/community/defis',
    button: 'Voir les défis'
  },
  {
    number: '04',
    title: 'Discussions',
    description: 'Fais connaissance avec les autres membres, partage tes clips, tes découvertes gaming et tes meilleurs moments.',
    details: ['Partage de clips', 'Discussions gaming', 'Conseils et astuces', 'Rencontres entre joueurs'],
    icon: MessageCircle,
    path: '/community/discussions',
    button: 'Rejoindre les discussions'
  }
]

function formatDate(date) {
  return new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function Community() {
  const [events, setEvents] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCommunity()
  }, [])

  async function loadCommunity() {
    setLoading(true)

    try {
      const { data: eventData } = await supabase
        .from('community_events')
        .select('*')
        .eq('is_published', true)
        .order('event_date', { ascending: true })

      setEvents(eventData || [])

      const { data: scoreData } = await supabase
        .from('arcade_scores')
        .select('user_id, score')
        .limit(1000)

      if (scoreData?.length) {
        const totals = {}

        scoreData.forEach(entry => {
          if (!entry.user_id) return
          totals[entry.user_id] =
            (totals[entry.user_id] || 0) + Number(entry.score || 0)
        })

        const topUsers = Object.entries(totals)
          .map(([id, points]) => ({ id, points }))
          .sort((a, b) => b.points - a.points)
          .slice(0, 3)

        if (topUsers.length) {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, username')
            .in('id', topUsers.map(member => member.id))

          setMembers(topUsers.map(member => ({
            ...member,
            username:
              profiles?.find(profile => profile.id === member.id)?.username ||
              'Joueur'
          })))
        } else {
          setMembers([])
        }
      } else {
        setMembers([])
      }
    } catch (error) {
      console.error('Erreur communauté :', error)
    } finally {
      setLoading(false)
    }
  }

  const upcomingEvents = events.filter(
    event => new Date(event.event_date).getTime() >= Date.now()
  )

  return (
    <main className="mw-community">
      <style>{`
        .mw-community {
          --purple: #A855F7;
          --pink: #E879F9;
          --deep: #08060D;
          --panel: #171020;
          --panel-light: #21152E;
          --text: #F7F0FF;
          --muted: #B9A9C9;
          --border: rgba(168,85,247,.22);

          min-height: 100vh;
          padding: 115px 5% 90px;
          color: var(--text);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.18), transparent 45%),
            radial-gradient(ellipse at 90% 35%, rgba(232,121,249,.07), transparent 35%),
            var(--deep);
          overflow: hidden;
        }

        .mw-community * { box-sizing: border-box; }

        .comm-container {
          max-width: 1350px;
          margin: auto;
        }

        .comm-hero {
          position: relative;
          overflow: hidden;
          padding: 65px 55px;
          border: 1px solid var(--border);
          border-radius: 28px;
          background:
            radial-gradient(circle at 90% 10%, rgba(168,85,247,.18), transparent 35%),
            linear-gradient(125deg, #21152E, #100B18 70%);
          box-shadow: 0 25px 70px rgba(0,0,0,.25);
        }

        .comm-hero::before {
          content: '✦';
          position: absolute;
          right: 7%;
          top: 0;
          font-size: 190px;
          color: rgba(232,121,249,.06);
          pointer-events: none;
        }

        .comm-hero::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--purple), var(--pink), transparent);
        }

        .comm-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--pink);
          font-size: 11px;
          letter-spacing: 3px;
          font-weight: 900;
        }

        .comm-hero h1 {
          position: relative;
          z-index: 1;
          max-width: 750px;
          margin: 20px 0;
          font-size: clamp(36px, 6vw, 65px);
          line-height: 1.08;
          color: var(--text);
        }

        .comm-hero h1 span {
          color: var(--purple);
        }

        .comm-hero p {
          max-width: 650px;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.8;
        }

        .comm-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 24px;
          padding: 14px 21px;
          color: white;
          background: linear-gradient(120deg, #9333EA, #C026D3);
          border: 1px solid rgba(232,121,249,.3);
          border-radius: 11px;
          font-weight: 850;
          text-decoration: none;
          transition: .25s;
        }

        .comm-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(168,85,247,.25);
        }

        .comm-section { margin-top: 75px; }

        .comm-heading { margin-bottom: 27px; }

        .comm-heading small {
          color: var(--pink);
          font-size: 10px;
          letter-spacing: 3px;
          font-weight: 900;
          text-transform: uppercase;
        }

        .comm-heading h2 {
          margin: 10px 0;
          color: var(--text);
          font-size: clamp(27px, 4vw, 39px);
        }

        .comm-heading p {
          max-width: 650px;
          color: var(--muted);
          line-height: 1.7;
          font-size: 14px;
        }

        .comm-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 20px;
        }

        .comm-card {
          display: block;
          position: relative;
          overflow: hidden;
          padding: 27px;
          color: var(--text);
          border-radius: 19px;
          background: linear-gradient(145deg, #1D1428, #120D1A);
          border: 1px solid var(--border);
          text-decoration: none;
          transition: .25s;
        }

        .comm-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--purple), var(--pink));
          transition: .3s;
        }

        .comm-card:hover {
          transform: translateY(-5px);
          border-color: rgba(168,85,247,.55);
          background: linear-gradient(145deg, #261832, #171020);
          box-shadow: 0 15px 40px rgba(0,0,0,.25);
        }

        .comm-card:hover::before { width: 100%; }

        .comm-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .comm-icon {
          width: 50px;
          height: 50px;
          display: grid;
          place-items: center;
          color: var(--pink);
          background: rgba(168,85,247,.12);
          border: 1px solid var(--border);
          border-radius: 14px;
        }

        .comm-number {
          color: rgba(232,121,249,.55);
          font-size: 13px;
          letter-spacing: 2px;
        }

        .comm-card h3 {
          margin: 0 0 12px;
          color: var(--text);
          font-size: 21px;
        }

        .comm-card > p {
          min-height: 75px;
          margin-bottom: 20px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
        }

        .comm-details {
          display: grid;
          gap: 10px;
          padding-top: 18px;
          border-top: 1px solid rgba(168,85,247,.14);
        }

        .comm-detail {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #D8C9E6;
          font-size: 12px;
        }

        .comm-detail svg {
          color: var(--pink);
          flex-shrink: 0;
        }

        .comm-card-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 23px;
          padding-top: 17px;
          border-top: 1px solid rgba(168,85,247,.14);
          color: var(--pink);
          font-size: 12px;
          font-weight: 850;
        }

        .comm-events { display: grid; gap: 13px; }

        .comm-event {
          display: flex;
          align-items: center;
          gap: 19px;
          padding: 21px;
          border-radius: 16px;
          background: var(--panel);
          border: 1px solid var(--border);
          transition: .2s;
        }

        .comm-event:hover {
          border-color: rgba(168,85,247,.5);
          transform: translateX(4px);
        }

        .comm-event-icon {
          width: 52px;
          height: 52px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--pink);
          background: rgba(168,85,247,.12);
          border: 1px solid var(--border);
          border-radius: 14px;
        }

        .comm-event-content { flex: 1; min-width: 0; }

        .comm-event-content small {
          color: var(--pink);
          font-size: 10px;
        }

        .comm-event-content h3 {
          margin: 6px 0;
          color: var(--text);
          font-size: 16px;
        }

        .comm-event-content p {
          margin: 0;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.6;
        }

        .comm-event-date {
          color: var(--pink);
          font-size: 11px;
          text-align: right;
          max-width: 150px;
        }

        .comm-empty {
          padding: 30px;
          text-align: center;
          color: var(--muted);
          background: var(--panel);
          border: 1px dashed var(--border);
          border-radius: 17px;
        }

        .comm-empty > svg { color: var(--pink); }

        .comm-empty h3 {
          color: var(--text);
          margin: 12px 0 8px;
        }

        .comm-empty p {
          font-size: 13px;
          line-height: 1.6;
        }

        .comm-members {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 17px;
        }

        .comm-member {
          text-align: center;
          padding: 26px 18px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 18px;
          transition: .25s;
        }

        .comm-member:hover {
          transform: translateY(-5px);
          border-color: rgba(168,85,247,.5);
        }

        .comm-member-icon {
          width: 55px;
          height: 55px;
          margin: auto auto 15px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: var(--pink);
          background: rgba(168,85,247,.13);
          border: 1px solid var(--border);
        }

        .comm-member h3 {
          margin: 0 0 7px;
          color: var(--text);
        }

        .comm-member p {
          color: var(--muted);
          font-size: 12px;
          margin: 0;
        }

        .comm-member strong {
          display: block;
          color: var(--pink);
          font-size: 22px;
          margin-top: 12px;
        }

        .comm-discord {
          margin-top: 75px;
          padding: 45px;
          text-align: center;
          border-radius: 23px;
          border: 1px solid var(--border);
          background:
            radial-gradient(circle at 50% 0%, rgba(168,85,247,.2), transparent 60%),
            linear-gradient(120deg, #21152E, #100B18);
        }

        .comm-discord > svg { color: var(--pink); }

        .comm-discord h2 {
          margin: 15px 0 10px;
          color: var(--text);
          font-size: 29px;
        }

        .comm-discord p {
          max-width: 580px;
          margin: auto;
          color: var(--muted);
          line-height: 1.7;
          font-size: 13px;
        }

        @media(max-width:750px) {
          .mw-community { padding: 100px 5% 60px; }
          .comm-hero { padding: 40px 24px; }
          .comm-grid, .comm-members { grid-template-columns: 1fr; }
          .comm-card > p { min-height: 0; }
          .comm-event { align-items: flex-start; flex-wrap: wrap; }
          .comm-event-date {
            width: 100%;
            max-width: none;
            padding-left: 71px;
            text-align: left;
          }
          .comm-discord { padding: 35px 20px; }
        }
      `}</style>

      <div className="comm-container">
        <section className="comm-hero">
          <div className="comm-eyebrow">
            <Sparkles size={15} /> MIMI WORLD · COMMUNITY
          </div>

          <h1>
            Bienvenue dans <span>notre communauté.</span>
          </h1>

          <p>
            Mimi World, c'est bien plus qu'un espace gaming. C'est un endroit
            pour rencontrer des joueurs, partager des passions, participer à
            des événements et créer de bons souvenirs ensemble.
          </p>

          <a className="comm-button" href={discordUrl} target="_blank" rel="noreferrer">
            Rejoindre le Discord <ArrowUpRight size={18} />
          </a>
        </section>

        <section className="comm-section">
          <div className="comm-heading">
            <small>✦ Ensemble, on partage ✦</small>
            <h2>La vie de la communauté</h2>
            <p>
              Il y a toujours quelque chose à faire dans Mimi World.
              Clique sur une activité pour découvrir son espace dédié.
            </p>
          </div>

          <div className="comm-grid">
            {activities.map(activity => {
              const Icon = activity.icon

              return (
                <Link className="comm-card" to={activity.path} key={activity.number}>
                  <div className="comm-card-top">
                    <div className="comm-icon"><Icon size={25} /></div>
                    <span className="comm-number">{activity.number}</span>
                  </div>

                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>

                  <div className="comm-details">
                    {activity.details.map(detail => (
                      <div className="comm-detail" key={detail}>
                        <ShieldCheck size={15} /> {detail}
                      </div>
                    ))}
                  </div>

                  <div className="comm-card-bottom">
                    {activity.button}
                    <ChevronRight size={19} />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        <section className="comm-section">
          <div className="comm-heading">
            <small>✦ Les prochains rendez-vous ✦</small>
            <h2>Événements à venir</h2>
            <p>
              Retrouve ici les activités et rendez-vous prévus dans Mimi World.
            </p>
          </div>

          {loading ? (
            <div className="comm-empty">Chargement des événements...</div>
          ) : upcomingEvents.length === 0 ? (
            <div className="comm-empty">
              <CalendarDays size={30} />
              <h3>Aucun événement prévu pour le moment</h3>
              <p>
                Rejoins le Discord pour ne rien manquer des prochains rendez-vous !
              </p>
            </div>
          ) : (
            <div className="comm-events">
              {upcomingEvents.map(event => (
                <article className="comm-event" key={event.id}>
                  <div className="comm-event-icon">
                    <CalendarDays size={25} />
                  </div>

                  <div className="comm-event-content">
                    <small>{event.category || 'Communauté'}</small>
                    <h3>{event.title}</h3>
                    <p>
                      {event.description || 'Un rendez-vous à partager avec la communauté Mimi World.'}
                    </p>
                  </div>

                  <div className="comm-event-date">
                    {formatDate(event.event_date)}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="comm-section">
          <div className="comm-heading">
            <small>✦ Nos joueurs ✦</small>
            <h2>Les membres à l'honneur</h2>
            <p>
              Les joueurs qui ont accumulé le plus de points dans les jeux arcade de Mimi World.
            </p>
          </div>

          {members.length === 0 ? (
            <div className="comm-empty">
              <Trophy size={30} />
              <h3>Le classement se construit !</h3>
              <p>Joue aux mini-jeux de l'arcade pour apparaître ici.</p>
              <Link className="comm-button" to="/arcade">
                Découvrir l'arcade <ArrowUpRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="comm-members">
              {members.map((member, index) => (
                <article className="comm-member" key={member.id}>
                  <div className="comm-member-icon">
                    {index === 0 ? <Crown size={25} /> : <Medal size={25} />}
                  </div>

                  <h3>{member.username}</h3>
                  <p>
                    {index === 0 ? 'Premier du classement' : `Position n°${index + 1}`}
                  </p>
                  <strong>{member.points} pts</strong>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="comm-discord">
          <HeartHandshake size={38} />
          <h2>Ta place est ici.</h2>
          <p>
            Que tu sois là pour Valorant, les jeux, les soirées ou simplement
            pour discuter, tu es le bienvenu dans Mimi World.
          </p>
          <a className="comm-button" href={discordUrl} target="_blank" rel="noreferrer">
            Rejoindre Mimi World <ArrowUpRight size={18} />
          </a>
        </section>
      </div>
    </main>
  )
}
