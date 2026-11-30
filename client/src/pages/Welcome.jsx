import { useEffect, useState } from 'react'
import TeamLogo from '../components/TeamLogo'

function PreviewCard({ title, className = '', children }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="mb-3 font-display text-sm tracking-wider text-pitch uppercase">{title}</h2>
      {children}
    </section>
  )
}

const Skeleton = ({ className = '' }) => <div className={`card h-44 animate-pulse ${className}`} aria-hidden="true" />

export default function Welcome({ api }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let live = true
    api.getWelcomeData().then((d) => live && setData(d))
    return () => { live = false }
  }, [api])

  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-10 md:grid-cols-3">
      {!data ? (
        <>
          <div className="flex flex-col gap-4"><Skeleton /><Skeleton /></div>
          <Skeleton className="h-auto min-h-44 md:col-span-2" />
        </>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <PreviewCard title="Popular leagues">
              <ul className="space-y-3">
                {data.leagues.map((l) => (
                  <li key={l.id} className="flex items-center gap-3">
                    <TeamLogo team={l} size={28} />
                    <span className="flex-1 font-semibold">{l.name}</span>
                    <span className="text-sm text-muted">{l.sport}</span>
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
                    <span className="font-display text-xl text-pitch">{p.goals}</span>
                  </li>
                ))}
              </ul>
            </PreviewCard>
          </div>
          <PreviewCard title="Latest results" className="md:col-span-2">
            <ul className="divide-y divide-line">
              {data.results.map((r) => (
                <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="mb-1 text-center text-xs text-muted">{r.date}</p>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <span className="flex items-center justify-end gap-2 text-right leading-tight font-semibold">
                      {r.home.name}
                      <TeamLogo team={r.home} size={28} />
                    </span>
                    <span className="rounded-md bg-ink px-3 py-1 font-display text-white tabular-nums">
                      {r.homeScore}–{r.awayScore}
                    </span>
                    <span className="flex items-center gap-2 leading-tight font-semibold">
                      <TeamLogo team={r.away} size={28} />
                      {r.away.name}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </PreviewCard>
        </>
      )}
    </main>
  )
}
