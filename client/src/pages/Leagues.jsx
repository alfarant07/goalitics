import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import { QUERIES } from '../data/queries'
import TeamLogo from '../components/TeamLogo'
import { initials } from '../data/api'

// Needs the API to return `sport` (league JOIN sport); falls back to the id until it does.
const sportOf = (l) => l.sport ?? `Sport ${l.sport_id}`

export default function Leagues() {
  const [leagues, setLeagues] = useState([])

  useEffect(() => {
    fetch('/api/league').then((r) => r.json()).then(setLeagues)
  }, [])

  const bySport = Object.groupBy(leagues, sportOf)
  const sports = Object.keys(bySport).sort()

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 font-display text-3xl">Leagues</h1>
      <ShowQuery sql={QUERIES.league} />
      {sports.map((sport) => (
        <section key={sport} className="mb-8">
          <h2 className="mb-3 font-display text-xl text-muted">{sport}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bySport[sport].map((l) => (
              <article key={l.league_id} className="card flex items-center gap-4 p-4 transition-colors duration-200 hover:border-pitch">
                <TeamLogo
                  team={{ name: l.name, logo: `/logos/leagues/${l.league_id}.png`, abbr: initials(l.name), colors: ['#111111', '#FFFFFF'] }}
                  size={48}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold">{l.name}</h3>
                  <p className="truncate text-sm text-muted">{l.region}</p>
                </div>
                <div className="text-right font-display text-pitch">
                  <div className="text-3xl leading-none">{l.team_limit}</div>
                  <div className="mt-1 text-[10px] tracking-widest text-muted">MAX TEAMS</div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
