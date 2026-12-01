import express from 'express'
import mysql from 'mysql2/promise'

const app = express();
const PORT  = process.env.PORT || 5000;
const db = mysql.createPool({ host: 'localhost', user: 'root', database: 'sports_app' });

app.get('/api/teams', async (req, res) => {
    const [rows] = await db.query('SELECT team_id, name, country FROM team ORDER BY name');
    res.json(rows);
});

app.get('/api/report', async (req, res) => {
    const [rows] = await db.query(`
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
        ORDER BY league, year`);
    res.json(rows);
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});

app.get("/", (req, res) => {
  res.send("Server is running :)");
});