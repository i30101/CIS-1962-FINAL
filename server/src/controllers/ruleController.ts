import type { Request, Response } from 'express';
import { z } from 'zod';
import * as ruleService from '../services/ruleService.ts';
import { getItem } from '../services/itemService.ts';
import { alertIfMatching } from '../services/checkService.ts';

type Params = { id: string };

const ruleSchema = z
    .object({
        maxPrice: z.number().positive('Max price must be positive').nullable(),
        needInStock: z.boolean(),
        sendSms: z.boolean(),
    })
    .refine(
        (rule) => rule.maxPrice !== null || rule.needInStock,
        'A rule needs a max price or an in stock condition',
    );

export async function createRule(req: Request<Params>, res: Response) {
    const rule = ruleSchema.parse(req.body);
    const item = await getItem(req.userId!, req.params.id);
    if (!item) {
        res.status(404).json({ error: 'Item not found' });
        return;
    }
    const created = await ruleService.createRule(item.id, rule);
    await alertIfMatching(created);
    res.status(201).json(created);
}

export async function updateRule(req: Request<Params>, res: Response) {
    const data = ruleSchema.parse(req.body);
    const rule = await ruleService.getRule(req.userId!, req.params.id);
    if (!rule) {
        res.status(404).json({ error: 'Rule not found' });
        return;
    }
    const updated = await ruleService.updateRule(rule.id, data);
    await alertIfMatching(updated);
    res.json(updated);
}

export async function deleteRule(req: Request<Params>, res: Response) {
    const rule = await ruleService.getRule(req.userId!, req.params.id);
    if (!rule) {
        res.status(404).json({ error: 'Rule not found' });
        return;
    }
    await ruleService.deleteRule(rule.id);
    res.status(204).end();
}
