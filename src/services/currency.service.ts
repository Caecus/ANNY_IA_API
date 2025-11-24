export async function identifyCurrency(
  buffer: Buffer,
  opts: { region: 'US' | 'EU' | 'LATAM' }
) {
    // Placeholder: en producción usarías un clasificador (YOLO/ONNX) con dataset de billetes.
    // Aquí simulamos resultados según región.
    const denomination = opts.region === 'US' ? '20 dólares' : '50';
    const tts = `Billete de ${denomination}`;
    return { denomination, confidence: 0.92, tts };
}
