import TeamCard from '../components/TeamCard'

const label = (statLabel) => statLabel?.replaceAll('_', ' ') ?? ''

export default function MyTeams({ username, teams, players }) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl md:text-4xl">
        Welcome back, <span className="text-gradient">{username}</span>
      </h1>

      <h2 className="mt-8 mb-3 font-display text-sm tracking-wider text-violet-pale uppercase">My teams</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {teams.map((t) => <TeamCard key={t.id} team={t} />)}
      </div>

      {players.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 font-display text-sm tracking-wider text-violet-pale uppercase">Tracked players</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {players.map((p) => (
              <li key={p.id} className="card flex items-center justify-between gap-3 px-4 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block truncate text-xs text-muted">{p.team}</span>
                </span>
                <span className="text-right">
                  <span className="block font-display text-xl text-cyan-light">{p.statValue ?? '—'}</span>
                  <span className="block text-[10px] tracking-widest text-muted uppercase">{label(p.statLabel)}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
