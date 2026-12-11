import { Router } from 'express';
import { listAlerts, deleteAlert } from '../controllers/alertController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get('/', listAlerts);
router.delete('/:id', deleteAlert);

export default router;
