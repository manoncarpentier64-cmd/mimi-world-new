
import './Snowfall.css'

const flakes = Array.from({ length: 35 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: `${10 + (i % 4) * 5}px`,
  duration: `${9 + (i % 8) * 2}s`,
  delay: `${-((i * 3) % 18)}s`,
  opacity: 0.35 + (i % 6) * 0.1,
}))

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            fontSize: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}
