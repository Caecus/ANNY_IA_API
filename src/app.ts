import express from 'express';
import cors from 'cors';
import routes from './http/routes';

const app = express();
app.use(cors());
app.use(express.json());
app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/v1', routes);

export default app;
