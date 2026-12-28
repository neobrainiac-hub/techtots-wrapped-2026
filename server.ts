import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const NARRATOR_VOICE = 'Zephyr';
const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const;
const COOLDOWN_MS = 10 * 60 * 1000;

const DISK_CACHE_DIR = path.join(os.tmpdir(), 'techtots-wrapped-2026-tts-cache');
try {
  fs.mkdirSync(DISK_CACHE_DIR, { recursive: true });
} catch {
  // Fallback to in-memory cache only if tmpdir is read-only
}

// Dedicated v1beta Gemini client for Text-to-Speech (module-scope singleton)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
    timeout: 45000,
  },
});

const ttsMemoryCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();
const modelCooldownUntil = new Map<string, number>();

function isGeminiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function makeSceneHash(sceneId: string, text: string): string {
  return crypto
    .createHash('sha1')
    .update(`${NARRATOR_VOICE}::${sceneId}::${text}`)
    .digest('hex')
    .slice(0, 16);
}

function safeCacheFilename(sceneId: string, hash: string): string {
  const cleanId = sceneId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(DISK_CACHE_DIR, `${cleanId}_${hash}.wav`);
}

function getCachedSceneWav(sceneId: string, text: string): Buffer | null {
  const hash = makeSceneHash(sceneId, text);
  const memKey = `${sceneId}:${hash}`;
  const fromMem = ttsMemoryCache.get(memKey);
  if (fromMem) return fromMem;

  const filePath = safeCacheFilename(sceneId, hash);
  try {
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      if (buf.length > 64) {
        ttsMemoryCache.set(memKey, buf);
        return buf;
      }
    }
  } catch {
    // Ignore disk read failure
  }
  return null;
}

function setCachedSceneWav(sceneId: string, text: string, wavBuffer: Buffer) {
  const hash = makeSceneHash(sceneId, text);
  const memKey = `${sceneId}:${hash}`;
  if (ttsMemoryCache.size > 60) {
    const oldest = ttsMemoryCache.keys().next().value;
    if (oldest) ttsMemoryCache.delete(oldest);
  }
  ttsMemoryCache.set(memKey, wavBuffer);

  const filePath = safeCacheFilename(sceneId, hash);
  try {
    fs.writeFileSync(filePath, wavBuffer);
  } catch {
    // Ignore disk write failure
  }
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

function getAvailableModels(): string[] {
  const now = Date.now();
  return TTS_MODELS.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
}

async function synthesizeNarrationWav(text: string): Promise<Buffer> {
  const models = getAvailableModels();
  if (models.length === 0) {
    const err = new Error(
      'Gemini TTS daily quota reached on available models. Browser speech fallback is active.'
    ) as Error & { status?: number };
    err.status = 429;
    throw err;
  }

  let lastError: unknown = null;

  for (const model of models) {
    try {
      const interaction = await audioAi.interactions.create(
        {
          model,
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
        },
        { maxRetries: 0 }
      );

      const base64Audio = interaction.output_audio?.data;
      if (!base64Audio) {
        throw new Error(`TTS model ${model} returned empty audio payload.`);
      }

      return Buffer.from(base64Audio, 'base64');
    } catch (err) {
      lastError = err;
      const status = getHttpStatusFromError(err);
      const message = getErrorMessage(err);
      if (status === 429) {
        const isDailyLimit = /per day|PerDay|retry in \d+h/i.test(message);
        const waitMs = isDailyLimit ? COOLDOWN_MS : 22000;
        modelCooldownUntil.set(model, Date.now() + waitMs);
        continue;
      }
      if (status === 404 || status >= 500) {
        continue;
      }
      throw err;
    }
  }

  throw lastError ?? new Error('All configured TTS models failed.');
}

/* =========================================================================
   24kHz PCM WAV PARSER & DP SILENCE-SNAPPED BATCH SLICER
   ========================================================================= */

interface ParsedWav {
  sampleRate: number;
  samples: Int16Array;
}

function parsePcm16MonoWav(wavBuf: Buffer): ParsedWav | null {
  if (wavBuf.length < 44) return null;
  if (wavBuf.toString('ascii', 0, 4) !== 'RIFF' || wavBuf.toString('ascii', 8, 12) !== 'WAVE') {
    return null;
  }

  let offset = 12;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let numChannels = 1;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    const chunkBody = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16 && chunkBody + 16 <= wavBuf.length) {
      numChannels = wavBuf.readUInt16LE(chunkBody + 2);
      sampleRate = wavBuf.readUInt32LE(chunkBody + 4);
      bitsPerSample = wavBuf.readUInt16LE(chunkBody + 14);
    } else if (chunkId === 'data') {
      dataStart = chunkBody;
      dataSize = Math.min(chunkSize, wavBuf.length - chunkBody);
      break;
    }

    offset = chunkBody + chunkSize + (chunkSize % 2);
  }

  if (dataStart < 0 || dataSize < 4 || bitsPerSample !== 16 || numChannels !== 1) {
    return null;
  }

  const sampleCount = Math.floor(dataSize / 2);
  const samples = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i += 1) {
    samples[i] = wavBuf.readInt16LE(dataStart + i * 2);
  }

  return { sampleRate, samples };
}

function encodePcm16MonoWav(samples: Int16Array, sampleRate: number): Buffer {
  const dataBytes = samples.length * 2;
  const out = Buffer.allocUnsafe(44 + dataBytes);

  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(36 + dataBytes, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // PCM
  out.writeUInt16LE(1, 22); // Mono
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < samples.length; i += 1) {
    out.writeInt16LE(samples[i], 44 + i * 2);
  }

  return out;
}

interface SilenceCandidate {
  midSample: number;
  durationSec: number;
}

function findSilenceCandidates(
  samples: Int16Array,
  sampleRate: number,
  rmsThreshold: number,
  minFrames: number
): SilenceCandidate[] {
  const frameLen = Math.max(120, Math.floor(sampleRate * 0.02)); // 20ms frames
  const totalFrames = Math.floor(samples.length / frameLen);
  const frameRms = new Float32Array(totalFrames);

  for (let f = 0; f < totalFrames; f += 1) {
    const start = f * frameLen;
    let sumSq = 0;
    for (let i = 0; i < frameLen; i += 1) {
      const v = samples[start + i];
      sumSq += v * v;
    }
    frameRms[f] = Math.sqrt(sumSq / frameLen);
  }

  // Trim leading/trailing global silence
  let firstSpeechFrame = 0;
  while (firstSpeechFrame < totalFrames && frameRms[firstSpeechFrame] < 320) {
    firstSpeechFrame += 1;
  }
  let lastSpeechFrame = totalFrames - 1;
  while (lastSpeechFrame > firstSpeechFrame && frameRms[lastSpeechFrame] < 320) {
    lastSpeechFrame -= 1;
  }

  const candidates: SilenceCandidate[] = [];
  let silentStart = -1;

  for (let f = firstSpeechFrame + 5; f <= lastSpeechFrame - 5; f += 1) {
    if (frameRms[f] <= rmsThreshold) {
      if (silentStart < 0) silentStart = f;
    } else if (silentStart >= 0) {
      const lenFrames = f - silentStart;
      if (lenFrames >= minFrames) {
        const midFrame = Math.floor((silentStart + f) / 2);
        candidates.push({
          midSample: midFrame * frameLen,
          durationSec: (lenFrames * frameLen) / sampleRate,
        });
      }
      silentStart = -1;
    }
  }

  return candidates;
}

function estimateTextWeight(text: string): number {
  const sentenceBreaks = (text.match(/[.!?—]/g) ?? []).length;
  return text.length + sentenceBreaks * 14;
}

function sliceBatchWavToScenes(
  batchWav: Buffer,
  items: Array<{ sceneId: string; text: string }>
): Map<string, Buffer> {
  const result = new Map<string, Buffer>();
  if (items.length === 1) {
    result.set(items[0].sceneId, batchWav);
    return result;
  }

  const parsed = parsePcm16MonoWav(batchWav);
  if (!parsed) {
    // Fallback if format unexpectedly differs
    items.forEach((it) => result.set(it.sceneId, batchWav));
    return result;
  }

  const { sampleRate, samples } = parsed;
  const n = items.length;
  const cutsNeeded = n - 1;

  // Locate active speech bounds
  const frameLen = Math.floor(sampleRate * 0.02);
  let startSample = 0;
  let endSample = samples.length;
  for (let i = 0; i < samples.length; i += frameLen) {
    let maxAbs = 0;
    const end = Math.min(samples.length, i + frameLen);
    for (let j = i; j < end; j += 1) {
      const a = Math.abs(samples[j]);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 450) {
      startSample = Math.max(0, i - Math.floor(sampleRate * 0.12));
      break;
    }
  }
  for (let i = samples.length - frameLen; i > startSample; i -= frameLen) {
    let maxAbs = 0;
    const end = Math.min(samples.length, i + frameLen);
    for (let j = i; j < end; j += 1) {
      const a = Math.abs(samples[j]);
      if (a > maxAbs) maxAbs = a;
    }
    if (maxAbs > 450) {
      endSample = Math.min(samples.length, end + Math.floor(sampleRate * 0.18));
      break;
    }
  }

  const activeLen = Math.max(sampleRate, endSample - startSample);
  const weights = items.map((it) => estimateTextWeight(it.text));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const expectedCuts: number[] = [];
  let cumW = 0;
  for (let k = 0; k < cutsNeeded; k += 1) {
    cumW += weights[k];
    expectedCuts.push(startSample + Math.floor((cumW / totalWeight) * activeLen));
  }

  let candidates = findSilenceCandidates(samples, sampleRate, 260, 8);
  if (candidates.length < cutsNeeded) {
    candidates = findSilenceCandidates(samples, sampleRate, 460, 5);
  }

  const cutSamples: number[] = [];
  const minGapSamples = Math.floor(sampleRate * 1.1);

  if (candidates.length >= cutsNeeded) {
    // DP over silence candidates to pick strictly increasing cuts nearest expected text bounds
    const m = candidates.length;
    const dp: number[][] = Array.from({ length: cutsNeeded }, () => new Array(m).fill(Infinity));
    const parent: number[][] = Array.from({ length: cutsNeeded }, () => new Array(m).fill(-1));

    const scoreCandidate = (k: number, candIdx: number) => {
      const cand = candidates[candIdx];
      const normDist = (cand.midSample - expectedCuts[k]) / activeLen;
      const pauseBonus = Math.min(0.45, cand.durationSec * 0.55);
      return normDist * normDist * 16 - pauseBonus;
    };

    for (let j = 0; j < m; j += 1) {
      dp[0][j] = scoreCandidate(0, j);
    }

    for (let k = 1; k < cutsNeeded; k += 1) {
      for (let j = k; j < m; j += 1) {
        const localCost = scoreCandidate(k, j);
        for (let p = k - 1; p < j; p += 1) {
          if (candidates[j].midSample - candidates[p].midSample < minGapSamples) continue;
          const total = dp[k - 1][p] + localCost;
          if (total < dp[k][j]) {
            dp[k][j] = total;
            parent[k][j] = p;
          }
        }
      }
    }

    let bestEnd = -1;
    let bestCost = Infinity;
    for (let j = cutsNeeded - 1; j < m; j += 1) {
      if (dp[cutsNeeded - 1][j] < bestCost) {
        bestCost = dp[cutsNeeded - 1][j];
        bestEnd = j;
      }
    }

    if (bestEnd >= 0) {
      const chosen = new Array<number>(cutsNeeded);
      let cur = bestEnd;
      for (let k = cutsNeeded - 1; k >= 0; k -= 1) {
        chosen[k] = candidates[cur].midSample;
        cur = parent[k][cur];
      }
      cutSamples.push(...chosen);
    }
  }

  // Lowest-energy window fallback if silence candidates were sparse
  if (cutSamples.length !== cutsNeeded) {
    cutSamples.length = 0;
    const searchHalf = Math.floor(activeLen * 0.1);
    for (let k = 0; k < cutsNeeded; k += 1) {
      const prevCut = k > 0 ? cutSamples[k - 1] + minGapSamples : startSample + minGapSamples;
      const center = Math.max(prevCut, expectedCuts[k]);
      const lo = Math.max(prevCut, center - searchHalf);
      const hi = Math.min(endSample - minGapSamples, center + searchHalf);
      let bestPos = center;
      let lowestEnergy = Infinity;

      const win = Math.floor(sampleRate * 0.04);
      for (let pos = lo; pos < hi; pos += win) {
        let energy = 0;
        const limit = Math.min(samples.length, pos + win);
        for (let s = pos; s < limit; s += 1) {
          energy += Math.abs(samples[s]);
        }
        if (energy < lowestEnergy) {
          lowestEnergy = energy;
          bestPos = pos + Math.floor(win / 2);
        }
      }
      cutSamples.push(bestPos);
    }
  }

  const boundaries = [startSample, ...cutSamples, endSample];
  const fadeSamples = Math.floor(sampleRate * 0.014);
  const padSamples = Math.floor(sampleRate * 0.04);

  for (let i = 0; i < n; i += 1) {
    const s0 = Math.max(0, boundaries[i] - padSamples);
    const s1 = Math.min(samples.length, boundaries[i + 1] + padSamples);
    const len = Math.max(240, s1 - s0);
    const slice = new Int16Array(len);
    for (let j = 0; j < len; j += 1) {
      let val = samples[s0 + j] ?? 0;
      if (j < fadeSamples) {
        val = Math.round(val * (j / fadeSamples));
      } else if (len - 1 - j < fadeSamples) {
        val = Math.round(val * ((len - 1 - j) / fadeSamples));
      }
      slice[j] = val;
    }
    result.set(items[i].sceneId, encodePcm16MonoWav(slice, sampleRate));
  }

  return result;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/tts/health', (_req, res) => {
    const availableModels = getAvailableModels();
    res.json({
      configured: isGeminiKeyConfigured(),
      availableNow: isGeminiKeyConfigured() && availableModels.length > 0,
      activeModels: availableModels,
      voice: NARRATOR_VOICE,
    });
  });

  /**
   * Batch synthesis endpoint: generates up to an entire chapter/act in ONE Gemini TTS request,
   * splits cleanly on silence boundaries into per-scene WAV clips, and caches all clips to disk.
   */
  app.post('/api/tts/batch', async (req, res) => {
    const body = req.body as { items?: unknown } | undefined;
    if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 8) {
      res.status(400).json({ error: 'Invalid batch items array.', code: 'BAD_REQUEST' });
      return;
    }

    const items: Array<{ sceneId: string; text: string }> = [];
    for (const raw of body.items) {
      const r = raw as { sceneId?: unknown; text?: unknown };
      const sceneId = typeof r?.sceneId === 'string' ? r.sceneId.trim() : '';
      const text = typeof r?.text === 'string' ? r.text.trim() : '';
      if (!sceneId || sceneId.length > 80 || !text || text.length > 2500) {
        res.status(400).json({ error: 'Invalid batch scene item.', code: 'BAD_REQUEST' });
        return;
      }
      items.push({ sceneId, text });
    }

    const missing = items.filter((it) => !getCachedSceneWav(it.sceneId, it.text));
    if (missing.length === 0) {
      res.json({ ready: items.map((i) => i.sceneId), cached: true });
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

    const batchKey = `batch::${missing.map((m) => `${m.sceneId}:${makeSceneHash(m.sceneId, m.text)}`).join('|')}`;
    try {
      let pending = inFlightRequests.get(batchKey);
      if (!pending) {
        const joinedText = missing.map((m) => m.text).join('\n\n');
        pending = synthesizeNarrationWav(joinedText)
          .then((batchWav) => {
            const slices = sliceBatchWavToScenes(batchWav, missing);
            missing.forEach((m) => {
              const sliceBuf = slices.get(m.sceneId);
              if (sliceBuf) {
                setCachedSceneWav(m.sceneId, m.text, sliceBuf);
              }
            });
            return batchWav;
          })
          .finally(() => {
            inFlightRequests.delete(batchKey);
          });
        inFlightRequests.set(batchKey, pending);
      }

      await pending;
      res.json({ ready: items.map((i) => i.sceneId), cached: false });
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = getErrorMessage(err);
      const isAuthIssue =
        status === 400 ||
        status === 401 ||
        status === 403 ||
        /API_KEY|PERMISSION_DENIED/i.test(message);

      res.status(status).json({
        error: isAuthIssue
          ? 'Gemini API key rejected or missing permission. Check Settings > Secrets.'
          : status === 429
            ? 'Gemini TTS free-tier quota limit reached. Browser speech fallback is active — or upgrade quota in Settings > Secrets.'
            : `Gemini TTS generation failed: ${message}`,
        code: isAuthIssue ? 'INVALID_API_KEY' : status === 429 ? 'RATE_LIMITED' : 'TTS_ERROR',
      });
    }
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

    const cached = getCachedSceneWav(sceneId, text);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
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

    const hash = makeSceneHash(sceneId, text);
    const cacheKey = `${sceneId}:${hash}`;

    try {
      let pending = inFlightRequests.get(cacheKey);
      if (!pending) {
        pending = synthesizeNarrationWav(text)
          .then((wav) => {
            setCachedSceneWav(sceneId, text, wav);
            return wav;
          })
          .finally(() => {
            inFlightRequests.delete(cacheKey);
          });
        inFlightRequests.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const message = getErrorMessage(err);
      const isAuthIssue =
        status === 400 ||
        status === 401 ||
        status === 403 ||
        /API_KEY|PERMISSION_DENIED/i.test(message);

      res.status(status).json({
        error: isAuthIssue
          ? 'Gemini API key rejected or missing permission. Check Settings > Secrets.'
          : status === 429
            ? 'Gemini TTS free-tier quota limit reached. Browser speech fallback is active — or upgrade quota in Settings > Secrets.'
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
