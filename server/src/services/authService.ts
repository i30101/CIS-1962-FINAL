import crypto from 'crypto';
import bcrypt from 'bcrypt';
import prisma from '../db.ts';

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export function findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
}

export function getUser(id: string) {
    return prisma.user.findUnique({
        where: { id },
        select: { id: true, email: true, phone: true },
    });
}

export async function createUser(email: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    return prisma.user.create({ data: { email, passwordHash } });
}

export function checkPassword(password: string, passwordHash: string) {
    return bcrypt.compare(password, passwordHash);
}

export function updatePhone(id: string, phone: string | null) {
    return prisma.user.update({
        where: { id },
        data: { phone },
        select: { id: true, email: true, phone: true },
    });
}

export async function createSession(userId: string) {
    const id = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_MS);
    await prisma.session.create({ data: { id, userId, expiresAt } });
    return id;
}

export async function getSession(id: string) {
    const session = await prisma.session.findUnique({ where: { id } });
    if (!session || session.expiresAt < new Date()) {
        return null;
    }
    return session;
}

export async function deleteSession(id: string) {
    await prisma.session.deleteMany({ where: { id } });
}
