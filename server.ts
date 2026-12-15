import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

interface FitArticleResult {
  headline: string;
  paragraphs: string[];
  desk: string;
}

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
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

async function runFitPass(
  ai: GoogleGenAI,
  articleTitle: string,
  articleText: string,
  targetWords: number,
  originalWordCount: number,
  uiLang: 'ms' | 'en',
  isRegenerate: boolean,
  previousAttempt?: string,
  strictMaxWords?: number
): Promise<FitArticleResult> {
  const effectiveCap = strictMaxWords ?? targetWords;
  const shouldCondense = originalWordCount > effectiveCap;
  const hasUserTitle = articleTitle.length > 0;

  const systemInstruction = [
    'You are an experienced newspaper sub-editor at New Straits Times Press (NSTP).',
    'Your job is to adapt news articles to fit a strict newspaper layout frame word limit while preserving journalistic accuracy, inverted-pyramid structure, key facts, numbers, attributions, and quotes.',
    'Write in the exact same language as the input article (Bahasa Melayu if input is Malay, English if input is English).',
    'Never invent facts, statistics, names, or quotes that are not in the original article.',
    `IMPORTANT: The word count limit (${effectiveCap} words) applies STRICTLY to the body "paragraphs" ONLY. Do NOT include the "headline" (title) in the word count.`,
    shouldCondense
      ? `The original article body has ${originalWordCount} words and MUST be condensed so the body "paragraphs" combined total strictly ${effectiveCap} words or fewer (aim for ${Math.max(10, Math.floor(effectiveCap * 0.92))} to ${effectiveCap} words).`
      : `The original article body has ${originalWordCount} words, which already fits within the ${effectiveCap}-word limit. Polish the body paragraphs cleanly as crisp newsroom copy without adding fabricated details, keeping the total body paragraphs strictly at or under ${effectiveCap} words.`,
    hasUserTitle
      ? `The user provided the article title: "${articleTitle}". Use that exact title for the "headline" field.`
      : 'The user did NOT provide a title. Create a concise, accurate, engaging journalistic headline in the exact language of the article for the "headline" field.',
    isRegenerate
      ? 'Produce a fresh editorial variation with slightly tighter phrasing and reorganized secondary details compared to any previous attempt.'
      : '',
    `For the "desk" field, classify the story into a concise newsroom desk name in ${uiLang === 'ms' ? 'Bahasa Melayu (e.g., Meja Nasional, Meja Ekonomi, Meja Alam Sekitar, Meja Sukan, Meja Bisnes, Meja Dunia)' : 'English (e.g., National Desk, Economy Desk, Environment Desk, Sports Desk, Business Desk, World Desk)'}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const promptParts = [
    `Target body word limit (paragraphs ONLY, excluding headline): ${effectiveCap} words.`,
    hasUserTitle ? `User-provided title (keep verbatim): ${articleTitle}` : '',
    previousAttempt
      ? `Previous edited body version (create a distinct, tighter editorial version):\n${previousAttempt}`
      : '',
    `Original article body:\n${articleText}`,
  ].filter(Boolean);

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: promptParts.join('\n\n'),
    config: {
      systemInstruction,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: {
            type: Type.STRING,
            description: 'Concise journalistic headline in the article language.',
          },
          paragraphs: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Body paragraphs of the edited news article, preserving dateline and key facts.',
          },
          desk: {
            type: Type.STRING,
            description: 'Newsroom desk classification.',
          },
        },
        required: ['headline', 'paragraphs', 'desk'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  const parsed = JSON.parse(rawText) as Partial<FitArticleResult>;
  const headline = hasUserTitle ? articleTitle : (parsed.headline ?? '').trim();
  const paragraphs = Array.isArray(parsed.paragraphs)
    ? parsed.paragraphs.map((p) => String(p).trim()).filter(Boolean)
    : [];
  const desk = (parsed.desk ?? (uiLang === 'ms' ? 'Meja Nasional' : 'National Desk')).trim();

  if (!headline && paragraphs.length === 0) {
    throw new Error('INVALID_MODEL_RESPONSE');
  }

  return { headline, paragraphs, desk };
}

app.post('/api/fit-article', async (req, res) => {
  try {
    const body = req.body as {
      articleTitle?: unknown;
      articleText?: unknown;
      targetWords?: unknown;
      uiLang?: unknown;
      isRegenerate?: unknown;
      previousAttempt?: unknown;
    };

    const articleTitle = typeof body.articleTitle === 'string' ? body.articleTitle.trim() : '';
    const articleText = typeof body.articleText === 'string' ? body.articleText.trim() : '';
    const targetWords = typeof body.targetWords === 'number' ? Math.round(body.targetWords) : Number(body.targetWords);
    const uiLang = body.uiLang === 'en' ? 'en' : 'ms';
    const isRegenerate = Boolean(body.isRegenerate);
    const previousAttempt = typeof body.previousAttempt === 'string' ? body.previousAttempt.trim() : undefined;

    if (!articleText) {
      res.status(400).json({
        error: uiLang === 'ms' ? 'Sila masukkan teks isi artikel terlebih dahulu.' : 'Please enter article body text first.',
      });
      return;
    }

    if (!Number.isFinite(targetWords) || targetWords < 30 || targetWords > 20000) {
      res.status(400).json({
        error:
          uiLang === 'ms'
            ? 'Sasaran patah perkataan mestilah antara 30 hingga 20,000.'
            : 'Target word count must be between 30 and 20,000.',
      });
      return;
    }

    const ai = createAiClient();
    const originalWordCount = countWords(articleText);

    let result = await runFitPass(
      ai,
      articleTitle,
      articleText,
      targetWords,
      originalWordCount,
      uiLang,
      isRegenerate,
      previousAttempt
    );

    let editedWordCount = countWords(result.paragraphs.join(' '));

    if (editedWordCount > targetWords && originalWordCount > targetWords) {
      const tighterCap = Math.max(25, Math.floor(targetWords * 0.94));
      result = await runFitPass(
        ai,
        articleTitle,
        articleText,
        targetWords,
        originalWordCount,
        uiLang,
        true,
        result.paragraphs.join('\n\n'),
        tighterCap
      );
      editedWordCount = countWords(result.paragraphs.join(' '));
    }

    res.json({
      headline: result.headline,
      paragraphs: result.paragraphs,
      desk: result.desk,
      originalWordCount,
      editedWordCount,
      targetWords,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    if (message === 'GEMINI_API_KEY_MISSING') {
      res.status(500).json({
        error:
          'GEMINI_API_KEY belum ditetapkan pada pelayan. Sila tetapkan kunci API dalam Settings > Secrets.',
      });
      return;
    }
    res.status(502).json({
      error: `Gagal mengolah artikel: ${message}`,
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);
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
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FitFrame server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
