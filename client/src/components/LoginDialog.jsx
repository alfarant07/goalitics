import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { LogoMark } from './Logo'

const inputClass =
  'w-full rounded-lg border border-violet/40 bg-white/5 px-3 py-2.5 text-fg placeholder:text-muted/60 focus:border-cyan-light focus:outline-none'

export default function LoginDialog({ open, onClose }) {
  const { login } = useAuth()
  const ref = useRef(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) {
      setError('')
      dialog.showModal()
      dialog.querySelector('input[name=username]').focus()
    } else if (!open && dialog.open) dialog.close()
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setPending(true)
    setError('')
    try {
      await login(form.get('username').trim(), form.get('password'))
      e.target.reset()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="login-title"
      className="card m-auto w-[min(24rem,calc(100%-2rem))] bg-ink p-6 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id="login-title" className="flex items-center gap-2 font-display text-xl">
          <LogoMark size={24} /> Log in
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={() => ref.current.close()}
          className="grid size-9 place-items-center rounded-md text-muted hover:text-fg"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Username
          <input name="username" required autoComplete="username" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password
          <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
        </label>
        {error && (
          <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="bg-gradient-brand rounded-lg py-2.5 font-semibold text-white transition-opacity duration-200 hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? 'Logging in…' : 'Log in'}
        </button>
        <p className="text-center text-xs text-muted">Demo: any seed username, password password123</p>
      </form>
    </dialog>
  )
}
