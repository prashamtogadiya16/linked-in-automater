import { Router } from 'express';
import { linkedinCallback } from '../controllers/auth.controller';

const router = Router();

// GET /api/auth/linkedin/callback
router.get('/linkedin/callback', linkedinCallback);

export default router;
