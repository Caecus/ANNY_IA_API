export type ClientMessage =
  | { type: 'init'; device: 'glasses' | 'phone'; lang?: string }
  | { type: 'command'; intent: 'describe_scene' | 'read_text' | 'identify_currency'; lang?: string; region?: string; mode?: string }
  | { type: 'frame'; contentType: 'image/jpeg' | 'image/png'; data: string; intent?: string; lang?: string; region?: string; mode?: string };

export type ServerMessage =
  | { type: 'status'; state: 'ready' | 'processing' | 'error'; detail?: string }
  | { type: 'result'; kind: 'scene' | 'ocr' | 'currency'; payload: any }
  | { type: 'tts'; text: string };
