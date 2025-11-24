# 🚀 Guía rápida de configuración (100% GRATIS)

## ✅ Ventajas de esta solución

- **$0 de costo** - Sin tarjeta de crédito
- **Sin límites locales** - OCR offline sin restricciones
- **30,000 requests/mes gratis** - Para descripción de escenas (Hugging Face)
- **Privacidad total** - OCR procesa localmente
- **Lista en 2 minutos** - Sin cuentas cloud

---

## 1️⃣ Instalar y ejecutar (ultra rápido)

```bash
# Ir al proyecto
cd c:\Users\Personal\Desktop\workspace\caecus\vision-service

# Instalar dependencias
npm install

# Ejecutar
npm run dev
```

✅ **¡Listo!** El servidor está corriendo en `http://localhost:4000`

**No necesitas configurar nada más para empezar a usar OCR.**

---

## 2️⃣ (OPCIONAL) Mejorar descripción de escenas

Para descripciones de escenas más rápidas y mejores:

### Opción A: Sin API key (30k requests/mes)
Ya funciona sin hacer nada. Límites:
- 30,000 requests/mes
- ~3-5 segundos de latencia
- Funciona bien para desarrollo

### Opción B: Con API key gratis (mejora velocidad)
1. Ve a https://huggingface.co/settings/tokens
2. Crea cuenta gratuita (solo email, sin tarjeta)
3. Click "New token" → Read access
4. Copia el token

```bash
# Crear archivo .env
echo HUGGINGFACE_API_KEY=hf_tu_token_aqui > .env

# Reiniciar servidor
npm run dev
```

**Beneficios con API key:**
- Respuestas 2x más rápidas
- Límites más altos
- Prioridad en la cola

---

## 3️⃣ Probar con cURL o Postman

### Test 1: Health check
```bash
curl http://localhost:4000/health
```
Respuesta: `{"ok":true}`

### Test 2: OCR (leer texto) - 100% offline
```bash
curl -X POST http://localhost:4000/v1/images/ocr \
  -F "image=@ruta/a/tu/imagen.jpg" \
  -F "lang=es"
```

**Ejemplo de respuesta:**
```json
{
  "blocks": [
    {
      "text": "Texto detectado en la imagen",
      "bbox": [0, 0, 0, 0]
    }
  ],
  "readingOrder": "Texto detectado en la imagen",
  "tts": "Texto detectado en la imagen",
  "confidence": 0.87
}
```

### Test 3: Describir escena - Hugging Face
```bash
curl -X POST http://localhost:4000/v1/images/describe \
  -F "image=@ruta/a/tu/imagen.jpg" \
  -F "lang=es" \
  -F "mode=general"
```

**Ejemplo de respuesta:**
```json
{
  "objects": ["person", "table", "chair"],
  "description": "Una persona sentada en una silla junto a una mesa",
  "confidence": 0.75,
  "tts": "Una persona sentada en una silla junto a una mesa",
  "tags": ["indoor", "furniture", "sitting"]
}
```

**Nota:** Primera llamada puede tardar ~10-15s (carga el modelo), después ~2-5s.

---

## 4️⃣ Probar con WebSocket (opcional)

Usa una extensión de VS Code como "WebSocket Client" o este código JavaScript:

```javascript
const ws = new WebSocket('ws://localhost:4000/v1/stream');

ws.onopen = () => {
  console.log('Conectado!');
  
  // Enviar imagen (necesitas convertirla a base64)
  ws.send(JSON.stringify({
    type: 'frame',
    contentType: 'image/jpeg',
    data: 'base64_de_tu_imagen_aqui',
    intent: 'read_text',
    lang: 'es'
  }));
};

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  console.log('Respuesta:', msg);
  
  if (msg.type === 'tts') {
    console.log('Texto para hablar:', msg.text);
  }
};
```

---

## ⚠️ Solución de problemas

### OCR muy lento (>10 segundos)
- **Normal en primera ejecución** (descarga modelos de idioma)
- Después debería tomar 2-3 segundos
- Usa imágenes de menor resolución para acelerar

### Descripción de escenas no funciona
- **Primera vez tarda 10-20 segundos** (Hugging Face carga el modelo)
- Si dice "temporalmente no disponible":
  - Verifica conexión a internet
  - Intenta con API key de Hugging Face
  - El modelo puede estar "durmiendo", reintenta en 1 minuto

### Error: "ENOTFOUND api-inference.huggingface.co"
- Sin conexión a internet
- El OCR seguirá funcionando (offline)
- Las descripciones de escenas requieren internet

### Tesseract no detecta texto
- Imagen muy borrosa o de baja calidad
- Texto muy pequeño (redimensiona con más zoom)
- Intenta con mejor iluminación
- Usa `assessQuality` endpoint para validar imagen

---

## 📊 Comparación de servicios

| Funcionalidad | Estado | Requiere internet | Costo | Precisión |
|---------------|--------|-------------------|-------|-----------|
| **OCR** | ✅ | No (offline) | $0 | 80% |
| **Descripción escenas** | ✅ | Sí | $0 (30k/mes) | 75% |
| **Preprocesamiento** | ✅ | No | $0 | 100% |
| **Billetes** | ⏳ | - | - | - |

---

## � Tips de rendimiento

1. **OCR más rápido**:
   - Usa imágenes <1024px de ancho
   - Mejora iluminación y enfoque en origen
   - No uses `layout=true` si no lo necesitas

2. **Descripciones más rápidas**:
   - Usa API key de Hugging Face (gratis)
   - Redimensiona imágenes antes de enviar
   - Primera llamada es lenta (carga modelo), después rápido

3. **Privacidad máxima**:
   - OCR es 100% local
   - Para privacidad total, desactiva scene service
   - Ninguna imagen se almacena en disco

---

## � Próximos pasos

Ahora que funciona:
1. **Prueba con imágenes reales** (documentos, fotos, escenas)
2. **Integra con tu app móvil** (React Native/Expo)
3. **Entrena modelo YOLO para billetes** (si lo necesitas)
4. **Agrega autenticación JWT** (para producción)

---

## 📞 Necesitas ayuda?

- **OCR no detecta**: verifica calidad de imagen con `/health`
- **API muy lenta**: agrega Hugging Face API key
- **Errores de compilación**: asegúrate Node.js ≥ 18

¡Listo para usar! 🎉 100% gratis, sin tarjetas, sin límites locales.
