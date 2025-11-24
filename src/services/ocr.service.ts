import Tesseract from 'tesseract.js';

type OCRBlock = { text: string; bbox: [number, number, number, number] };

// Cache del worker para reutilizar
let worker: Tesseract.Worker | null = null;

async function getWorker() {
  if (!worker) {
    worker = await Tesseract.createWorker('spa+eng', 1, {
      logger: () => {} // Desactivar logs verbosos
    });
  }
  return worker;
}

export async function runOCR(buffer: Buffer, opts: { lang?: string; layout?: boolean }) {
  try {
    const worker = await getWorker();
    
    // Reconocer texto con Tesseract
    const { data } = await worker.recognize(buffer);
    
    // Extraer bloques de texto con coordenadas
    const blocks: OCRBlock[] = [];
    const allText = data.text.trim();
    
    if (allText) {
      blocks.push({
        text: allText,
        bbox: [0, 0, 0, 0]
      });
    }
    
    // Unir todo el texto en orden de lectura
    const readingOrder = allText;
    
    // Texto para TTS
    const tts = readingOrder || 'No se detectó texto legible.';
    
    // Confianza promedio
    const confidence = data.confidence / 100 || 0;
    
    return { 
      blocks, 
      readingOrder, 
      tts, 
      confidence: Math.min(confidence, 1) 
    };
    
  } catch (error: any) {
    console.error('Error en Tesseract OCR:', error);
    throw new Error(`Error en OCR: ${error.message}`);
  }
}

// Limpiar worker al cerrar la aplicación
process.on('exit', async () => {
  if (worker) {
    await worker.terminate();
  }
});
