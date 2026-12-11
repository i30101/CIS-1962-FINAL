import type { Request, Response } from 'express';
import * as alertService from '../services/alertService.ts';

export async function listAlerts(req: Request, res: Response) {
    res.json(await alertService.listAlerts(req.userId!));
}

export async function deleteAlert(req: Request<{ id: string }>, res: Response) {
    if (!(await alertService.deleteAlert(req.userId!, req.params.id))) {
        res.status(404).json({ error: 'Alert not found' });
        return;
    }
    res.status(204).end();
}
