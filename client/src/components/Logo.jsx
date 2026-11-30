import { Link } from 'react-router'

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <clipPath id="goalitics-ball">
        <circle cx="16" cy="16" r="14" />
      </clipPath>
      <circle cx="16" cy="16" r="14" fill="#FFFFFF" />
      <g fill="#111111" clipPath="url(#goalitics-ball)">
        <polygon points="16,11.4 20.37,14.58 18.7,19.72 13.3,19.72 11.63,14.58" />
        <polygon points="16,6.2 11.82,3.16 13.41,-1.76 18.59,-1.76 20.18,3.16" />
        <polygon points="25.32,12.97 26.92,8.05 32.09,8.05 33.69,12.97 29.51,16.01" />
        <polygon points="21.76,23.93 26.93,23.93 28.53,28.85 24.35,31.89 20.16,28.85" />
        <polygon points="10.24,23.93 11.84,28.85 7.65,31.89 3.47,28.85 5.07,23.93" />
        <polygon points="6.68,12.97 2.49,16.01 -1.69,12.97 -0.09,8.05 5.08,8.05" />
      </g>
      <path
        d="M16 11.4V5.8M20.37 14.58l5.33-1.73M18.7 19.72l3.3 4.53M13.3 19.72L10 24.25M11.63 14.58L6.3 12.85"
        stroke="#111111"
        strokeWidth="1.2"
      />
      <circle cx="16" cy="16" r="14" fill="none" stroke="#111111" strokeWidth="1.5" />
    </svg>
  )
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-2xl rounded-md">
      <LogoMark />
      <span className="text-white">Goal<span className="text-pitch-light">itics</span></span>
    </Link>
  )
}
