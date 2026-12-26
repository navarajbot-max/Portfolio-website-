import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client (server-side only)
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Translation service is not configured (missing GEMINI_API_KEY).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Simple in-memory cache to avoid redundant translation calls for the same language
const translationCache = new Map<string, { bundle: unknown; isRtl: boolean }>();

const RTL_HINTS = ['arabic', 'hebrew', 'persian', 'farsi', 'urdu', 'pashto', 'sindhi', 'yiddish'];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.post('/api/translate', async (req: Request, res: Response) => {
    try {
      const rawLang = typeof req.body?.targetLanguage === 'string'
        ? req.body.targetLanguage.trim()
        : '';
      const sourceBundle = req.body?.sourceBundle;

      if (!rawLang || rawLang.length < 2 || rawLang.length > 60) {
        res.status(400).json({ error: 'Please enter a valid language name.' });
        return;
      }

      // Allow letters, spaces, hyphens, parentheses only
      const safeLang = rawLang.replace(/[^\p{L}\p{M}\s\-()]/gu, '').trim();
      if (!safeLang) {
        res.status(400).json({ error: 'Please enter a valid language name.' });
        return;
      }

      if (!sourceBundle || typeof sourceBundle !== 'object') {
        res.status(400).json({ error: 'Missing translation content payload.' });
        return;
      }

      const cacheKey = safeLang.toLowerCase();
      const cached = translationCache.get(cacheKey);
      if (cached) {
        res.json({ language: safeLang, bundle: cached.bundle, isRtl: cached.isRtl, cached: true });
        return;
      }

      const ai = getGeminiClient();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'You are a professional website localization engine. Translate every user-facing string value in the provided JSON object accurately and naturally into the requested target language. Preserve the EXACT JSON structure, keys, arrays, numbers/symbols where appropriate, email addresses (navarajbot@gmail.com), URLs, and the personal name "Navaraj Bot". Do NOT introduce the phrase "AI Agent". Return ONLY valid JSON matching the exact input schema.',
        input: `Target language: ${safeLang}\n\nJSON content to translate:\n${JSON.stringify(sourceBundle)}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Received an empty response from the translation service.' });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawOutput);
      } catch {
        // Strip markdown code fences if the model wrapped JSON
        const cleaned = rawOutput.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
        parsed = JSON.parse(cleaned);
      }

      const isRtl = RTL_HINTS.some((hint) => cacheKey.includes(hint));
      translationCache.set(cacheKey, { bundle: parsed, isRtl });

      res.json({ language: safeLang, bundle: parsed, isRtl, cached: false });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('Translation API error:', errObj?.message || error);

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'Translation quota reached. Please choose one of the built-in languages or try again later.',
        });
        return;
      }

      res.status(errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500).json({
        error: errObj?.message || 'Unable to translate content right now. Please try again.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
