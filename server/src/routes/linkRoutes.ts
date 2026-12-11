import { Router } from 'express';
import { deleteLink } from '../controllers/linkController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.delete('/:id', requireAuth, deleteLink);

export default router;
