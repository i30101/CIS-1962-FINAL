import { Router } from 'express';
import { runChecks } from '../controllers/checkController.ts';
import { requireCronSecret } from '../middleware/auth.ts';

const router = Router();

router.post('/run', requireCronSecret, runChecks);

export default router;
