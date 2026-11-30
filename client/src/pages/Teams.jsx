import { useEffect, useState } from 'react'

export default function Teams() {
  const [teams, setTeams] = useState([])

  useEffect(() => {
    fetch('/api/teams').then((r) => r.json()).then(setTeams)
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Teams</h1>
      <ul>
        {teams.map((t) => <li key={t.team_id}>{t.name} ({t.country})</li>)}
      </ul>
    </main>
  )
}
