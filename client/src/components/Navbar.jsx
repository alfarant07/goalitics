import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NavLink } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import Logo from './Logo'

const LINKS = [
  ['Leagues', '/leagues'],
  ['Sports', '/sports'],
  ['Teams', '/teams'],
  ['Players', '/players'],
  ['Report', '/report'],
]

const initials = (username) =>
  username.split('_').filter(Boolean).map((p) => p[0].toUpperCase()).join('')

const linkClass = ({ isActive }) =>
  `rounded-md px-1 py-1 transition-colors duration-200 hover:text-white ${isActive ? 'text-pitch-light' : 'text-gray-300'}`

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  )
}

function AccountMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="grid size-10 place-items-center rounded-full bg-pitch text-sm font-semibold text-white ring-2 ring-white/20 hover:bg-pitch-dark"
      >
        {initials(user.username)}
      </button>
      {open && (
        <div className="card absolute right-0 mt-2 w-44 p-1 shadow-lg">
          <p className="px-3 py-2 text-xs text-muted">Signed in as {user.username}</p>
          <button
            type="button"
            onClick={logout}
            className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-pitch-tint"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  )
}

export default function Navbar({ onLoginClick }) {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const loginRef = useRef(null)

  // the focused Log out button unmounts; hand focus to the Log in button that replaces it
  const handleLogout = () => {
    flushSync(logout)
    loginRef.current?.focus()
  }

  return (
    <header className="sticky top-0 z-30 border-b-4 border-pitch bg-ink">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Logo />
        <nav aria-label="Main" className="hidden flex-1 justify-center gap-6 font-semibold md:flex">
          {LINKS.map(([name, to]) => (
            <NavLink key={to} to={to} className={linkClass}>{name}</NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {user ? (
            <AccountMenu user={user} logout={handleLogout} />
          ) : (
            <button
              ref={loginRef}
              type="button"
              aria-label="Log in"
              onClick={onLoginClick}
              className="grid size-10 place-items-center rounded-full border border-white/40 text-white transition-colors duration-200 hover:bg-white/10"
            >
              <UserIcon />
            </button>
          )}
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid size-10 place-items-center rounded-md text-gray-300 hover:text-white md:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile" className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 font-semibold md:hidden">
          {LINKS.map(([name, to]) => (
            <NavLink key={to} to={to} className={linkClass} onClick={() => setMenuOpen(false)}>{name}</NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
