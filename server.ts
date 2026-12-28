import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const NARRATOR_VOICE = 'Zephyr';

// Dedicated v1beta Gemini client for Text-to-Speech (module-scope singleton)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

function isGeminiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getHttpStatusFromError(err: unknown): number {
  if (err && typeof err === 'object') {
    const maybe = err as { status?: number; statusCode?: number; code?: number };
    const status = maybe.status ?? maybe.statusCode ?? maybe.code;
    if (typeof status === 'number' && status >= 400 && status < 600) {
      return status;
    }
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'Unknown TTS generation error';
}

async function synthesizeNarrationWav(text: string): Promise<Buffer> {
  const maxAttempts = 2;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const interaction = await audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  'Warm, confident, expressive documentary narrator speaking with natural conversational rhythm, emotional intelligence, clear emphasis, and thoughtful pauses between sentences. Never robotic, monotone, or overly formal.',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice: NARRATOR_VOICE,
            },
          ],
        },
        store: false,
      });

      const base64Audio = interaction.output_audio?.data;
      if (!base64Audio) {
        throw new Error('TTS model completed without returning audio data.');
      }

      return Buffer.from(base64Audio, 'base64');
    } catch (err) {
      lastError = err;
      const status = getHttpStatusFromError(err);
      const retryable = status === 429 || status >= 500;
      if (!retryable || attempt === maxAttempts - 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 650 * (attempt + 1)));
    }
  }

  throw lastError ?? new Error('TTS synthesis failed');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/tts/health', (_req, res) => {
    res.json({
      configured: isGeminiKeyConfigured(),
      model: TTS_MODEL,
      voice: NARRATOR_VOICE,
    });
  });

  app.post('/api/tts', async (req, res) => {
    const body = req.body as { sceneId?: unknown; text?: unknown } | undefined;
    const sceneId = typeof body?.sceneId === 'string' ? body.sceneId.trim() : '';
    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!sceneId || sceneId.length > 80) {
      res.status(400).json({ error: 'Invalid sceneId parameter.', code: 'BAD_REQUEST' });
      return;
    }
    if (!text || text.length > 2500) {
      res.status(400).json({ error: 'Invalid narration text.', code: 'BAD_REQUEST' });
      return;
    }

    if (!isGeminiKeyConfigured()) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add a Gemini API key in Settings > Secrets to enable neural voice narration.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const cacheKey = `${NARRATOR_VOICE}::${sceneId}::${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
      return;
    }

    try {
      let pending = inFlightRequests.get(cacheKey);
      if (!pending) {
        pending = synthesizeNarrationWav(text).finally(() => {
          inFlightRequests.delete(cacheKey);
        });
        inFlightRequests.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      if (ttsCache.size > 40) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = getErrorMessage(err);
      const isAuthIssue =
        status === 400 || status === 401 || status === 403 || /API_KEY|PERMISSION_DENIED/i.test(message);

      res.status(status).json({
        error: isAuthIssue
          ? 'Gemini API key rejected or missing permission. Check Settings > Secrets.'
          : status === 429
            ? 'Gemini TTS quota limit reached temporarily. Retry or check billing quota in Settings > Secrets.'
            : `Gemini TTS generation failed: ${message}`,
        code: isAuthIssue ? 'INVALID_API_KEY' : status === 429 ? 'RATE_LIMITED' : 'TTS_ERROR',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TechTots Wrapped 2026 server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
