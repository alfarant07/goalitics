import {Router} from 'express';
import {db} from '../db.js';

const router = Router();

router.get("/league", async (req,res)=>{
    const result = await db.query('SELECT l.* FROM league l');
    res.json(result[0]);
})
export default router;