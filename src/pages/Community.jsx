
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import {
  Gamepad2, Clapperboard, Trophy, MessageCircle,
  Snowflake, ArrowUpRight, HeartHandshake, ShieldCheck,
  Crown, Medal, CalendarDays, ChevronRight
} from 'lucide-react'

const discordUrl = 'https://discord.gg/xgNwcyFWp'

const activities = [
  {
    number: '01',
    title: 'Parties personnalisées',
    description: 'Retrouve les membres de Mimi World pour des parties Valorant sur console ou PC. Forme ton équipe, découvre de nouveaux joueurs et partage des moments fun.',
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

      scoreData.forEach((entry) => {
        if (!entry.user_id) return
        totals[entry.user_id] = (totals[entry.user_id] || 0) + Number(entry.score || 0)
      })

      const topUsers = Object.entries(totals)
        .map(([id, points]) => ({ id, points }))
        .sort((a, b) => b.points - a.points)
        .slice(0, 3)

      if (topUsers.length) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username')
          .in('id', topUsers.map((member) => member.id))

        setMembers(topUsers.map((member) => ({
          ...member,
          username: profiles?.find((profile) => profile.id === member.id)?.username || 'Joueur'
        })))
      } else {
        setMembers([])
      }
    } else {
      setMembers([])
    }

    setLoading(false)
  }

  const upcomingEvents = events.filter(
    event => new Date(event.event_date).getTime() >= Date.now()
  )

  return (
    <main className="mw-community">
      <style>{`
        .mw-community {
          --comm-night: #101B32;
          --comm-deep: #091426;
          --comm-red: #A52D3A;
          --comm-red-dark: #76212D;
          --comm-gold: #D6AD59;
          --comm-ivory: #F4EFE4;
          --comm-muted: #C0B9AE;
          --comm-panel: rgba(23, 38, 65, .88);
          --comm-border: rgba(214, 173, 89, .22);

          min-height: 100vh;
          padding: 125px 7% 90px;
          color: var(--comm-ivory);
          background:
            radial-gradient(ellipse at 50% 0%, rgba(165,45,58,.19), transparent 42%),
            radial-gradient(ellipse at 90% 30%, rgba(214,173,89,.07), transparent 35%),
            linear-gradient(145deg, var(--comm-night), var(--comm-deep) 75%);
          position: relative;
          overflow: hidden;
        }

        .mw-community * { box-sizing: border-box; }

        .comm-container {
          max-width: 1250px;
          margin: auto;
          position: relative;
          z-index: 1;
        }

        .comm-hero {
          position: relative;
          overflow: hidden;
          padding: 65px 55px;
          border: 1px solid var(--comm-border);
          border-radius: 30px;
          background:
            radial-gradient(circle at 90% 10%, rgba(214,173,89,.13), transparent 35%),
            linear-gradient(125deg, rgba(165,45,58,.28), rgba(16,27,50,.96) 65%);
          box-shadow: 0 25px 70px rgba(0,0,0,.2);
        }

        .comm-hero::before {
          content: '❄';
          position: absolute;
          right: 7%;
          top: 5%;
          font-size: 180px;
          color: rgba(244,239,228,.045);
          pointer-events: none;
        }

        .comm-hero::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, transparent, var(--comm-gold), var(--comm-red), transparent);
        }

        .comm-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: var(--comm-gold);
          font-size: 12px;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .comm-eyebrow svg {
          color: var(--comm-gold);
        }

        .comm-hero h1 {
          font-size: clamp(36px, 6vw, 65px);
          line-height: 1.08;
          margin: 20px 0;
          max-width: 700px;
          color: var(--comm-ivory);
        }

        .comm-hero h1 span {
          color: var(--comm-gold);
        }

        .comm-hero p {
          max-width: 650px;
          color: var(--comm-muted);
          font-size: 16px;
          line-height: 1.8;
        }

        .comm-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 24px;
          padding: 14px 21px;
          color: var(--comm-ivory);
          background: linear-gradient(120deg, var(--comm-red), var(--comm-red-dark));
          border: 1px solid rgba(214,173,89,.35);
          border-radius: 12px;
          font-weight: 800;
          text-decoration: none;
          transition: .25s;
          box-shadow: 0 8px 25px rgba(118,33,45,.2);
        }

        .comm-button:hover {
          transform: translateY(-3px);
          background: linear-gradient(120deg, var(--comm-gold), #b58b3e);
          color: var(--comm-deep);
          box-shadow: 0 12px 30px rgba(214,173,89,.2);
        }

        .comm-section {
          margin-top: 85px;
        }

        .comm-heading {
          margin-bottom: 30px;
        }

        .comm-heading small {
          color: var(--comm-gold);
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          font-weight: 800;
        }

        .comm-heading h2 {
          font-size: clamp(27px, 4vw, 40px);
          margin: 10px 0;
          color: var(--comm-ivory);
        }

        .comm-heading p {
          color: var(--comm-muted);
          line-height: 1.7;
          max-width: 650px;
        }

        .comm-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 20px;
        }

        .comm-card {
          display: block;
          padding: 28px;
          color: var(--comm-ivory);
          border-radius: 21px;
          background: var(--comm-panel);
          border: 1px solid var(--comm-border);
          transition: .25s;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }

        .comm-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--comm-red), var(--comm-gold));
          transition: .3s;
        }

        .comm-card:hover {
          transform: translateY(-5px);
          border-color: rgba(214,173,89,.55);
          background: rgba(26,41,66,.98);
          box-shadow: 0 15px 40px rgba(0,0,0,.2);
        }

        .comm-card:hover::before {
          width: 100%;
        }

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
          color: var(--comm-gold);
          background: rgba(214,173,89,.1);
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 15px;
        }

        .comm-number {
          color: rgba(214,173,89,.55);
          font-size: 13px;
          letter-spacing: 2px;
        }

        .comm-card h3 {
          font-size: 22px;
          margin: 0 0 12px;
          color: var(--comm-ivory);
        }

        .comm-card > p {
          color: var(--comm-muted);
          font-size: 14px;
          line-height: 1.8;
          margin-bottom: 20px;
        }

        .comm-details {
          display: grid;
          gap: 10px;
          padding-top: 18px;
          border-top: 1px solid rgba(214,173,89,.13);
        }

        .comm-detail {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #ded8cb;
          font-size: 13px;
        }

        .comm-detail svg {
          color: var(--comm-gold);
          flex-shrink: 0;
        }

        .comm-card-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 24px;
          padding-top: 17px;
          border-top: 1px solid rgba(214,173,89,.13);
          color: var(--comm-gold);
          font-size: 13px;
          font-weight: 800;
        }

        .comm-events {
          display: grid;
          gap: 14px;
        }

        .comm-event {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 22px;
          border-radius: 17px;
          background: var(--comm-panel);
          border: 1px solid var(--comm-border);
          transition: .2s;
        }

        .comm-event:hover {
          border-color: rgba(214,173,89,.5);
          transform: translateX(4px);
        }

        .comm-event-icon {
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          color: var(--comm-gold);
          background: rgba(214,173,89,.1);
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 15px;
        }

        .comm-event-content {
          flex: 1;
          min-width: 0;
        }

        .comm-event-content small {
          color: var(--comm-gold);
        }

        .comm-event-content h3 {
          margin: 6px 0;
          color: var(--comm-ivory);
        }

        .comm-event-content p {
          color: var(--comm-muted);
          font-size: 13px;
          line-height: 1.6;
          margin: 0;
        }

        .comm-event-date {
          color: var(--comm-gold);
          font-size: 12px;
          text-align: right;
        }

        .comm-empty {
          padding: 30px;
          text-align: center;
          color: var(--comm-muted);
          background: rgba(23,38,65,.65);
          border: 1px dashed rgba(214,173,89,.35);
          border-radius: 18px;
        }

        .comm-empty > svg {
          color: var(--comm-gold);
        }

        .comm-empty h3 {
          color: var(--comm-ivory);
        }

        .comm-members {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 17px;
        }

        .comm-member {
          text-align: center;
          padding: 26px 18px;
          background: var(--comm-panel);
          border: 1px solid var(--comm-border);
          border-radius: 20px;
          transition: .25s;
        }

        .comm-member:hover {
          transform: translateY(-5px);
          border-color: rgba(214,173,89,.5);
        }

        .comm-member-icon {
          width: 55px;
          height: 55px;
          margin: auto auto 15px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: var(--comm-gold);
          background: rgba(214,173,89,.12);
          border: 1px solid rgba(214,173,89,.25);
        }

        .comm-member h3 {
          margin: 0 0 7px;
          color: var(--comm-ivory);
        }

        .comm-member p {
          color: var(--comm-muted);
          font-size: 13px;
          margin: 0;
        }

        .comm-member strong {
          display: block;
          color: var(--comm-gold);
          font-size: 22px;
          margin-top: 12px;
        }

        .comm-discord {
          margin-top: 85px;
          padding: 45px;
          text-align: center;
          border-radius: 25px;
          border: 1px solid rgba(214,173,89,.3);
          background:
            radial-gradient(circle at 50% 0%, rgba(214,173,89,.13), transparent 60%),
            linear-gradient(120deg, rgba(165,45,58,.3), #101B32 65%);
          position: relative;
          overflow: hidden;
        }

        .comm-discord > svg {
          color: var(--comm-gold);
        }

        .comm-discord h2 {
          font-size: 30px;
          margin: 15px 0 10px;
          color: var(--comm-ivory);
        }

        .comm-discord p {
          color: var(--comm-muted);
          max-width: 580px;
          margin: auto;
          line-height: 1.7;
        }

        @media(max-width: 750px) {
          .mw-community {
            padding: 105px 5% 60px;
          }

          .comm-hero {
            padding: 40px 25px;
          }

          .comm-grid,
          .comm-members {
            grid-template-columns: 1fr;
          }

          .comm-event {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .comm-event-date {
            text-align: left;
            width: 100%;
            padding-left: 75px;
          }

          .comm-discord {
            padding: 35px 20px;
          }
        }
      `}</style>

      <div className="comm-container">
        <section className="comm-hero">
          <div className="comm-eyebrow">
            <Snowflake size={15} /> MIMI WORLD · CHRISTMAS COMMUNITY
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
            {activities.map((activity) => {
              const Icon = activity.icon

              return (
                <Link className="comm-card" to={activity.path} key={activity.number}>
                  <div className="comm-card-top">
                    <div className="comm-icon">
                      <Icon size={25} />
                    </div>
                    <span className="comm-number">{activity.number}</span>
                  </div>

                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>

                  <div className="comm-details">
                    {activity.details.map((detail) => (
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
              {upcomingEvents.map((event) => (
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
