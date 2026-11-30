import { login, getTrackedTeams, getTrackedPlayers, getWelcomeData } from './api'

test('login accepts seed user with password123', async () => {
  expect(await login('alex_smith', 'password123')).toEqual({ id: 1, username: 'alex_smith' })
})

test('login rejects wrong password and unknown user', async () => {
  await expect(login('alex_smith', 'nope')).rejects.toThrow('Invalid username or password')
  await expect(login('ghost', 'password123')).rejects.toThrow('Invalid username or password')
})

test('tracked teams for alex_smith', async () => {
  const [city, celtics] = await getTrackedTeams(1)
  expect(city).toMatchObject({
    name: 'Manchester City', league: 'Premier League', position: 1, value: 91, unit: 'PTS',
    lastResult: 'Manchester City 0–0 Arsenal', logo: '/logos/1.png', abbr: 'MCI',
  })
  expect(celtics).toMatchObject({
    name: 'Boston Celtics', league: 'NBA', position: 1, value: 64, unit: 'WINS',
    lastResult: 'Boston Celtics 140–88 Golden State Warriors',
  })
})

test('team with entry but no games has null lastResult', async () => {
  const [yankees] = await getTrackedTeams(14) // liam_c tracks team 19
  expect(yankees).toMatchObject({ value: 82, unit: 'WINS', lastResult: null })
})

test('team with no league entry has null league/position/value', async () => {
  const db = { ...(await import('./seed')), user_tracks_team: [{ u_id: 1, team_id: 1 }], league_entry: [] }
  const [city] = await getTrackedTeams(1, db)
  expect(city).toMatchObject({ league: null, position: null, value: null })
})

test('user with no tracked teams gets []', async () => {
  expect(await getTrackedTeams(99)).toEqual([])
})

test('tracked players use headline stat', async () => {
  expect(await getTrackedPlayers(1)).toEqual([
    { id: 1, name: 'Erling Haaland', team: 'Manchester City', statLabel: 'goals', statValue: 27 },
    { id: 21, name: 'Jayson Tatum', team: 'Boston Celtics', statLabel: 'ppg', statValue: 26.9 },
  ])
})

test('welcome data', async () => {
  const w = await getWelcomeData()
  expect(w.leagues.map((l) => l.name)).toEqual(['Premier League', 'NBA', 'NFL'])
  expect(w.leagues[0]).toMatchObject({ logo: '/logos/leagues/1.png', abbr: 'PL' })
  expect(w.results).toHaveLength(6)
  expect(w.results.map((r) => r.date)).toEqual(['2024-04-21', '2024-04-09', '2024-03-31', '2024-03-30', '2024-03-10', '2024-03-03'])
  expect(w.results[0]).toMatchObject({
    date: '2024-04-21', homeScore: 3, awayScore: 2,
    home: { name: 'Real Madrid', logo: '/logos/5.png', abbr: 'RMA' },
    away: { name: 'Barcelona', logo: '/logos/6.png', abbr: 'BAR' },
  })
  expect(w.topPlayers.map((p) => [p.name, p.goals])).toEqual([['Harry Kane', 36], ['Erling Haaland', 27], ['Lautaro Martinez', 24]])
})
