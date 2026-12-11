import * as cheerio from 'cheerio';
import { fromShopify } from './shopify.ts';
import { fromSchemaOrg } from './schemaOrg.ts';
import { fromLlm } from './llm.ts';
import { HEADERS } from './shared.ts';
import type { Product } from './shared.ts';

// Statuses that usually mean the site is blocking us rather than broken.
const BLOCKED_STATUSES = [401, 403, 429, 503];

export async function extractProduct(url: string): Promise<Product | null> {
    const page = new URL(url);

    const shopify = await fromShopify(page);
    if (shopify) {
        return shopify;
    }

    const res = await fetch(page, {
        headers: HEADERS,
        signal: AbortSignal.timeout(15000),
    });
    if (BLOCKED_STATUSES.includes(res.status)) {
        return null;
    }
    if (!res.ok) {
        throw new Error(`Page returned status ${res.status}`);
    }

    const html = await res.text();
    if (/cf-chl|captcha-delivery|<title>Access Denied/i.test(html)) {
        return null;
    }

    return fromSchemaOrg(cheerio.load(html)) ?? fromLlm(page.hostname, html);
}
