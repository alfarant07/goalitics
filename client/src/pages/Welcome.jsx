import { useEffect, useState } from 'react'
import { Link } from 'react-router'

function PreviewCard({ title, children }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-display text-sm tracking-wider text-violet-pale uppercase">{title}</h2>
      {children}
    </section>
  )
}

const Skeleton = () => <div className="card h-44 animate-pulse" aria-hidden="true" />

export default function Welcome({ api, onGetStarted }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let live = true
    api.getWelcomeData().then((d) => live && setData(d))
    return () => { live = false }
  }, [api])

  return (
    <main>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 10% 100%, rgba(139,92,246,.3), transparent 50%), radial-gradient(circle at 90% 0%, rgba(6,182,212,.25), transparent 50%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
          <h1 className="font-display text-4xl leading-tight md:text-6xl">Every league. Every stat.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">Follow your teams and players across 22 sports, all in one place.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGetStarted}
              className="bg-gradient-brand rounded-lg px-6 py-3 font-semibold text-white transition-opacity duration-200 hover:opacity-90"
            >
              Get started
            </button>
            <Link
              to="/leagues"
              className="rounded-lg border border-violet px-6 py-3 font-semibold text-violet-pale transition-colors duration-200 hover:bg-violet/15"
            >
              Browse leagues
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 pb-20 md:grid-cols-3">
        {!data ? (
          <><Skeleton /><Skeleton /><Skeleton /></>
        ) : (
          <>
            <PreviewCard title="Popular leagues">
              <ul className="space-y-2">
                {data.leagues.map((l) => (
                  <li key={l.id} className="flex justify-between gap-2">
                    <span className="font-semibold">{l.name}</span>
                    <span className="text-sm text-muted">{l.sport}</span>
                  </li>
                ))}
              </ul>
            </PreviewCard>
            <PreviewCard title="Latest results">
              <ul className="space-y-3">
                {data.results.map((r) => (
                  <li key={r.id} className="text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="truncate">{r.home}</span>
                      <span className="font-display text-cyan-light">{r.homeScore}–{r.awayScore}</span>
                    </div>
                    <div className="flex justify-between gap-2 text-muted">
                      <span className="truncate">{r.away}</span>
                      <span>{r.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </PreviewCard>
            <PreviewCard title="Top scorers">
              <ul className="space-y-2">
                {data.topPlayers.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span>
                      <span className="block font-semibold">{p.name}</span>
                      <span className="block text-xs text-muted">{p.team}</span>
                    </span>
                    <span className="font-display text-xl text-cyan-light">{p.goals}</span>
                  </li>
                ))}
              </ul>
            </PreviewCard>
          </>
        )}
      </div>
    </main>
  )
}
