import { Router } from 'express';
import multer from 'multer';
import { preprocessImage, assessQuality } from '../services/image.service';
import { runOCR } from '../services/ocr.service';
import { identifyCurrency } from '../services/currency.service';
import { describeScene } from '../services/scene.service';
import { AppError } from '../common/errors';

const r = Router();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });

function requireImage(req: any) {
    if (!req.file || !req.file.buffer) throw new AppError('image requerida', 400);
    return req.file.buffer as Buffer;
}

r.post('/images/ocr', upload.single('image'), async (req, res) => {
    try {
        console.log('[REST] POST /images/ocr', {
            lang: req.body.lang,
            layout: req.body.layout,
            file: req.file?.originalname,
            size: req.file?.size
        });
        const buf = requireImage(req);
        const pre = await preprocessImage(buf, { width: 1280, normalize: true });
        const quality = await assessQuality(pre);
        const out = await runOCR(pre, { lang: req.body.lang, layout: req.body.layout === 'true' });
        res.json({ quality, ...out });
    } catch (e: any) {
        console.error('[REST][ERROR] /images/ocr', e);
        res.status(e.status || 500).json({ error: e.message || 'error' });
    }
});

r.post('/images/currency', upload.single('image'), async (req, res) => {
    try {
        console.log('[REST] POST /images/currency', {
            region: req.body.region,
            file: req.file?.originalname,
            size: req.file?.size
        });
        const buf = requireImage(req);
        const pre = await preprocessImage(buf, { width: 1024 });
        const out = await identifyCurrency(pre, { region: (req.body.region || 'US') as any });
        res.json(out);
    } catch (e: any) {
        console.error('[REST][ERROR] /images/currency', e);
        res.status(e.status || 500).json({ error: e.message || 'error' });
    }
});

r.post('/images/describe', upload.single('image'), async (req, res) => {
    try {
        console.log('[REST] POST /images/describe', {
            lang: req.body.lang,
            mode: req.body.mode,
            file: req.file?.originalname,
            size: req.file?.size
        });
        const buf = requireImage(req);
        const pre = await preprocessImage(buf, { width: 1024, normalize: true });
        const out = await describeScene(pre, { lang: req.body.lang, mode: req.body.mode });
        res.json(out);
    } catch (e: any) {
        console.error('[REST][ERROR] /images/describe', e);
        res.status(e.status || 500).json({ error: e.message || 'error' });
    }
});

export default r;
