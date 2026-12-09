import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ADMIN_EMAIL = 'sherzodtorayev193@gmail.com';

// Server-side in-memory cache for World Bank Open Data API responses (12h TTL)
interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}
const wbCache = new Map<string, CacheEntry<unknown>>();
const WB_TTL_MS = 12 * 60 * 60 * 1000;

const ALLOWED_WB_INDICATOR_RE = /^[A-Z0-9_.]{3,40}$/;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLanguageName(lang: string): string {
  if (lang === 'en') return 'English';
  if (lang === 'ru') return 'Russian (Cyrillic script)';
  return 'Uzbek (Latin script, natural modern academic Uzbek)';
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // ==================== HEALTH ====================
  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
      adminEmailHint: ADMIN_EMAIL ? true : false,
      timestamp: new Date().toISOString(),
    });
  });

  // ==================== WORLD BANK OPEN DATA PROXY ====================
  app.get('/api/worldbank/indicator/:indicatorCode', async (req, res) => {
    const code = String(req.params.indicatorCode || '').trim();
    if (!ALLOWED_WB_INDICATOR_RE.test(code)) {
      res.status(400).json({ error: 'Invalid World Bank indicator code format.' });
      return;
    }

    const now = Date.now();
    const cached = wbCache.get(code);
    if (cached && cached.expiresAt > now) {
      res.json(cached.data);
      return;
    }

    const url = `https://api.worldbank.org/v2/country/all/indicator/${encodeURIComponent(code)}?format=json&per_page=4000&mrv=15`;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const upstream = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);

      if (!upstream.ok) {
        res.status(502).json({
          error: 'World Bank API upstream error',
          status: upstream.status,
        });
        return;
      }

      const json = (await upstream.json()) as unknown[];
      const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

      const byIso3: Record<string, { year: number; value: number }[]> = {};
      let indicatorName = code;
      for (const row of rows as Array<{
        countryiso3code?: string;
        date?: string;
        value?: number | null;
        indicator?: { value?: string };
      }>) {
        const iso3 = row.countryiso3code;
        if (!iso3 || iso3.length !== 3 || row.value === null || row.value === undefined) {
          continue;
        }
        const yearNum = Number(row.date);
        if (!Number.isFinite(yearNum) || !Number.isFinite(row.value)) continue;
        if (row.indicator?.value && indicatorName === code) {
          indicatorName = row.indicator.value;
        }
        if (!byIso3[iso3]) byIso3[iso3] = [];
        byIso3[iso3].push({ year: yearNum, value: row.value });
      }

      for (const k of Object.keys(byIso3)) {
        byIso3[k].sort((a, b) => a.year - b.year);
      }

      const payload = {
        indicatorCode: code,
        indicatorName,
        source: 'World Bank Open Data API v2',
        sourceUrl: `https://data.worldbank.org/indicator/${code}`,
        fetchedAt: new Date().toISOString(),
        countries: byIso3,
      };
      wbCache.set(code, { expiresAt: now + WB_TTL_MS, data: payload });
      res.json(payload);
    } catch (err) {
      res.status(504).json({
        error: 'World Bank API request failed or timed out.',
        details: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  });

  // ==================== GEO AI ASSISTANT ====================
  app.post('/api/ai/assistant', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_NOT_CONFIGURED',
        message: 'GEMINI_API_KEY server muhitida sozlanmagan.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      language?: unknown;
      contextCountry?: unknown;
      history?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 2000) {
      res.status(400).json({ error: 'Message must be between 1 and 2000 characters.' });
      return;
    }

    const language = body.language === 'en' || body.language === 'ru' ? body.language : 'uz';
    const contextCountry =
      typeof body.contextCountry === 'string' && body.contextCountry.trim().length <= 100
        ? body.contextCountry.trim()
        : '';

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (h): h is { role: 'user' | 'model'; text: string } =>
              Boolean(h) &&
              (h.role === 'user' || h.role === 'model') &&
              typeof h.text === 'string' &&
              h.text.length <= 1500
          )
      : [];

    const systemInstruction = `You are GEO AI ASSISTANT, an accurate educational geography mentor for students aged 10-18 and geography teachers.
Respond strictly in ${getLanguageName(language)}.
Rules:
1. Be geographically precise, factual, and clear. Never invent statistics or fake measurements.
2. When citing figures (population, GDP, elevation, area), state the year and institution when known (e.g., UN WPP, World Bank, USGS, FAO, UNESCO), and explicitly note if any metric is disputed or approximate.
3. Break explanations into clean educational sections: Direct Answer, Geographic Context & Causes, Real-World Example, and a quick Study Tip.
4. Keep formatting clean Markdown (no ASCII art).`;

    const historyText = safeHistory
      .map((h) => `${h.role === 'user' ? 'Student' : 'Tutor'}: ${h.text}`)
      .join('\n');

    const promptText = [
      contextCountry ? `Selected Atlas Country Context: ${contextCountry}` : '',
      historyText ? `Recent Conversation:\n${historyText}` : '',
      `Question: ${message}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Empty AI response received.' });
        return;
      }

      res.json({
        answer,
        model: 'gemini-4-hydrogen',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      res.status(502).json({
        error: 'AI_UPSTREAM_ERROR',
        message: err instanceof Error ? err.message : 'AI generation failed',
      });
    }
  });

  // ==================== GEO QUESTION GENERATOR ====================
  app.post('/api/ai/generate-questions', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI_NOT_CONFIGURED',
        message: 'GEMINI_API_KEY server muhitida sozlanmagan.',
      });
      return;
    }

    const body = req.body as {
      topic?: unknown;
      difficulty?: unknown;
      count?: unknown;
      language?: unknown;
    };

    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    if (!topic || topic.length > 140) {
      res.status(400).json({ error: 'Topic is required (max 140 characters).' });
      return;
    }

    const rawCount = Number(body.count);
    const allowedCounts = [5, 10, 15, 20, 30, 50];
    const count = allowedCounts.includes(rawCount) ? rawCount : 10;

    const rawDiff = Number(body.difficulty);
    const difficulty = rawDiff >= 1 && rawDiff <= 5 ? Math.round(rawDiff) : 2;
    const language = body.language === 'en' || body.language === 'ru' ? body.language : 'uz';

    const modelName = count >= 30 ? 'gemini-4-neon' : 'gemini-4-hydrogen';

    const promptText = `Generate exactly ${count} diverse, factual, unambiguous geography multiple-choice questions on the topic: "${topic}".
Target difficulty tier: ${difficulty} out of 5 (1=Beginner, 2=Intermediate, 3=Advanced, 4=Expert, 5=Olympiad).
Language: ${getLanguageName(language)}.
Requirements:
- Each question must have 4 plausible options with exactly 1 unambiguously correct answer (correctIndex 0..3).
- Do not repeat the same country/fact across questions.
- Include a concise hint, clear educational explanation, interesting fact, and real geographic source note (e.g. UN WPP, World Bank, USGS, Natural Earth).
- Pick the closest matching categoryId from: countries, capitals, flags, borders-neighbors, area-population, continents-oceans, highest-mountains, rivers-lakes, deserts-plains-plateaus, volcanoes-earthquakes, climate-zones, vegetation-biomes, wildlife-biodiversity, natural-disasters, population-cities, economic-centers, natural-resources, agriculture-industry, coordinates-latlon, timezones-scale.`;

    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    categoryId: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    fact: { type: Type.STRING },
                    dataSource: { type: Type.STRING },
                  },
                  required: [
                    'categoryId',
                    'prompt',
                    'options',
                    'correctIndex',
                    'hint',
                    'explanation',
                    'fact',
                  ],
                },
              },
            },
            required: ['questions'],
          },
          thinkingConfig: {
            thinkingLevel: modelName === 'gemini-4-hydrogen' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty structured response from Gemini.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        questions?: Array<{
          categoryId?: string;
          prompt?: string;
          options?: string[];
          correctIndex?: number;
          hint?: string;
          explanation?: string;
          fact?: string;
          dataSource?: string;
        }>;
      };

      const sanitized = (parsed.questions || [])
        .filter(
          (q) =>
            typeof q.prompt === 'string' &&
            Array.isArray(q.options) &&
            q.options.length === 4 &&
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex <= 3
        )
        .slice(0, count)
        .map((q, idx) => ({
          id: `ai-q-${Date.now()}-${idx}`,
          categoryId: q.categoryId || 'countries',
          difficulty,
          prompt: String(q.prompt).slice(0, 480),
          options: (q.options || []).map((o) => String(o).slice(0, 150)),
          correctIndex: Number(q.correctIndex),
          hint: String(q.hint || '').slice(0, 240),
          explanation: String(q.explanation || '').slice(0, 750),
          fact: String(q.fact || '').slice(0, 450),
          dataSource: String(q.dataSource || 'GEO AI Assistant'),
          language,
        }));

      res.json({
        questions: sanitized,
        model: modelName,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      res.status(502).json({
        error: 'AI_GENERATION_FAILED',
        message: err instanceof Error ? err.message : 'Failed to generate structured questions.',
      });
    }
  });

  // ==================== VITE / STATIC SERVING ====================
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(url, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GEO MASTER server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
