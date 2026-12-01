import {db} from '../db.js';
import {Router} from 'express';

const router = Router();

router.get("/player", async (req,res)=>{
    const result = await db.query('SELECT * FROM player');
    res.json(result[0]);
})
export default router;


