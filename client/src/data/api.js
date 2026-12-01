// Sample-data stand-in for the future server API. Every function returns a Promise so
// components won't change when these become fetch('/api/...') calls.
// shortcut: reads the in-browser copy of the seed data; replace with real API calls once the server has routes.
import * as seed from './seed'
import { teamStyle } from './teamStyle'

const SEED_PASSWORD = 'password123'
const POINTS_SPORTS = [1, 5] // Soccer, Ice Hockey use league points; others store wins
const HEADLINE_STATS = ['goals', 'ppg', 'home_runs', 'passing_touchdowns']
const WELCOME_LEAGUES = [1, 7, 14]
const WELCOME_RESULTS = 6

const byId = (rows, key, id) => rows.find((r) => r[key] === id)
const teamName = (db, id) => byId(db.team, 'team_id', id)?.name
const teamInfo = (db, id) => ({
  id,
  name: teamName(db, id),
  logo: `/logos/${id}.png`,
  ...(teamStyle[id] ?? { abbr: '?', colors: ['#111111', '#FFFFFF'] }),
})
// "Premier League" -> "PL"; single words keep their first 4 letters ("NBA")
export const initials = (name) =>
  name.includes(' ') ? name.split(' ').map((w) => w[0]).join('').toUpperCase() : name.slice(0, 4).toUpperCase()

export async function login(username, password, db = seed) {
  const user = byId(db.app_user, 'username', username)
  if (!user || password !== SEED_PASSWORD) throw new Error('Invalid username or password')
  return { id: user.u_id, username: user.username }
}

function standing(db, teamId) {
  const entries = db.league_entry
    .filter((e) => e.team_id === teamId)
    .map((e) => ({ ...e, season: byId(db.season, 'season_id', e.season_id) }))
  if (!entries.length) return { league: null, position: null, value: null, unit: 'PTS' }
  const latest = entries.reduce((a, b) => (b.season.year > a.season.year ? b : a))
  const league = byId(db.league, 'league_id', latest.season.league_id)
  const rivals = db.league_entry.filter((e) => e.season_id === latest.season_id)
  return {
    league: league.name,
    position: rivals.filter((e) => e.points > latest.points).length + 1,
    value: latest.points,
    unit: POINTS_SPORTS.includes(league.sport_id) ? 'PTS' : 'WINS',
  }
}

function lastResult(db, teamId) {
  const games = db.game.filter((g) => g.home_team_id === teamId || g.away_team_id === teamId)
  if (!games.length) return null
  const g = games.reduce((a, b) => (b.game_date > a.game_date ? b : a))
  return `${teamName(db, g.home_team_id)} ${g.home_score}–${g.away_score} ${teamName(db, g.away_team_id)}`
}

export async function getTrackedTeams(userId, db = seed) {
  return db.user_tracks_team
    .filter((t) => t.u_id === userId)
    .map(({ team_id }) => ({
      ...teamInfo(db, team_id),
      ...standing(db, team_id),
      lastResult: lastResult(db, team_id),
    }))
}

export async function getTrackedPlayers(userId, db = seed) {
  return db.user_tracks_player
    .filter((t) => t.u_id === userId)
    .map(({ player_id }) => {
      const p = byId(db.player, 'player_id', player_id)
      const stats = db.player_stat.filter((s) => s.player_id === player_id)
      const stat = HEADLINE_STATS.map((n) => stats.find((s) => s.stat_name === n)).find(Boolean) ?? stats[0]
      return {
        id: player_id,
        name: p.name,
        team: teamName(db, p.team_id),
        statLabel: stat?.stat_name ?? null,
        statValue: stat ? Number(stat.value) : null,
      }
    })
}

export async function getWelcomeData(db = seed) {
  const leagues = WELCOME_LEAGUES.map((id) => {
    const l = byId(db.league, 'league_id', id)
    return {
      id, name: l.name, sport: byId(db.sport, 'sport_id', l.sport_id).name,
      logo: `/logos/leagues/${id}.png`, abbr: initials(l.name), colors: ['#111111', '#FFFFFF'],
    }
  })
  const results = [...db.game]
    .sort((a, b) => b.game_date.localeCompare(a.game_date))
    .slice(0, WELCOME_RESULTS)
    .map((g) => ({
      id: g.game_id, date: g.game_date,
      home: teamInfo(db, g.home_team_id), away: teamInfo(db, g.away_team_id),
      homeScore: g.home_score, awayScore: g.away_score,
    }))
  const topPlayers = db.player_stat
    .filter((s) => s.stat_name === 'goals')
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((s) => {
      const p = byId(db.player, 'player_id', s.player_id)
      return { id: p.player_id, name: p.name, team: teamName(db, p.team_id), goals: Number(s.value) }
    })
  return { leagues, results, topPlayers }
}
