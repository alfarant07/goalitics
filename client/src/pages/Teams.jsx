import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import TeamLogo from '../components/TeamLogo'
import { QUERIES } from '../data/queries'
import { initials } from '../data/api'
import { teamStyle } from '../data/teamStyle'

const NO_LEAGUE = 'No league'

export default function Teams() {
  const [teams, setTeams] = useState([])

  useEffect(() => {
    fetch('/api/teams').then((r) => r.json()).then(setTeams)
  }, [])

  const byLeague = Object.groupBy(teams, (t) => t.league ?? NO_LEAGUE)
  const leagues = Object.keys(byLeague).sort((a, b) => (a === NO_LEAGUE) - (b === NO_LEAGUE) || a.localeCompare(b))

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Teams</h1>
      <ShowQuery sql={QUERIES.teams} />
      {leagues.map((league) => {
        const leagueId = byLeague[league][0].league_id
        return (
          <section key={league} className="mb-8">
            <h2 className="mb-3 flex items-center gap-3 font-display text-xl text-muted">
              {leagueId && (
                <TeamLogo
                  team={{ name: league, logo: `/logos/leagues/${leagueId}.png`, abbr: initials(league), colors: ['#111111', '#FFFFFF'] }}
                  size={28}
                />
              )}
              {league}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {byLeague[league].map((t) => (
                <article key={t.team_id} className="card flex items-center gap-4 p-4 transition-colors duration-200 hover:border-pitch">
                  <TeamLogo
                    team={{ name: t.name, logo: `/logos/${t.team_id}.png`, ...(teamStyle[t.team_id] ?? { abbr: initials(t.name), colors: ['#111111', '#FFFFFF'] }) }}
                    size={48}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold">{t.name}</h3>
                    <p className="truncate text-sm text-muted">{t.country}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )
      })}
    </main>
  )
}
