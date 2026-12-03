
import { ExternalLink, Sparkles } from 'lucide-react'

export default function GuessMyRank() {
  return (
    <main className="guess-rank-page">
      <style>{`
        .guess-rank-page {
          min-height: 100vh;
          padding: 35px 20px 60px;
          color: #F7F0FF;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(168,85,247,.16), transparent 45%),
            #08060D;
        }

        .guess-rank-header {
          max-width: 1400px;
          margin: 0 auto 25px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .guess-rank-header h1 {
          margin: 10px 0;
          font-size: clamp(28px, 5vw, 42px);
          font-weight: 950;
        }

        .guess-rank-header p {
          color: #B9A9C9;
          font-size: 13px;
        }

        .guess-rank-kicker {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #C084FC;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .guess-rank-external {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 12px 17px;
          border: 1px solid rgba(192,132,252,.4);
          border-radius: 8px;
          background: linear-gradient(120deg,#9333EA,#6B21A8);
          color: white;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
        }

        .guess-rank-frame {
          width: 100%;
          max-width: 1400px;
          height: calc(100vh - 220px);
          min-height: 650px;
          display: block;
          margin: auto;
          border: 1px solid rgba(168,85,247,.3);
          border-radius: 14px;
          background: #08060D;
        }

        @media(max-width:600px) {
          .guess-rank-page { padding: 25px 10px 40px; }
          .guess-rank-frame { min-height: 700px; height: 80vh; }
        }
      `}</style>

      <div className="guess-rank-header">
        <div>
          <div className="guess-rank-kicker">
            <Sparkles size={15} /> MIMI WORLD · COMMUNITY CHALLENGE
          </div>
          <h1>Guess My Rank</h1>
          <p>Montre ton gameplay et laisse la communauté deviner ton rang !</p>
        </div>

        <a
          className="guess-rank-external"
          href="https://guessmyrank-v2.onrender.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ouvrir en plein écran <ExternalLink size={15} />
        </a>
      </div>

      <iframe
        className="guess-rank-frame"
        src="https://guessmyrank-v2.onrender.com/"
        title="Guess My Rank V2"
        allow="fullscreen"
        loading="lazy"
      />
    </main>
  )
}
