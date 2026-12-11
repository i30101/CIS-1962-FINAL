import { Router } from 'express';
import {
    listItems,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    getHistory,
    checkNow,
} from '../controllers/itemController.ts';
import { createLink } from '../controllers/linkController.ts';
import { createRule } from '../controllers/ruleController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get('/', listItems);
router.post('/', createItem);
router.get('/:id', getItem);
router.patch('/:id', updateItem);
router.delete('/:id', deleteItem);
router.get('/:id/history', getHistory);
router.post('/:id/check', checkNow);
router.post('/:id/links', createLink);
router.post('/:id/rules', createRule);

export default router;
