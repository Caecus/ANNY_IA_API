# 📱 Documentación de integración: Vision Service Backend

## 🎯 Contexto

Backend Node.js + TypeScript para app de accesibilidad visual (personas con discapacidad visual). Procesa imágenes para OCR, descripción de escenas e identificación de billetes. Soporta **REST API** y **WebSocket** para streaming en tiempo real.

---

## 🌐 Endpoints disponibles

**Base URL**: `http://localhost:4000` (desarrollo)

### 1. Health Check
```
GET /health
```
**Respuesta**:
```json
{ "ok": true }
```

---

### 2. OCR - Reconocimiento de texto

```
POST /v1/images/ocr
Content-Type: multipart/form-data
```

**Parámetros**:
- `image` (file, required): Imagen con texto (JPG/PNG, máx 5MB)
- `lang` (string, optional): Idioma del texto (`es`, `en`, etc.)
- `layout` (boolean, optional): Preservar estructura (`true`/`false`)

**Ejemplo de solicitud** (React Native/Expo):
```javascript
const formData = new FormData();
formData.append('image', {
  uri: photo.uri,
  type: 'image/jpeg',
  name: 'photo.jpg'
});
formData.append('lang', 'es');

const response = await fetch('http://localhost:4000/v1/images/ocr', {
  method: 'POST',
  body: formData,
  headers: {
    'Content-Type': 'multipart/form-data',
  }
});

const data = await response.json();
```

**Respuesta exitosa**:
```json
{
  "quality": {
    "width": 1280,
    "height": 960,
    "warnings": []
  },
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

**Uso del resultado**:
```javascript
// Reproducir con TTS
import * as Speech from 'expo-speech';
Speech.speak(data.tts, { language: 'es-ES' });
```

---

### 3. Descripción de escena

```
POST /v1/images/describe
Content-Type: multipart/form-data
```

**Parámetros**:
- `image` (file, required): Cualquier imagen
- `lang` (string, optional): Idioma (`es`, `en`)
- `mode` (string, optional): Modo de descripción
  - `general` (default): Descripción estándar
  - `seguridad`: Detecta obstáculos
  - `interior`: Espacios cerrados
  - `exterior`: Navegación

**Ejemplo**:
```javascript
const formData = new FormData();
formData.append('image', {
  uri: photo.uri,
  type: 'image/jpeg',
  name: 'photo.jpg'
});
formData.append('lang', 'es');
formData.append('mode', 'seguridad');

const response = await fetch('http://localhost:4000/v1/images/describe', {
  method: 'POST',
  body: formData
});

const data = await response.json();
```

**Respuesta**:
```json
{
  "objects": ["person", "table", "chair"],
  "description": "Una persona sentada en una silla junto a una mesa",
  "confidence": 0.75,
  "tts": "Una persona sentada en una silla junto a una mesa",
  "tags": ["indoor", "furniture", "sitting"]
}
```

---

### 4. Identificación de billetes

```
POST /v1/images/currency
Content-Type: multipart/form-data
```

**Parámetros**:
- `image` (file, required): Imagen de billete
- `region` (string, optional): Región (`US`, `EU`, `LATAM`)

**⚠️ Nota**: Actualmente es un placeholder (devuelve datos simulados). Pendiente de implementar con YOLO.

**Respuesta**:
```json
{
  "denomination": "20 dólares",
  "confidence": 0.92,
  "tts": "Billete de 20 dólares"
}
```

---

## 🔌 WebSocket (Streaming en tiempo real)

**URL**: `ws://localhost:4000/v1/stream`

### Conexión

```javascript
const ws = new WebSocket('ws://localhost:4000/v1/stream');

ws.onopen = () => {
  console.log('Conectado al servidor');
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  handleServerMessage(message);
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Desconectado');
};
```

---

### Mensajes Cliente → Servidor

#### 1. Inicializar sesión
```javascript
ws.send(JSON.stringify({
  type: 'init',
  device: 'phone', // o 'glasses'
  lang: 'es'
}));
```

#### 2. Enviar frame de imagen
```javascript
// Convertir imagen a base64
const base64 = await FileSystem.readAsStringAsync(photo.uri, {
  encoding: FileSystem.EncodingType.Base64,
});

ws.send(JSON.stringify({
  type: 'frame',
  contentType: 'image/jpeg',
  data: base64,
  intent: 'read_text', // o 'identify_currency', 'describe_scene'
  lang: 'es',
  mode: 'general' // solo para describe_scene
}));
```

**Intents disponibles**:
- `read_text` → Ejecuta OCR
- `describe_scene` → Describe la escena
- `identify_currency` → Detecta billetes

---

### Mensajes Servidor → Cliente

#### 1. Estado de procesamiento
```json
{
  "type": "status",
  "state": "ready", // o "processing", "error"
  "detail": "Conexión establecida"
}
```

#### 2. Resultado del análisis
```json
{
  "type": "result",
  "kind": "ocr", // o "scene", "currency"
  "payload": {
    "blocks": [...],
    "readingOrder": "...",
    "confidence": 0.9
  }
}
```

#### 3. Texto para TTS
```json
{
  "type": "tts",
  "text": "Texto detectado: Hola mundo"
}
```

### Manejador de mensajes del servidor

```javascript
function handleServerMessage(message) {
  switch (message.type) {
    case 'status':
      if (message.state === 'processing') {
        // Mostrar loading
      } else if (message.state === 'error') {
        console.error('Error:', message.detail);
      }
      break;
      
    case 'result':
      if (message.kind === 'ocr') {
        console.log('Texto:', message.payload.readingOrder);
      } else if (message.kind === 'scene') {
        console.log('Escena:', message.payload.description);
      }
      break;
      
    case 'tts':
      // Reproducir con Expo Speech
      Speech.speak(message.text, { language: 'es-ES' });
      break;
  }
}
```

---

## 📊 Flujo típico de uso

### Flujo 1: OCR con REST API
```
1. Usuario toma foto con cámara
   ↓
2. App envía imagen a POST /v1/images/ocr
   ↓
3. Backend procesa con Tesseract (~2-3s)
   ↓
4. Backend devuelve texto extraído
   ↓
5. App reproduce con Expo Speech
```

### Flujo 2: Streaming con WebSocket
```
1. App conecta WebSocket al iniciar
   ↓
2. Usuario toma foto continuamente
   ↓
3. App envía frames cada 1-2 segundos
   ↓
4. Backend procesa y envía resultados
   ↓
5. App reproduce TTS automáticamente
```

---

## ⚡ Características técnicas

### Tecnologías backend
- **OCR**: Tesseract.js (offline, gratis, ~80% precisión)
- **Descripción**: Hugging Face BLIP (30k requests/mes gratis)
- **Preprocesamiento**: Sharp (resize, normalización)
- **Latencia**: 2-5 segundos (primera vez), 1-3s (después)

### Limitaciones actuales
- ⚠️ OCR funciona mejor con texto claro e iluminado
- ⚠️ Descripción requiere internet (Hugging Face API)
- ⚠️ Billetes es placeholder (pendiente YOLO)
- ⚠️ Sin autenticación (agregar JWT para producción)

### Recomendaciones para app móvil
1. **Preprocesar imágenes**: redimensionar antes de enviar (<1024px)
2. **Manejo de errores**: timeout de 30s para requests
3. **Feedback visual**: mostrar loading mientras procesa
4. **Caché local**: guardar resultados recientes
5. **Modo offline**: informar cuando descripción no está disponible

---

## 🚀 Ejemplo completo React Native/Expo

```javascript
import { Camera } from 'expo-camera';
import * as Speech from 'expo-speech';
import * as FileSystem from 'expo-file-system';

// 1. Tomar foto y procesar con OCR (REST)
async function captureAndReadText() {
  const photo = await cameraRef.current.takePictureAsync();
  
  const formData = new FormData();
  formData.append('image', {
    uri: photo.uri,
    type: 'image/jpeg',
    name: 'photo.jpg'
  });
  formData.append('lang', 'es');
  
  try {
    const response = await fetch('http://YOUR_SERVER_IP:4000/v1/images/ocr', {
      method: 'POST',
      body: formData,
    });
    
    const data = await response.json();
    
    if (data.tts) {
      Speech.speak(data.tts, { language: 'es-ES' });
    }
  } catch (error) {
    console.error('Error:', error);
    Speech.speak('Error al procesar imagen', { language: 'es-ES' });
  }
}

// 2. Streaming continuo con WebSocket
const ws = new WebSocket('ws://YOUR_SERVER_IP:4000/v1/stream');

ws.onopen = () => {
  ws.send(JSON.stringify({
    type: 'init',
    device: 'phone',
    lang: 'es'
  }));
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  if (message.type === 'tts') {
    Speech.speak(message.text, { language: 'es-ES' });
  }
};

async function streamFrame() {
  const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
  const base64 = await FileSystem.readAsStringAsync(photo.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  
  ws.send(JSON.stringify({
    type: 'frame',
    contentType: 'image/jpeg',
    data: base64,
    intent: 'describe_scene',
    lang: 'es',
    mode: 'seguridad'
  }));
}

// Enviar frame cada 2 segundos
setInterval(streamFrame, 2000);
```

---

## 🔧 Variables de entorno (opcional)

El servidor funciona sin configuración, pero opcionalmente puedes:

```env
PORT=4000
HUGGINGFACE_API_KEY=hf_opcional_para_mayor_velocidad
```

---

## 📞 Contacto con backend

**Desarrollo local**:
- REST: `http://localhost:4000/v1/*`
- WebSocket: `ws://localhost:4000/v1/stream`

**Desde dispositivo físico** (mismo WiFi):
- REST: `http://192.168.X.X:4000/v1/*` (IP de tu computadora)
- WebSocket: `ws://192.168.X.X:4000/v1/stream`

**Producción** (futuro):
- Desplegar en Railway, Heroku, o DigitalOcean
- Usar HTTPS y WSS (seguro)

---

## ✅ Checklist de integración

1. [ ] Instalar dependencias en app móvil: `expo-camera`, `expo-speech`, `expo-file-system`
2. [ ] Configurar permisos de cámara en app.json
3. [ ] Obtener IP local del servidor (`ipconfig` en Windows, `ifconfig` en Mac/Linux)
4. [ ] Probar health check desde navegador móvil: `http://IP:4000/health`
5. [ ] Implementar captura de foto
6. [ ] Implementar llamada a OCR endpoint
7. [ ] Reproducir resultado con Expo Speech
8. [ ] (Opcional) Implementar WebSocket para streaming

---

## 🎯 Próximos pasos sugeridos

1. **Empezar con REST API** (más simple): OCR básico con foto
2. **Agregar descripción de escenas** cuando funcione OCR
3. **Implementar WebSocket** para experiencia en tiempo real
4. **Agregar autenticación JWT** antes de producción
5. **Entrenar YOLO para billetes** si lo necesitas

---

**¡Listo para integrar! 🚀 El backend está corriendo en `http://localhost:4000`**
