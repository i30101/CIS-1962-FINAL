import type { Request, Response } from 'express';
import { z } from 'zod';
import * as itemService from '../services/itemService.ts';
import { checkItem } from '../services/checkService.ts';

type Params = { id: string };

const itemSchema = z.object({
    name: z.string().trim().min(1, 'Name is required').max(100),
});

export async function listItems(req: Request, res: Response) {
    res.json(await itemService.listItems(req.userId!));
}

export async function getItem(req: Request<Params>, res: Response) {
    const item = await itemService.getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    res.json(item);
}

export async function createItem(req: Request, res: Response) {
    const { name } = itemSchema.parse(req.body);
    res.status(201).json(await itemService.createItem(req.userId!, name));
}

export async function updateItem(req: Request<Params>, res: Response) {
    const { name } = itemSchema.parse(req.body);
    const item = await itemService.getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    res.json(await itemService.renameItem(item.id, name));
}

export async function deleteItem(req: Request<Params>, res: Response) {
    const item = await itemService.getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    await itemService.deleteItem(item.id);
    res.status(204).end();
}

export async function getHistory(req: Request<Params>, res: Response) {
    const item = await itemService.getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    res.json(await itemService.getHistory(item.id));
}

export async function checkNow(req: Request<Params>, res: Response) {
    const item = await itemService.getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    await checkItem(item.id);
    res.json(await itemService.getItem(req.userId!, item.id));
}
