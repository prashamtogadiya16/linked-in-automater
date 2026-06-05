import { Router } from 'express';
import { runAgent, getHistory, cronTrigger } from '../controllers/agent.controller';

const router = Router();

// POST /api/agent/run
router.post('/run', runAgent);

// GET /api/agent/history
router.get('/history', getHistory);

// POST /api/agent/cron
router.post('/cron', cronTrigger);

export default router;
