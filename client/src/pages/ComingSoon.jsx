import { Link } from 'react-router'

export default function ComingSoon({ title }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl text-fg">{title}</h1>
      <p className="mt-3 text-muted">Coming soon.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-pitch hover:underline">Back home</Link>
    </main>
  )
}
