import prisma from '../db.ts';

export function listAlerts(userId: string) {
    return prisma.alert.findMany({
        where: { userId },
        include: { item: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
}

export function createAlert(userId: string, itemId: string, message: string) {
    return prisma.alert.create({ data: { userId, itemId, message } });
}

export async function deleteAlert(userId: string, id: string) {
    const { count } = await prisma.alert.deleteMany({ where: { id, userId } });
    return count > 0;
}
