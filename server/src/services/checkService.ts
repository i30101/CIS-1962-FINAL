import prisma from '../db.ts';
import type { Link, Rule } from '../generated/prisma/client.ts';
import { extractProduct } from '../extractors/index.ts';
import type { Product } from '../extractors/shared.ts';
import { createAlert } from './alertService.ts';
import { sendSms } from './smsService.ts';

type State = { price: number | null; inStock: boolean | null };

function matches(rule: Rule, { price, inStock }: State) {
    if (price === null) {
        return false;
    }
    const stockOk = !rule.needInStock || inStock === true;
    const priceOk = rule.maxPrice === null || price <= rule.maxPrice;
    return stockOk && priceOk;
}

function alertMessage(itemName: string, vendor: string, product: Product) {
    const stock = product.inStock ? 'in stock' : 'out of stock';
    return `${itemName} is ${stock} at ${vendor} for $${product.price.toFixed(2)}`;
}

async function sendAlert(
    rule: Rule,
    userId: string,
    phone: string | null,
    message: string,
) {
    await createAlert(userId, rule.itemId, message);
    if (rule.sendSms && phone) {
        await sendSms(phone, `Price Tracker: ${message}`);
    }
}

async function applyRules(link: Link, product: Product) {
    const item = await prisma.item.findUniqueOrThrow({
        where: { id: link.itemId },
        include: { rules: true, user: true },
    });
    const message = alertMessage(item.name, link.vendor, product);

    for (const rule of item.rules) {
        // link still holds the previous check, so this only fires when the
        // link starts matching, not on every check while it keeps matching
        if (matches(rule, product) && !matches(rule, link)) {
            await sendAlert(rule, item.userId, item.user.phone, message);
        }
    }
}

// A new or edited rule won't see a transition until prices change, so check
// it against the current prices right away.
export async function alertIfMatching(rule: Rule) {
    const item = await prisma.item.findUniqueOrThrow({
        where: { id: rule.itemId },
        include: { links: true, user: true },
    });
    const best = item.links
        .filter((link) => matches(rule, link))
        .sort((a, b) => a.price! - b.price!)[0];
    if (best) {
        const product = { price: best.price!, inStock: best.inStock! };
        const message = alertMessage(item.name, best.vendor, product);
        await sendAlert(rule, item.userId, item.user.phone, message);
    }
}

export async function checkLink(link: Link) {
    let product: Product | null;
    try {
        product = await extractProduct(link.url);
    } catch (err) {
        console.error(`Check failed for ${link.url}:`, err);
        return prisma.link.update({
            where: { id: link.id },
            data: { status: 'error', lastCheckedAt: new Date() },
        });
    }

    if (!product) {
        return prisma.link.update({
            where: { id: link.id },
            data: { status: 'unsupported', lastCheckedAt: new Date() },
        });
    }

    await applyRules(link, product);
    await prisma.snapshot.create({ data: { linkId: link.id, ...product } });
    return prisma.link.update({
        where: { id: link.id },
        data: { status: 'ok', ...product, lastCheckedAt: new Date() },
    });
}

export async function checkItem(itemId: string) {
    const links = await prisma.link.findMany({ where: { itemId } });
    for (const link of links) {
        await checkLink(link);
    }
}

export async function checkAll() {
    const links = await prisma.link.findMany({
        where: { status: { not: 'unsupported' } },
    });
    for (const link of links) {
        await checkLink(link);
    }
    return links.length;
}
