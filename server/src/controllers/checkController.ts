import type { Request, Response } from 'express';
import { checkAll } from '../services/checkService.ts';

export async function runChecks(_req: Request, res: Response) {
    const checked = await checkAll();
    res.json({ checked });
}
