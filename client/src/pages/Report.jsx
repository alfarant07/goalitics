import { useEffect, useState } from 'react'
import ShowQuery from '../components/ShowQuery'
import { QUERIES } from '../data/queries'

// One entry per query; adding a report = add a line here (+ its route and QUERIES entry).
const SECTIONS = [
  { title: 'Top team in each league season', endpoint: '/api/report', sql: QUERIES.report },
]

// "games_played" -> "Games Played"
const label = (key) => key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

function ReportSection({ title, endpoint, sql }) {
  const [rows, setRows] = useState(null)

  useEffect(() => {
    fetch(endpoint).then((r) => r.json()).then(setRows).catch(() => setRows([]))
  }, [endpoint])

  const columns = rows?.length ? Object.keys(rows[0]) : []
  const isNum = (key) => typeof rows[0][key] === 'number'

  return (
    <section className="mb-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl">{title}</h2>
        {rows && <span className="text-sm text-muted">{rows.length} rows</span>}
      </div>
      <ShowQuery sql={sql} />
      <div className="card overflow-x-auto">
        {rows === null ? (
          <p className="p-4 text-sm text-muted">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="p-4 text-sm text-muted">No results.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-pitch-tint text-xs tracking-widest text-pitch-dark uppercase">
              <tr>
                {columns.map((c) => (
                  <th key={c} scope="col" className={`px-4 py-3 font-semibold ${isNum(c) ? 'text-right' : ''}`}>{label(c)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line transition-colors hover:bg-pitch-tint">
                  {columns.map((c) => (
                    <td key={c} className={`px-4 py-3 ${isNum(c) ? 'text-right tabular-nums' : ''}`}>{r[c]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  )
}

export default function Report() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 font-display text-3xl">Report</h1>
      <p className="mb-8 text-muted">Live results from the sports_app database.</p>
      {SECTIONS.map((s) => <ReportSection key={s.endpoint} {...s} />)}
    </main>
  )
}
