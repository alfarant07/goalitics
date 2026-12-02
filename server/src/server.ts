import express from 'express'
import {db} from './db.js'
import leagueRoutes from './routes/leagues.js'
import playerRoutes from './routes/player.js'

const app = express();
const PORT  = process.env.PORT || 5001;

app.use(express.json());

app.get('/api/teams', async (req, res) => {
    const [rows] = await db.query(`
        SELECT DISTINCT t.team_id, t.name, t.country, l.league_id, l.name AS league
        FROM team t
        LEFT JOIN league_entry le ON le.team_id = t.team_id
        LEFT JOIN season s ON s.season_id = le.season_id
        LEFT JOIN league l ON l.league_id = s.league_id
        ORDER BY league, t.name`);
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

app.use("/api",leagueRoutes);
app.use("/api",playerRoutes);

app.get("/", (req, res) => {
  res.send("Server is running :)");
});