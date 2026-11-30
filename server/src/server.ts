import express from 'express'
import mysql from 'mysql2/promise'

const app = express();
const PORT  = process.env.PORT || 5000;
const db = mysql.createPool({ host: 'localhost', user: 'root', database: 'sports_app' });

app.get('/api/teams', async (req, res) => {
    const [rows] = await db.query('SELECT team_id, name, country FROM team ORDER BY name');
    res.json(rows);
});

app.listen(PORT,()=>{
    console.log(`Server running on ${PORT}`);
});

app.get("/",(req,res)=>{
res.send("Server is running :)");
});