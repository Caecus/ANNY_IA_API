import { pipeline, RawImage, env } from '@xenova/transformers';
import { Jimp } from 'jimp';
import { join } from 'path';

// Deshabilitar Sharp en Transformers.js
env.allowLocalModels = false;
env.useBrowserCache = false;

let captioner: any = null;

async function getCaptioner() {
    if (!captioner) {
        console.log('🔄 Cargando modelo local de Transformers.js...');
        captioner = await pipeline('image-to-text', 'Xenova/vit-gpt2-image-captioning');
        console.log('✅ Modelo cargado');
    }
    return captioner;
}

export async function describeScene(
    buffer: Buffer,
    opts: { lang?: string; mode?: 'general' | 'seguridad' | 'interior' | 'exterior' }
) {
    try {
        const model = await getCaptioner();
        
        console.log('🔍 Procesando imagen con Transformers.js local');
        console.log('📊 Tamaño del buffer:', buffer.length, 'bytes');
        
        console.log('🖼️ Cargando imagen con Jimp...');
        const image = await Jimp.read(buffer);
        console.log('📊 Imagen cargada:', image.bitmap.width, 'x', image.bitmap.height);
        
        console.log('🔄 Convirtiendo a RawImage...');
        const rawImage = new RawImage(
            new Uint8ClampedArray(image.bitmap.data),
            image.bitmap.width,
            image.bitmap.height,
            4
        );
        console.log('✅ RawImage creado');
        
        console.log('🤖 Ejecutando modelo...');
        const result = await model(rawImage);
        
        console.log('✅ Resultado:', result);
        
        let description = result[0]?.generated_text || 'Imagen analizada';
        
        // Traducción básica a español
        if (opts.lang === 'es') {
            description = description
                .replace(/^a /i, 'una ')
                .replace(/^an /i, 'un ')
                .replace(/ with /gi, ' con ')
                .replace(/ and /gi, ' y ')
                .replace(/ in /gi, ' en ')
                .replace(/ on /gi, ' sobre ')
                .replace(/table/gi, 'mesa')
                .replace(/chair/gi, 'silla')
                .replace(/person/gi, 'persona')
                .replace(/car/gi, 'auto');
        }
        
        const objectKeywords = ['person', 'car', 'table', 'chair', 'dog', 'cat', 'tree', 'building'];
        const objects = objectKeywords.filter(word => 
            description.toLowerCase().includes(word)
        );
        
        return { 
            objects: objects.slice(0, 10),
            description, 
            confidence: 0.85, 
            tts: description,
            tags: objects.slice(0, 5)
        };
        
    } catch (error: any) {
        console.error('❌ Error en Transformers.js:', error.message);
        
        return {
            objects: ['imagen'],
            description: 'Servicio de visión temporalmente no disponible',
            confidence: 0.3,
            tts: 'Servicio no disponible',
            tags: []
        };
    }
}