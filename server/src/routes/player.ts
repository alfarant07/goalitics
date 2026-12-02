import {db} from '../db.js';
import {Router} from 'express';
import type {ResultSetHeader} from 'mysql2';

const router = Router();

router.get("/player", async (req,res)=>{
    const result = await db.query(
        'SELECT p.*, t.name AS team FROM player p JOIN team t ON t.team_id = p.team_id WHERE p.name LIKE ?',
        [`%${req.query.name ?? ''}%`]
    );
    res.json(result[0]);
});

router.post("/player", async (req, res) => {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const name = rawName.length > 0 ? rawName : null;
    const team_id = req.body?.team_id ?? null;

    try {
        const [result] = await db.query<ResultSetHeader>(
            'INSERT INTO player (name, team_id) VALUES (?, ?)',
            [name, team_id]
        );
        res.status(201).json({ player_id: result.insertId, name, team_id });
    } catch (err: unknown) {
        const dbErr = err as { sqlMessage?: string; message?: string };
        res.status(400).json({ error: dbErr.sqlMessage || dbErr.message || 'Database error' });
    }
});

export default router;


