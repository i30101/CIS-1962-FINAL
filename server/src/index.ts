import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { ZodError } from 'zod';
import authRoutes from './routes/authRoutes.ts';
import itemRoutes from './routes/itemRoutes.ts';
import linkRoutes from './routes/linkRoutes.ts';
import ruleRoutes from './routes/ruleRoutes.ts';
import alertRoutes from './routes/alertRoutes.ts';
import checkRoutes from './routes/checkRoutes.ts';

const app = express();
const PORT = process.env.PORT || 3100;

app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/links', linkRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/checks', checkRoutes);

app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
        res.status(400).json({ error: err.issues[0]?.message });
        return;
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
