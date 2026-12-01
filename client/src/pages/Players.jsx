import { useEffect, useState } from 'react'
import TeamLogo from '../components/TeamLogo'
import { QUERIES } from '../data/queries'
import { initials } from '../data/api'
import { teamStyle } from '../data/teamStyle'

const teamLogo = (id, name) => ({ name, logo: `/logos/${id}.png`, ...(teamStyle[id] ?? { abbr: initials(name), colors: ['#111111', '#FFFFFF'] }) })

export default function Players() {
  const [players, setPlayers] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch(`/api/player?name=${encodeURIComponent(search)}`).then((r) => r.json()).then(setPlayers)
  }, [search])

  const byTeam = Object.groupBy(players, (p) => p.team)
  const teams = Object.keys(byTeam).sort()

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Players</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players" className="mb-3 w-full rounded border border-line px-3 py-2" />
      <pre className="card mb-6 overflow-x-auto p-4 text-sm"><code>{`${QUERIES.player}\n-- ? = '%${search}%'`}</code></pre>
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
