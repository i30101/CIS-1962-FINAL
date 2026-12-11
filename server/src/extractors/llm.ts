import { GoogleGenAI } from '@google/genai';
import * as cheerio from 'cheerio';
import type { CheerioAPI } from 'cheerio';
import { z } from 'zod';
import prisma from '../db.ts';
import type { Product } from './shared.ts';

type Selectors = { priceSelector: string; stockSelector: string };

const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    : null;

const extractionSchema = z.object({
    found: z.boolean(),
    price: z.number(),
    inStock: z.boolean(),
    priceSelector: z.string(),
    stockSelector: z.string(),
});

const PROMPT = `Below is the HTML of a product page from an online store.
Find the current price of the product in US dollars and whether it can be bought right now.
Also give a CSS selector for the element whose text is the price, and a CSS selector for the add to cart button (or the element that shows availability if there is no button).
The selectors will be reused on other product pages from the same store, so avoid ids or classes that are specific to this one product.
If this is not a product page, set found to false.`;

function parsePrice(text: string) {
    const match = text.replace(/,/g, '').match(/\d+(\.\d+)?/);
    return match ? Number(match[0]) : null;
}

function readWithSelectors($: CheerioAPI, selectors: Selectors) {
    try {
        const price = parsePrice($(selectors.priceSelector).first().text());
        const stock = $(selectors.stockSelector).first();
        if (!price || stock.length === 0) {
            return null;
        }
        const soldOut =
            stock.is('[disabled]') ||
            /sold out|out of stock|unavailable|notify me/i.test(stock.text());
        return { price, inStock: !soldOut };
    } catch {
        return null;
    }
}

// Strip the page down to markup + id/class so it fits in the prompt and the
// model can still write selectors against it.
function cleanHtml(html: string) {
    const $ = cheerio.load(html);
    $('head, script, style, noscript, svg, iframe, link, meta').remove();
    $('*').each((_i, el) => {
        for (const name of Object.keys($(el).attr() ?? {})) {
            if (!['id', 'class', 'disabled'].includes(name)) {
                $(el).removeAttr(name);
            }
        }
    });
    return ($('body').html() ?? '').replace(/\s+/g, ' ');
}

export async function fromLlm(
    host: string,
    html: string,
): Promise<Product | null> {
    const $ = cheerio.load(html);
    const saved = await prisma.siteSelector.findUnique({ where: { host } });
    if (saved) {
        const product = readWithSelectors($, saved);
        if (product) {
            return product;
        }
    }
    if (!ai) {
        return null;
    }

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `${PROMPT}\n\n${cleanHtml(html)}`,
        config: {
            responseMimeType: 'application/json',
            responseJsonSchema: z.toJSONSchema(extractionSchema),
        },
    });
    const result = extractionSchema.parse(JSON.parse(response.text ?? '{}'));
    if (!result.found) {
        return null;
    }

    // Only keep the selectors if they actually reproduce the model's answer.
    const { priceSelector, stockSelector } = result;
    if (readWithSelectors($, result)?.price === result.price) {
        await prisma.siteSelector.upsert({
            where: { host },
            create: { host, priceSelector, stockSelector },
            update: { priceSelector, stockSelector },
        });
    }
    return { price: result.price, inStock: result.inStock };
}
