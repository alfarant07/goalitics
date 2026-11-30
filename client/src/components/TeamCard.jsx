import TeamLogo from './TeamLogo'

const ordinal = (n) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'TH' : { 1: 'ST', 2: 'ND', 3: 'RD' }[n % 10] ?? 'TH'
  return `${n}${s}`
}

export default function TeamCard({ team }) {
  return (
    <article className="card flex items-center gap-4 p-4 transition-colors duration-200 hover:border-violet">
      <TeamLogo team={team} size={48} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold">{team.name}</h3>
        <p className="truncate text-sm text-muted">{team.league ?? 'No league yet'}</p>
        <p className="truncate text-xs text-muted">{team.lastResult ? `Last: ${team.lastResult}` : 'No games yet'}</p>
      </div>
      <div className="text-right font-display text-cyan-light">
        <div className="text-3xl leading-none">{team.value ?? '—'}</div>
        <div className="mt-1 text-[10px] tracking-widest text-muted">
          {team.unit}{team.position ? ` · ${ordinal(team.position)}` : ''}
        </div>
      </div>
    </article>
  )
}
