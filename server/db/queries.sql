-- (join 3+ tables) What sport has the most teams from the USA
SELECT sp.name AS sport, COUNT(DISTINCT t.team_id) AS usa_teams
FROM sport sp
JOIN league l ON l.sport_id = sp.sport_id
JOIN season s ON s.league_id = l.league_id
JOIN league_entry le ON le.season_id = s.season_id
JOIN team t ON t.team_id = le.team_id
WHERE t.country = 'USA'
GROUP BY sp.sport_id, sp.name
ORDER BY usa_teams DESC;

-- (group by having) which league seasons have at least 4 games
SELECT l.name AS league, s.year, COUNT(g.game_id) AS games_played
FROM game g
JOIN season s ON s.season_id = g.season_id
JOIN league l ON l.league_id = s.league_id
GROUP BY s.season_id, l.name, s.year
HAVING COUNT(g.game_id) >= 4
ORDER BY games_played DESC;

-- (window function partition by) rank each team's players by goals
SELECT t.name AS team, p.name AS player, ps.value AS goals,
       RANK() OVER (PARTITION BY t.team_id ORDER BY ps.value DESC) AS team_rank
FROM player_stat ps
JOIN player p ON p.player_id = ps.player_id
JOIN team t ON t.team_id = p.team_id
WHERE ps.stat_name = 'goals'
ORDER BY t.name, team_rank;

-- (insert/update/delete) insert a new favorite team for a user
INSERT INTO user_tracks_team (u_id, team_id)
VALUES (5, 25);
SELECT u.username, t.name AS favorite_team
FROM app_user u
JOIN user_tracks_team ut ON ut.u_id = u.u_id
JOIN team t ON t.team_id = ut.team_id
WHERE u.u_id = 5
ORDER BY t.name;

-- top team in each league season
WITH standings AS (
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
ORDER BY league, year;

-- players with no stats on teams that users follow
SELECT p.name AS player, t.name AS team
FROM player p
JOIN team t ON t.team_id = p.team_id
LEFT JOIN player_stat ps ON ps.player_id = p.player_id
WHERE ps.player_id IS NULL
  AND p.team_id IN (SELECT team_id FROM user_tracks_team);

-- view of games with team and league names
CREATE OR REPLACE VIEW game_details AS
SELECT g.game_id, l.name AS league, s.year, g.game_date,
       h.name AS home_team, a.name AS away_team,
       g.home_score, g.away_score
FROM game g
JOIN season s ON s.season_id = g.season_id
JOIN league l ON l.league_id = s.league_id
JOIN team h ON h.team_id = g.home_team_id
JOIN team a ON a.team_id = g.away_team_id;

-- teams with at least 2 home games, using the view
SELECT home_team, COUNT(*) AS home_games
FROM game_details
GROUP BY home_team
HAVING COUNT(*) >= 2
ORDER BY home_games DESC;

-- add a game and update points together
START TRANSACTION;
INSERT INTO game (season_id, game_date, home_team_id, away_team_id, home_score, away_score)
VALUES (3, '2024-04-23', 2, 4, 5, 0);
UPDATE league_entry SET points = points + 3
WHERE season_id = 3 AND team_id = 2;
COMMIT;

SELECT * FROM game_details WHERE home_team = 'Arsenal';