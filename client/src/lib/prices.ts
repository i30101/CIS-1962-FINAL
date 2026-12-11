import type { Link } from './types';

export function formatPrice(price: number | null) {
    return price === null ? '-' : `$${price.toFixed(2)}`;
}

export function bestOffer(links: Link[]) {
    const inStock = links.filter((link) => link.inStock && link.price !== null);
    inStock.sort((a, b) => a.price! - b.price!);
    return inStock[0];
}
