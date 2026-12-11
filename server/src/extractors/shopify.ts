import { HEADERS } from './shared.ts';
import type { Product } from './shared.ts';

type Variant = { id: number; price: number; available: boolean };
type SearchResult = { handle: string; price_min: string; available: boolean };

async function getJson(url: string) {
    const res = await fetch(url, {
        headers: HEADERS,
        signal: AbortSignal.timeout(15000),
    });
    return res.ok ? res.json().catch(() => null) : null;
}

function fromVariants(variants: Variant[], variantId: string | null) {
    const chosen = variantId
        ? variants.filter((v) => String(v.id) === variantId)
        : variants;
    const available = chosen.filter((v) => v.available);
    const pool = available.length > 0 ? available : chosen;
    if (pool.length === 0) {
        return null;
    }
    return {
        price: Math.min(...pool.map((v) => v.price)) / 100,
        inStock: available.length > 0,
    };
}

export async function fromShopify(page: URL): Promise<Product | null> {
    const handle = page.pathname.match(/\/products\/([^/]+)/)?.[1];
    if (!handle) {
        return null;
    }

    const product = await getJson(`${page.origin}/products/${handle}.js`);
    if (product?.variants) {
        return fromVariants(product.variants, page.searchParams.get('variant'));
    }

    // Some stores rate limit /products/*.js, but search still returns the
    // price and availability (not per variant though).
    const search = await getJson(
        `${page.origin}/search/suggest.json?q=${handle}&resources[type]=product&resources[limit]=10`,
    );
    const results: SearchResult[] = search?.resources?.results?.products ?? [];
    const match = results.find((result) => result.handle === handle);
    return match
        ? { price: Number(match.price_min), inStock: match.available }
        : null;
}
