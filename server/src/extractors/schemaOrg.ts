import type { CheerioAPI } from 'cheerio';
import type { Product } from './shared.ts';

function findProduct(data: any): any {
    if (Array.isArray(data)) {
        for (const entry of data) {
            const product = findProduct(entry);
            if (product) {
                return product;
            }
        }
        return null;
    }
    if (!data || typeof data !== 'object') {
        return null;
    }
    const types = [data['@type']].flat();
    if (types.includes('Product') || types.includes('ProductGroup')) {
        return data;
    }
    return findProduct(data['@graph']);
}

function getOffers(product: any): any[] {
    const offers = product.offers
        ? [product.offers].flat()
        : [product.hasVariant ?? []].flat().flatMap((v: any) => v.offers ?? []);
    return offers.flatMap((offer: any) =>
        offer.offers ? [offer.offers].flat() : [offer],
    );
}

export function fromSchemaOrg($: CheerioAPI): Product | null {
    for (const script of $('script[type="application/ld+json"]')) {
        let data;
        try {
            data = JSON.parse($(script).text());
        } catch {
            continue;
        }
        const product = findProduct(data);
        if (!product) {
            continue;
        }

        const offers = getOffers(product)
            .map((offer) => ({
                price: Number(offer.price ?? offer.lowPrice),
                inStock: /InStock|LimitedAvailability/.test(
                    String(offer.availability),
                ),
            }))
            .filter((offer) => offer.price > 0);
        if (offers.length === 0) {
            continue;
        }

        // Prefer the cheapest offer you can actually buy.
        const inStock = offers.filter((offer) => offer.inStock);
        const pool = inStock.length > 0 ? inStock : offers;
        return {
            price: Math.min(...pool.map((offer) => offer.price)),
            inStock: inStock.length > 0,
        };
    }
    return null;
}
