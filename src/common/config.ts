import 'dotenv/config';

export const config = {
    port: Number(process.env.PORT || 4000),
    maxImageSizeMB: 25,
    huggingface: {
        apiKey: process.env.HUGGINGFACE_API_KEY || '', // Opcional, sin key tiene límites más bajos
        models: {
            // Modelo BLIP-2 con soporte activo
            imageToText: 'Salesforce/blip2-opt-2.7b', // Para DESCRIBE (escenas/objetos)
            objectDetection: 'facebook/detr-resnet-50',
        }
    },
};