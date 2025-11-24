import { WebSocketServer } from 'ws';
import { preprocessImage } from '../services/image.service';
import { runOCR } from '../services/ocr.service';
import { identifyCurrency } from '../services/currency.service';
import { describeScene } from '../services/scene.service';
import { ClientMessage, ServerMessage } from './protocol';

export function initWS(server: any) {
  const wss = new WebSocketServer({ server, path: '/v1/stream' });

  wss.on('connection', (ws, req) => {
    console.log('[WS] Nueva conexión WebSocket', req.socket.remoteAddress);
    ws.send(JSON.stringify({ type: 'status', state: 'ready' } as ServerMessage));

    ws.on('message', async (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        ws.send(JSON.stringify({ type: 'status', state: 'error', detail: 'invalid json' } as ServerMessage));
        console.error('[WS][ERROR] Mensaje JSON inválido');
        return;
      }

      // Log message type and any optional fields if present
      const logMsg: any = { type: msg.type };
      if ('intent' in msg) logMsg.intent = (msg as any).intent;
      if ('lang' in msg) logMsg.lang = (msg as any).lang;
      if ('region' in msg) logMsg.region = (msg as any).region;
      if ('mode' in msg) logMsg.mode = (msg as any).mode;
      console.log('[WS] Mensaje recibido', logMsg);

      if (msg.type === 'frame') {
        ws.send(JSON.stringify({ type: 'status', state: 'processing' } as ServerMessage));
        try {
          const buf = Buffer.from(msg.data, 'base64');
          const pre = await preprocessImage(buf, { width: 1024, normalize: true });

          const intent = msg.intent as any;
          if (intent === 'read_text') {
            const out = await runOCR(pre, { lang: msg.lang });
            ws.send(JSON.stringify({ type: 'result', kind: 'ocr', payload: out } as ServerMessage));
            ws.send(JSON.stringify({ type: 'tts', text: out.tts } as ServerMessage));
            console.log('[WS] OCR procesado y enviado');
          } else if (intent === 'identify_currency') {
            const out = await identifyCurrency(pre, { region: (msg.region || 'US') as any });
            ws.send(JSON.stringify({ type: 'result', kind: 'currency', payload: out } as ServerMessage));
            ws.send(JSON.stringify({ type: 'tts', text: out.tts } as ServerMessage));
            console.log('[WS] Currency procesado y enviado');
          } else {
            const out = await describeScene(pre, { lang: msg.lang, mode: (msg.mode as any) || 'general' });
            ws.send(JSON.stringify({ type: 'result', kind: 'scene', payload: out } as ServerMessage));
            ws.send(JSON.stringify({ type: 'tts', text: out.tts } as ServerMessage));
            console.log('[WS] Scene procesado y enviado');
          }
        } catch (err: any) {
          ws.send(JSON.stringify({ type: 'status', state: 'error', detail: err.message } as ServerMessage));
          console.error('[WS][ERROR] Procesando frame', err);
        }
      }
    });
  });
}
