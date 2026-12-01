import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import TeamLogo from '../components/TeamLogo'
import { QUERIES } from '../data/queries'
import { initials } from '../data/api'
import { teamStyle } from '../data/teamStyle'

const teamLogo = (id, name) => ({ name, logo: `/logos/${id}.png`, ...(teamStyle[id] ?? { abbr: initials(name), colors: ['#111111', '#FFFFFF'] }) })

export default function Players() {
  const [players, setPlayers] = useState([])

  useEffect(() => {
    fetch('/api/player').then((r) => r.json()).then(setPlayers)
  }, [])

  const byTeam = Object.groupBy(players, (p) => p.team)
  const teams = Object.keys(byTeam).sort()

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Players</h1>
      <ShowQuery sql={QUERIES.player} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => {
          const teamId = byTeam[team][0].team_id
          return (
            <section key={team} className="card p-4">
              <h2 className="mb-3 flex items-center gap-3 font-semibold">
                <TeamLogo team={teamLogo(teamId, team)} size={32} />
                <span className="truncate">{team}</span>
              </h2>
              <ul className="divide-y divide-line">
                {byTeam[team].map((p) => (
                  <li key={p.player_id} className="py-2 text-sm">{p.name}</li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </main>
  )
}
