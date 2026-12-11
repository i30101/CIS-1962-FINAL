import prisma from '../db.ts';

export type RuleInput = {
    maxPrice: number | null;
    needInStock: boolean;
    sendSms: boolean;
};

export function getRule(userId: string, id: string) {
    return prisma.rule.findFirst({ where: { id, item: { userId } } });
}

export function createRule(itemId: string, rule: RuleInput) {
    return prisma.rule.create({ data: { itemId, ...rule } });
}

export function updateRule(id: string, rule: RuleInput) {
    return prisma.rule.update({ where: { id }, data: rule });
}

export function deleteRule(id: string) {
    return prisma.rule.delete({ where: { id } });
}
