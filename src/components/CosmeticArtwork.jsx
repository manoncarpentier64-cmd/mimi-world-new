
import React from 'react'

export default function CosmeticArtwork({ item }) {
  const category = item.category
  const name = item.name || 'Mimi World'
  const palette = {
    purple: ['#17052f', '#9d42ff', '#edcaff'],
    pink: ['#360b31', '#ff64c7', '#ffe0f4'],
    gold: ['#291707', '#ffbf45', '#fff0b0'],
    ice: ['#071d38', '#54d9ff', '#d5f8ff'],
    ultra: ['#19052e', '#e05cff', '#ffe0ff']
  }

  const colors = palette[item.style] || palette.purple
  const uid = String(item.id || 'cosmetic').replace(/[^a-zA-Z0-9]/g, '')
  const [bg, glow, light] = colors

  return (
    <svg
      className="cosmetic-artwork"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={name}
    >
      <defs>
        <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg}/>
          <stop offset="55%" stopColor={glow} stopOpacity=".45"/>
          <stop offset="100%" stopColor="#090512"/>
        </linearGradient>
        <radialGradient id={`light${uid}`}>
          <stop stopColor={light} stopOpacity=".8"/>
          <stop offset="100%" stopColor={glow} stopOpacity="0"/>
        </radialGradient>
        <filter id={`blur${uid}`}>
          <feGaussianBlur stdDeviation="9"/>
        </filter>
        <linearGradient id={`metal${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={light}/>
          <stop offset=".5" stopColor={glow}/>
          <stop offset="1" stopColor={light}/>
        </linearGradient>
      </defs>

      <rect width="400" height="240" fill={`url(#bg${uid})`}/>

      <circle cx="200" cy="115" r="115" fill={`url(#light${uid})`}/>

      {Array.from({ length: 32 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 73 + 19) % 400}
          cy={(i * 47 + 13) % 240}
          r={i % 5 === 0 ? 2.4 : 1}
          fill={light}
          opacity={i % 3 === 0 ? .9 : .4}
        />
      ))}

      {category === 'frame' && (
        <g transform="translate(200 120)">
          <circle r="77" fill="none" stroke={glow} strokeWidth="17" opacity=".18" filter={`url(#blur${uid})`}/>
          <circle r="69" fill="none" stroke={`url(#metal${uid})`} strokeWidth="5"/>
          <circle r="78" fill="none" stroke={light} strokeWidth="1.5" strokeDasharray="3 7"/>
          <circle r="58" fill="#10091c" stroke={glow} strokeWidth="2"/>
          <path d="M-45 -48 L-57 -78 L-20 -61 L0 -100 L20 -61 L57 -78 L45 -48" fill="none" stroke={`url(#metal${uid})`} strokeWidth="5" strokeLinejoin="round"/>
          <path d="M-24 0 Q-38 -28 -15 -33 Q0 -42 15 -33 Q38 -28 24 0 L18 35 L-18 35Z" fill={glow} opacity=".7"/>
          <circle cy="-12" r="19" fill="#f3c9ff"/>
          <path d="M-25 -14 Q-20 -44 0 -35 Q25 -39 26 -9 Q9 -27 -25 -14" fill="#291238"/>
          <path d="M-12 8 Q0 18 12 8" stroke="#54235e" strokeWidth="2" fill="none"/>
          <path d="M-88 -10 L-105 -23 L-91 -29 L-82 -48 L-72 -28 L-60 -22Z" fill={light}/>
          <path d="M88 -10 L105 -23 L91 -29 L82 -48 L72 -28 L60 -22Z" fill={light}/>
          <path d="M0 -105 L8 -91 L0 -78 L-8 -91Z" fill={light}/>
        </g>
      )}

      {category === 'banner' && (
        <g>
          <circle cx="310" cy="60" r="48" fill={light} opacity=".18"/>
          <circle cx="310" cy="60" r="30" fill={light} opacity=".75"/>
          <path d="M0 180 Q70 105 145 170 T290 150 T400 145 V240 H0Z" fill="#130923" opacity=".8"/>
          <path d="M0 205 Q100 130 180 190 T400 170 V240 H0Z" fill={glow} opacity=".3"/>
          <path d="M20 70 Q100 10 180 85 T360 30" fill="none" stroke={light} strokeWidth="2" opacity=".7"/>
          <text x="200" y="145" textAnchor="middle" fill="white" fontSize="27" fontWeight="bold" letterSpacing="5">MIMI WORLD</text>
          <text x="200" y="170" textAnchor="middle" fill={light} fontSize="9" letterSpacing="4">✦ YOUR OWN UNIVERSE ✦</text>
          <path d="M180 190 L200 178 L220 190" fill="none" stroke={light} strokeWidth="2"/>
        </g>
      )}

      {category === 'theme' && (
        <g>
          <rect x="48" y="27" width="304" height="186" rx="14" fill="#10091d" stroke={glow} strokeWidth="2"/>
          <rect x="48" y="27" width="304" height="28" rx="12" fill={glow} opacity=".45"/>
          <circle cx="65" cy="41" r="4" fill={light}/>
          <circle cx="80" cy="41" r="4" fill={light} opacity=".7"/>
          <circle cx="95" cy="41" r="4" fill={light} opacity=".5"/>
          <rect x="60" y="65" width="65" height="133" rx="7" fill={glow} opacity=".25"/>
          {[0, 1, 2, 3].map(i => (
            <rect key={i} x="70" y={79 + i * 24} width="42" height="7" rx="3" fill={light} opacity={.8 - i * .12}/>
          ))}
          <circle cx="170" cy="95" r="22" fill={glow}/>
          <path d="M150 91 Q170 55 190 91 Q190 125 170 119 Q150 125 150 91" fill={light} opacity=".8"/>
          <rect x="205" y="79" width="120" height="9" rx="4" fill={light} opacity=".8"/>
          <rect x="205" y="97" width="90" height="6" rx="3" fill={glow}/>
          <rect x="145" y="135" width="180" height="52" rx="7" fill={glow} opacity=".22" stroke={light}/>
          <path d="M160 175 Q210 120 250 166 T310 150" fill="none" stroke={light} strokeWidth="3"/>
        </g>
      )}

      {category === 'name_color' && (
        <g>
          <text x="200" y="95" textAnchor="middle" fontSize="18" fill={light} letterSpacing="9">✦ ✧ ✦</text>
          <text x="200" y="155" textAnchor="middle" fontSize="62" fontWeight="bold" fontStyle="italic" fill={light} stroke={glow} strokeWidth="1">Mimi</text>
          <path d="M115 175 Q200 195 285 175" fill="none" stroke={glow} strokeWidth="3"/>
          <path d="M200 25 L207 42 L225 45 L211 57 L215 75 L200 66 L185 75 L189 57 L175 45 L193 42Z" fill={light} opacity=".8"/>
          <path d="M90 105 L96 117 L109 119 L99 128 L102 141 L90 134 L78 141 L81 128 L71 119 L84 117Z" fill={glow}/>
          <path d="M310 105 L316 117 L329 119 L319 128 L322 141 L310 134 L298 141 L301 128 L291 119 L304 117Z" fill={glow}/>
        </g>
      )}

      {category === 'effect' && (
        <g transform="translate(200 120)">
          <circle r="78" fill="none" stroke={glow} strokeWidth="16" opacity=".15" filter={`url(#blur${uid})`}/>
          <ellipse rx="90" ry="33" fill="none" stroke={light} strokeWidth="3" transform="rotate(-25)"/>
          <ellipse rx="90" ry="33" fill="none" stroke={glow} strokeWidth="2" transform="rotate(35)"/>
          <ellipse rx="63" ry="85" fill="none" stroke={light} strokeWidth="1.5" opacity=".7"/>
          <path d="M0 -52 L12 -12 L52 0 L12 12 L0 52 L-12 12 L-52 0 L-12 -12Z" fill={light}/>
          <path d="M-85 -75 L-78 -57 L-60 -50 L-78 -43 L-85 -25 L-92 -43 L-110 -50 L-92 -57Z" fill={light}/>
          <path d="M85 35 L92 53 L110 60 L92 67 L85 85 L78 67 L60 60 L78 53Z" fill={glow}/>
          <circle cx="65" cy="-70" r="5" fill={light}/>
          <circle cx="-60" cy="70" r="4" fill={light}/>
        </g>
      )}
    </svg>
  )
}
