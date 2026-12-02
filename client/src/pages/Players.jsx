import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import TeamLogo from '../components/TeamLogo'
import { QUERIES } from '../data/queries'
import { initials } from '../data/api'
import { teamStyle } from '../data/teamStyle'

const teamLogo = (id, name) => ({ name, logo: `/logos/${id}.png`, ...(teamStyle[id] ?? { abbr: initials(name), colors: ['#111111', '#FFFFFF'] }) })

export default function Players() {
  const [players, setPlayers] = useState([])
  const [search, setSearch] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [newName, setNewName] = useState('')
  const [newTeamId, setNewTeamId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [insertError, setInsertError] = useState('')
  const [insertSuccess, setInsertSuccess] = useState('')

  useEffect(() => {
    fetch(`/api/player?name=${encodeURIComponent(search)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then(setPlayers)
      .catch(() => setPlayers([]))
  }, [search, refreshKey])

  const handleInsert = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setInsertError('')
    setInsertSuccess('')

    try {
      const res = await fetch('/api/player', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          team_id: newTeamId.trim() === '' ? null : newTeamId.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setInsertError(data.error || `Request failed (${res.status})`)
        return
      }
      setInsertSuccess(`Added ${data.name} (player_id: ${data.player_id}, team_id: ${data.team_id})`)
      setNewName('')
      setNewTeamId('')
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setInsertError(err.message || 'Network error')
    } finally {
      setSubmitting(false)
    }
  }

  const byTeam = Object.groupBy(players, (p) => p.team)
  const teams = Object.keys(byTeam).sort()

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Players</h1>

      <section className="card mb-6 p-4">
        <h2 className="mb-3 font-display text-lg">Add Player</h2>
        <form onSubmit={handleInsert} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1 text-sm font-semibold">
            Player Name
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Bukayo Saka"
              className="rounded border border-line px-3 py-2 font-normal focus:border-pitch focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold sm:w-56">
            Team ID (FK → team)
            <input
              value={newTeamId}
              onChange={(e) => setNewTeamId(e.target.value)}
              placeholder="e.g. 1 (or 999 to test FK error)"
              className="rounded border border-line px-3 py-2 font-normal focus:border-pitch focus:outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-pitch px-5 py-2 font-semibold text-white transition-colors duration-200 hover:bg-pitch-dark disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? 'Adding…' : 'Add Player'}
          </button>
        </form>
        {insertError && (
          <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            Database error: {insertError}
          </p>
        )}
        {insertSuccess && (
          <p role="status" className="mt-3 rounded-md border border-pitch/30 bg-pitch-tint px-3 py-2 text-sm text-pitch-dark">
            {insertSuccess}
          </p>
        )}
        <div className="mt-3">
          <ShowQuery sql={QUERIES.insertPlayer} />
        </div>
      </section>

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
