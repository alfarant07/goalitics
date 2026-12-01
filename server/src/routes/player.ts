import {db} from '../db.js';
import {Router} from 'express';

const router = Router();

router.get("/player", async (req,res)=>{
    const result = await db.query(
        'SELECT p.*, t.name AS team FROM player p JOIN team t ON t.team_id = p.team_id WHERE p.name LIKE ?',
        [`%${req.query.name ?? ''}%`]
    );
    res.json(result[0]);
})
export default router;


