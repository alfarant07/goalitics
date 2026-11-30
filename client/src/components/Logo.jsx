import { Link } from 'react-router'

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="goalitics-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      <path d="M4 26L16 4l12 22z" fill="url(#goalitics-mark)" />
      <path d="M11 21h10" stroke="#0A0A14" strokeWidth="2.5" />
    </svg>
  )
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-2xl rounded-md">
      <LogoMark />
      <span className="text-gradient">Goalitics</span>
    </Link>
  )
}
