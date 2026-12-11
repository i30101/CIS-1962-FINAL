import { Router } from 'express';
import { updateRule, deleteRule } from '../controllers/ruleController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.patch('/:id', updateRule);
router.delete('/:id', deleteRule);

export default router;
