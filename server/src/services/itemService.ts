import prisma from '../db.ts';

export function listItems(userId: string) {
    return prisma.item.findMany({
        where: { userId },
        include: { links: true },
        orderBy: { createdAt: 'desc' },
    });
}

export function getItem(userId: string, id: string) {
    return prisma.item.findFirst({
        where: { id, userId },
        include: { links: { orderBy: { vendor: 'asc' } }, rules: true },
    });
}

export function createItem(userId: string, name: string) {
    return prisma.item.create({ data: { userId, name } });
}

export function renameItem(id: string, name: string) {
    return prisma.item.update({ where: { id }, data: { name } });
}

export function deleteItem(id: string) {
    return prisma.item.delete({ where: { id } });
}

export function getHistory(itemId: string) {
    return prisma.snapshot.findMany({
        where: { link: { itemId } },
        orderBy: { checkedAt: 'asc' },
        select: { linkId: true, price: true, inStock: true, checkedAt: true },
    });
}
