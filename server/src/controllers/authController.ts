import type { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService.ts';

const credentialsSchema = z.object({
    email: z.email('Enter a valid email').toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

const phoneSchema = z.object({
    phone: z
        .string()
        .regex(/^\+[1-9]\d{7,14}$/, 'Phone must look like +12155551234')
        .nullable(),
});

async function startSession(res: Response, userId: string) {
    const token = await authService.createSession(userId);
    res.cookie('session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: authService.SESSION_MS,
    });
}

export async function register(req: Request, res: Response) {
    const { email, password } = credentialsSchema.parse(req.body);
    if (await authService.findUserByEmail(email)) {
        res.status(409).json({ error: 'An account with that email exists' });
        return;
    }
    const user = await authService.createUser(email, password);
    await startSession(res, user.id);
    res.status(201).json({ id: user.id, email: user.email, phone: null });
}

export async function login(req: Request, res: Response) {
    const { email, password } = credentialsSchema.parse(req.body);
    const user = await authService.findUserByEmail(email);
    if (
        !user ||
        !(await authService.checkPassword(password, user.passwordHash))
    ) {
        res.status(401).json({ error: 'Wrong email or password' });
        return;
    }
    await startSession(res, user.id);
    res.json({ id: user.id, email: user.email, phone: user.phone });
}

export async function logout(req: Request, res: Response) {
    if (req.cookies.session) {
        await authService.deleteSession(req.cookies.session);
    }
    res.clearCookie('session');
    res.status(204).end();
}

export async function me(req: Request, res: Response) {
    res.json(await authService.getUser(req.userId!));
}

export async function updateMe(req: Request, res: Response) {
    const { phone } = phoneSchema.parse(req.body);
    res.json(await authService.updatePhone(req.userId!, phone));
}
