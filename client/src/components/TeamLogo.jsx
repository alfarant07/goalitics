import { useState } from 'react'

export default function TeamLogo({ team, size = 40 }) {
  const [failed, setFailed] = useState(false)
  const label = `${team.name} logo`

  if (failed) {
    const [primary, secondary] = team.colors
    return (
      <svg role="img" aria-label={label} width={size} height={size * 1.15} viewBox="0 0 40 46" className="shrink-0">
        <path d="M20 2l17 6v14c0 11-8 19-17 22C11 41 3 33 3 22V8z" fill={primary} stroke={secondary} strokeWidth="3" />
        <text x="20" y="27" textAnchor="middle" fontFamily="Russo One, sans-serif" fontSize={team.abbr.length > 3 ? 9 : 12} fill={secondary}>
          {team.abbr}
        </text>
      </svg>
    )
  }

  return (
    <img
      src={team.logo}
      alt={label}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="shrink-0 object-contain drop-shadow-[0_0_1.5px_rgba(255,255,255,0.75)]"
      style={{ width: size, height: size }}
    />
  )
}
