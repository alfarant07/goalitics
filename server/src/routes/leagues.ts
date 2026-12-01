import {Router} from 'express';
import {db} from '../db.js';

const router = Router();

router.get("/league", async (req,res)=>{
    const result = await db.query('SELECT l.*, s.name AS sport FROM league l JOIN sport s ON s.sport_id = l.sport_id');
    res.json(result[0]);
})
export default router;