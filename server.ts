import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const parsedPort = Number(process.env.PORT);
const PORT = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000;
const isProduction = process.env.NODE_ENV === 'production';

function safeCount(val: unknown): number {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
}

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

interface GitHubCommitItem {
  sha: string;
  shortSha: string;
  repo: string;
  message: string;
  date: string;
  url: string;
}

interface GitHubActivityPayload {
  found: boolean;
  username: string;
  profileUrl: string;
  stats: {
    publicRepos: number;
    followers: number;
    stars: number;
    recentCommits: number;
    recentEvents: number;
  };
  commits: GitHubCommitItem[];
  dailyCounts: Record<string, number>;
  fetchedAt: string;
}

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const GITHUB_CACHE_TTL_MS = 5 * 60 * 1000;
const githubCache = new Map<string, { data: GitHubActivityPayload; expiresAt: number }>();

async function fetchGitHubJson(url: string): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    return await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'navarajbot-portfolio-app',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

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

  app.get('/api/github', async (req: Request, res: Response) => {
    const rawUser = typeof req.query.username === 'string' ? req.query.username.trim() : '';
    if (!GITHUB_USERNAME_RE.test(rawUser)) {
      res.status(400).json({ error: 'Invalid GitHub username.' });
      return;
    }

    const cacheKey = rawUser.toLowerCase();
    const cached = githubCache.get(cacheKey);
    if (cached && Number.isFinite(cached.expiresAt) && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }

    try {
      const [userRes, reposRes, eventsRes] = await Promise.all([
        fetchGitHubJson(`https://api.github.com/users/${encodeURIComponent(rawUser)}`),
        fetchGitHubJson(
          `https://api.github.com/users/${encodeURIComponent(rawUser)}/repos?sort=pushed&per_page=30`,
        ),
        fetchGitHubJson(
          `https://api.github.com/users/${encodeURIComponent(rawUser)}/events/public?per_page=100`,
        ),
      ]);

      if (userRes.status === 404) {
        const notFoundPayload: GitHubActivityPayload = {
          found: false,
          username: rawUser,
          profileUrl: `https://github.com/${encodeURIComponent(rawUser)}`,
          stats: {
            publicRepos: 0,
            followers: 0,
            stars: 0,
            recentCommits: 0,
            recentEvents: 0,
          },
          commits: [],
          dailyCounts: {},
          fetchedAt: new Date().toISOString(),
        };
        githubCache.set(cacheKey, { data: notFoundPayload, expiresAt: Date.now() + 60_000 });
        res.json(notFoundPayload);
        return;
      }

      if (!userRes.ok) {
        res.status(502).json({ error: 'Unable to reach GitHub right now.' });
        return;
      }

      const userData = (await userRes.json()) as {
        login?: string;
        html_url?: string;
        public_repos?: number;
        followers?: number;
      };

      const reposData = reposRes.ok
        ? ((await reposRes.json()) as Array<{ stargazers_count?: number }>)
        : [];
      const stars = Array.isArray(reposData)
        ? reposData.reduce((sum, repo) => safeCount(sum + safeCount(repo?.stargazers_count)), 0)
        : 0;

      const eventsData = eventsRes.ok
        ? ((await eventsRes.json()) as Array<{
            type?: string;
            created_at?: string;
            repo?: { name?: string };
            payload?: {
              commits?: Array<{ sha?: string; message?: string }>;
            };
          }>)
        : [];

      const dailyCounts: Record<string, number> = {};
      const commits: GitHubCommitItem[] = [];
      let totalPushCommits = 0;

      if (Array.isArray(eventsData)) {
        for (const event of eventsData) {
          const dayKey =
            typeof event?.created_at === 'string' ? event.created_at.slice(0, 10) : '';
          if (dayKey) {
            dailyCounts[dayKey] = safeCount(dailyCounts[dayKey]) + 1;
          }

          if (event?.type === 'PushEvent' && Array.isArray(event.payload?.commits)) {
            const repoName = event.repo?.name || `${rawUser}/repository`;
            for (const c of event.payload.commits) {
              totalPushCommits = safeCount(totalPushCommits + 1);
              if (commits.length < 14 && c?.sha && c?.message) {
                const firstLine = c.message.split('\n')[0].trim();
                commits.push({
                  sha: c.sha,
                  shortSha: c.sha.slice(0, 7),
                  repo: repoName.includes('/') ? repoName.split('/')[1] : repoName,
                  message: firstLine.slice(0, 96),
                  date: event.created_at || new Date().toISOString(),
                  url: `https://github.com/${repoName}/commit/${c.sha}`,
                });
              }
            }
          }
        }
      }

      const payload: GitHubActivityPayload = {
        found: true,
        username: userData.login || rawUser,
        profileUrl: userData.html_url || `https://github.com/${encodeURIComponent(rawUser)}`,
        stats: {
          publicRepos: safeCount(userData.public_repos),
          followers: safeCount(userData.followers),
          stars: safeCount(stars),
          recentCommits: safeCount(totalPushCommits),
          recentEvents: Array.isArray(eventsData) ? safeCount(eventsData.length) : 0,
        },
        commits,
        dailyCounts,
        fetchedAt: new Date().toISOString(),
      };

      githubCache.set(cacheKey, {
        data: payload,
        expiresAt: Date.now() + GITHUB_CACHE_TTL_MS,
      });
      res.json(payload);
    } catch {
      res.status(502).json({ error: 'Unable to fetch GitHub activity right now.' });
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
