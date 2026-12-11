import type { Request, Response, NextFunction } from 'express';
import { getSession } from '../services/authService.ts';

export async function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const token = req.cookies.session;
    const session = token ? await getSession(token) : null;
    if (!session) {
        res.status(401).json({ error: 'Not logged in' });
        return;
    }
    req.userId = session.userId;
    next();
}

export function requireCronSecret(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    next();
}
