import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import { QUERIES } from '../data/queries'

export default function Report() {
  const [rows, setRows] = useState([])

  useEffect(() => {
    fetch('/api/report').then((r) => r.json()).then(setRows)
  }, [])

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-4 font-display text-3xl">Top team in each league season</h1>
      <ShowQuery sql={QUERIES.report} />
      <table className="text-left">
        <thead>
          <tr><th className="pr-6">League</th><th className="pr-6">Year</th><th className="pr-6">Team</th><th>Points</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.league}-${r.year}-${r.team}`}>
              <td className="pr-6">{r.league}</td><td className="pr-6">{r.year}</td><td className="pr-6">{r.team}</td><td>{r.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
