import prisma from '../db.ts';

export function getLink(userId: string, id: string) {
    return prisma.link.findFirst({ where: { id, item: { userId } } });
}

export function createLink(itemId: string, url: string) {
    const vendor = new URL(url).hostname.replace(/^www\./, '');
    return prisma.link.create({ data: { itemId, url, vendor } });
}

export function deleteLink(id: string) {
    return prisma.link.delete({ where: { id } });
}
