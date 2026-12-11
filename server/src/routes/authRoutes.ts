import { Router } from 'express';
import {
    register,
    login,
    logout,
    me,
    updateMe,
} from '../controllers/authController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.patch('/me', requireAuth, updateMe);

export default router;
