import sharp from 'sharp';

export type PreprocessOptions = {
    width?: number;
    height?: number;
    grayscale?: boolean;
    normalize?: boolean;
    quality?: number; // 1-100
};

export async function preprocessImage(
    buffer: Buffer,
    opts: PreprocessOptions = { width: 1024, quality: 85, normalize: true }
) {
    let pipeline = sharp(buffer, { failOnError: false }).rotate();
    if (opts.grayscale) pipeline = pipeline.grayscale();
    if (opts.normalize) pipeline = pipeline.normalize();
    if (opts.width) pipeline = pipeline.resize({ width: opts.width });
    if (opts.height) pipeline = pipeline.resize({ height: opts.height });
    const out = await pipeline.jpeg({ quality: opts.quality ?? 85 }).toBuffer();
    return out;
}

export async function assessQuality(buffer: Buffer) {
    const meta = await sharp(buffer).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const tooSmall = width < 400 || height < 400;
    return {
        width, height,
        warnings: [
        ...(tooSmall ? ['baja resolución: intenta acercarte más o más luz'] : []),
        ],
    };
}
