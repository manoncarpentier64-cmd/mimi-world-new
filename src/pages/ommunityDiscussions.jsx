
import { MessageCircle, ArrowUpRight, Users, Gamepad2, Video, Heart } from 'lucide-react'

const discordUrl = 'https://discord.gg/xgNwcyFWp'

export default function CommunityDiscussions() {
  const topics = [
    {
      icon: Gamepad2,
      title: 'Discussions gaming',
      description: 'Parle de tes jeux préférés, partage tes découvertes et échange avec les autres joueurs.'
    },
    {
      icon: Video,
      title: 'Partage de clips',
      description: 'Montre tes meilleurs moments, tes actions et tes plus beaux plays.'
    },
    {
      icon: Users,
      title: 'Rencontres entre joueurs',
      description: 'Trouve des personnes avec qui jouer et fais connaissance avec la communauté.'
    },
    {
      icon: Heart,
      title: 'Conseils et entraide',
      description: 'Pose tes questions, partage tes astuces et aide les autres membres.'
    }
  ]

  return (
    <main className="mw-discussions">
      <style>{`
        .mw-discussions {
          min-height: 100vh;
          padding: 125px 7% 90px;
          color: #F4EFE4;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(165,45,58,.19), transparent 42%),
            linear-gradient(145deg, #101B32, #091426 75%);
        }

        .discussions-container {
          max-width: 1150px;
          margin: auto;
        }

        .discussions-hero {
          padding: 55px 45px;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 25px;
          background: linear-gradient(125deg, rgba(165,45,58,.28), rgba(16,27,50,.96));
          text-align: center;
        }

        .discussions-eyebrow {
          color: #D6AD59;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .discussions-hero h1 {
          font-size: clamp(35px, 6vw, 58px);
          margin: 20px 0;
        }

        .discussions-hero h1 span {
          color: #D6AD59;
        }

        .discussions-hero p {
          max-width: 650px;
          margin: auto;
          color: #C0B9AE;
          line-height: 1.8;
        }

        .discussions-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 25px;
          padding: 14px 22px;
          color: #F4EFE4;
          background: linear-gradient(120deg, #A52D3A, #76212D);
          border: 1px solid rgba(214,173,89,.35);
          border-radius: 12px;
          font-weight: 800;
          text-decoration: none;
          transition: .25s;
        }

        .discussions-button:hover {
          transform: translateY(-3px);
          background: #D6AD59;
          color: #101B32;
        }

        .discussions-heading {
          margin: 70px 0 25px;
        }

        .discussions-heading small {
          color: #D6AD59;
          letter-spacing: 3px;
          font-weight: 800;
        }

        .discussions-heading h2 {
          font-size: 34px;
          margin: 12px 0;
        }

        .discussions-heading p {
          color: #C0B9AE;
          line-height: 1.7;
        }

        .discussions-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .discussions-card {
          padding: 28px;
          border-radius: 20px;
          background: rgba(23,38,65,.88);
          border: 1px solid rgba(214,173,89,.22);
          transition: .25s;
        }

        .discussions-card:hover {
          transform: translateY(-5px);
          border-color: rgba(214,173,89,.6);
        }

        .discussions-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          color: #D6AD59;
          background: rgba(214,173,89,.1);
          border: 1px solid rgba(214,173,89,.2);
          border-radius: 15px;
          margin-bottom: 20px;
        }

        .discussions-card h3 {
          margin: 0 0 12px;
          font-size: 21px;
        }

        .discussions-card p {
          margin: 0;
          color: #C0B9AE;
          font-size: 14px;
          line-height: 1.8;
        }

        .discussions-bottom {
          margin-top: 65px;
          padding: 40px 25px;
          text-align: center;
          border: 1px solid rgba(214,173,89,.25);
          border-radius: 22px;
          background: rgba(165,45,58,.16);
        }

        .discussions-bottom svg {
          color: #D6AD59;
        }

        .discussions-bottom h2 {
          margin: 15px 0 10px;
        }

        .discussions-bottom p {
          color: #C0B9AE;
          line-height: 1.7;
        }

        @media(max-width: 700px) {
          .mw-discussions {
            padding: 105px 5% 60px;
          }

          .discussions-hero {
            padding: 40px 22px;
          }

          .discussions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="discussions-container">
        <section className="discussions-hero">
          <div className="discussions-eyebrow">
            ✦ MIMI WORLD · ESPACE COMMUNAUTAIRE ✦
          </div>

          <h1>
            Place aux <span>discussions.</span>
          </h1>

          <p>
            Partage tes clips, parle de tes jeux préférés, rencontre
            les membres et échange autour de tes passions dans Mimi World.
          </p>

          <a
            className="discussions-button"
            href={discordUrl}
            target="_blank"
            rel="noreferrer"
          >
            Rejoindre les discussions <ArrowUpRight size={18} />
          </a>
        </section>

        <section>
          <div className="discussions-heading">
            <small>✦ UN ESPACE POUR TOUS ✦</small>
            <h2>De quoi parler ?</h2>
            <p>
              Tous les sujets sont les bienvenus dans le respect
              des autres membres.
            </p>
          </div>

          <div className="discussions-grid">
            {topics.map((topic) => {
              const Icon = topic.icon

              return (
                <article className="discussions-card" key={topic.title}>
                  <div className="discussions-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{topic.title}</h3>
                  <p>{topic.description}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section className="discussions-bottom">
          <MessageCircle size={38} />

          <h2>On se retrouve sur Discord ?</h2>

          <p>
            Rejoins Mimi World pour discuter avec les membres
            et participer à la vie de la communauté.
          </p>

          <a
            className="discussions-button"
            href={discordUrl}
            target="_blank"
            rel="noreferrer"
          >
            Rejoindre Mimi World <ArrowUpRight size={18} />
          </a>
        </section>
      </div>
    </main>
  )
}
