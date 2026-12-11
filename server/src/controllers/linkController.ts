import type { Request, Response } from 'express';
import { z } from 'zod';
import * as linkService from '../services/linkService.ts';
import { getItem } from '../services/itemService.ts';
import { checkLink } from '../services/checkService.ts';

type Params = { id: string };

const linkSchema = z.object({
    url: z
        .url({ protocol: /^https?$/, error: 'Enter a valid product link' })
        // don't let users make the server fetch its own network
        .refine(
            (url) =>
                !/^(localhost|127\.|10\.|192\.168\.)/.test(
                    new URL(url).hostname,
                ),
            'That address is not allowed',
        ),
});

export async function createLink(req: Request<Params>, res: Response) {
    const { url } = linkSchema.parse(req.body);
    const item = await getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    if (item.links.length >= 8) {
        res.status(400).json({ error: 'An item can have at most 8 stores' });
        return;
    }
    const link = await linkService.createLink(item.id, url);
    res.status(201).json(await checkLink(link));
}

export async function deleteLink(req: Request<Params>, res: Response) {
    const link = await linkService.getLink(req.userId!, req.params.id);
    if (!link) {
        res.status(404).json({ error: 'Link not found' });
        return;
    }
    await linkService.deleteLink(link.id);
    res.status(204).end();
}
