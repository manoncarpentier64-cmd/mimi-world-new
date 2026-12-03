
import { useMemo } from 'react'

export default function PurpleSnow() {
  const flakes = useMemo(() => {
    return Array.from({ length: 65 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: `${3 + Math.random() * 6}px`,
      duration: `${7 + Math.random() * 13}s`,
      delay: `${Math.random() * -20}s`,
      drift: `${-40 + Math.random() * 80}px`,
      opacity: 0.3 + Math.random() * 0.6,
    }))
  }, [])

  return (
    <>
      <div className="purple-snow" aria-hidden="true">
        {flakes.map((flake) => (
          <span
            key={flake.id}
            className="purple-snowflake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--drift': flake.drift,
              opacity: flake.opacity,
            }}
          />
        ))}
      </div>

      <style>{`
        .purple-snow {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
          z-index: 9999;
        }

        .purple-snowflake {
          position: absolute;
          top: -15px;
          display: block;
          border-radius: 50%;
          background: #d8a4ff;
          box-shadow:
            0 0 5px #a855f7,
            0 0 12px rgba(168, 85, 247, .8);
          animation-name: purpleSnowFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        @keyframes purpleSnowFall {
          0% {
            transform: translate3d(0, -20px, 0);
          }
          50% {
            transform: translate3d(var(--drift), 50vh, 0);
          }
          100% {
            transform: translate3d(0, 105vh, 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .purple-snow {
            display: none;
          }
        }
      `}</style>
    </>
  )
}
