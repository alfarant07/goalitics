// SQL each /api endpoint runs, shown by <ShowQuery>.
// shortcut: copied by hand from server routes, so edit both together; upgrade by having the server send its SQL.
export const QUERIES = {
  teams: `SELECT DISTINCT t.team_id, t.name, t.country, l.league_id, l.name AS league
FROM team t
LEFT JOIN league_entry le ON le.team_id = t.team_id
LEFT JOIN season s ON s.season_id = le.season_id
LEFT JOIN league l ON l.league_id = s.league_id
ORDER BY league, t.name;`,

  player: `SELECT p.*, t.name AS team
FROM player p
JOIN team t ON t.team_id = p.team_id
WHERE p.name LIKE ?;`,

  insertPlayer: `INSERT INTO player (name, team_id)
VALUES (?, ?);`,

  report: `WITH standings AS (
    SELECT l.name AS league, s.year, t.name AS team, le.points,
           RANK() OVER (PARTITION BY s.season_id ORDER BY le.points DESC) AS place
    FROM league_entry le
    JOIN season s ON s.season_id = le.season_id
    JOIN league l ON l.league_id = s.league_id
    JOIN team t ON t.team_id = le.team_id
)
SELECT league, year, team, points
FROM standings
WHERE place = 1
ORDER BY league, year;`,

  league: `SELECT l.*, s.name AS sport
FROM league l
JOIN sport s ON s.sport_id = l.sport_id;`,
}
