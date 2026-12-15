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

interface ScoredSentence {
  paraIdx: number;
  sentIdx: number;
  text: string;
  wordCount: number;
  score: number;
}

function detectArticleLanguage(text: string): 'ms' | 'en' {
  const lower = ` ${text.toLowerCase()} `;
  const msMarkers = [' yang ', ' dan ', ' untuk ', ' dengan ', ' pada ', ' dalam ', ' kepada ', ' adalah ', ' oleh ', ' daripada '];
  const enMarkers = [' the ', ' and ', ' for ', ' with ', ' that ', ' from ', ' this ', ' which ', ' said ', ' will '];

  let msHits = 0;
  let enHits = 0;
  for (const m of msMarkers) if (lower.includes(m)) msHits++;
  for (const m of enMarkers) if (lower.includes(m)) enHits++;

  return enHits > msHits ? 'en' : 'ms';
}

function classifyDesk(text: string, uiLang: 'ms' | 'en'): string {
  const lower = text.toLowerCase();
  const rules: Array<{ ms: string; en: string; keywords: string[] }> = [
    {
      ms: 'Meja Ekonomi',
      en: 'Economy Desk',
      keywords: [
        'ekonomi', 'ringgit', 'saham', 'pelaburan', 'bnm', 'kdnk', 'inflasi', 'dagangan',
        'eksport', 'import', 'bajet', 'belanjawan', 'syarikat', 'keuntungan', 'pasaran',
        'economy', 'market', 'trade', 'investment', 'gdp', 'inflation', 'bank', 'revenue',
      ],
    },
    {
      ms: 'Meja Sukan',
      en: 'Sports Desk',
      keywords: [
        'sukan', 'bola sepak', 'badminton', 'olimpik', 'harimau malaya', 'liga', 'pingat',
        'kejohanan', 'jurulatih', 'pemain', 'gol', 'perlawanan', 'sports', 'football',
        'match', 'tournament', 'medal', 'coach', 'championship',
      ],
    },
    {
      ms: 'Meja Alam Sekitar',
      en: 'Environment Desk',
      keywords: [
        'alam sekitar', 'iklim', 'banjir', 'hutan', 'sungai', 'pencemaran', 'karbon',
        'solar', 'hijau', 'cuaca', 'environment', 'climate', 'flood', 'forest', 'carbon',
      ],
    },
    {
      ms: 'Meja Teknologi',
      en: 'Tech Desk',
      keywords: [
        'teknologi', 'digital', 'siber', 'kecerdasan buatan', 'aplikasi', 'data', 'internet',
        'semikonduktor', 'technology', 'software', 'cyber', 'artificial intelligence', 'semiconductor',
      ],
    },
    {
      ms: 'Meja Mahkamah & Jenayah',
      en: 'Courts & Crime Desk',
      keywords: [
        'polis', 'mahkamah', 'jenayah', 'pdrm', 'sprm', 'tuduhan', 'penjara', 'siasatan',
        'hakim', 'pendakwaan', 'police', 'court', 'arrest', 'crime', 'trial', 'investigation',
      ],
    },
    {
      ms: 'Meja Dunia',
      en: 'World Desk',
      keywords: [
        'antarabangsa', 'asean', 'pbb', 'diplomatik', 'eropah', 'amerika', 'china',
        'timur tengah', 'global', 'international', 'foreign', 'diplomatic', 'united nations',
      ],
    },
  ];

  let bestDesk = uiLang === 'ms' ? 'Meja Nasional' : 'National Desk';
  let bestScore = 0;

  for (const rule of rules) {
    let hits = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) hits++;
    }
    if (hits > bestScore) {
      bestScore = hits;
      bestDesk = uiLang === 'ms' ? rule.ms : rule.en;
    }
  }

  return bestDesk;
}

function splitParagraphs(text: string): string[] {
  const doubleBreak = text
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
  if (doubleBreak.length > 1) return doubleBreak;

  const singleBreak = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return singleBreak.length > 0 ? singleBreak : [text.trim()];
}

function splitSentences(paragraph: string): string[] {
  const abbrevPattern =
    /\b(En|Pn|Cik|Dr|Prof|Ir|Hj|Hjh|YAB|YB|YBhg|Datuk|Dato|Tan Sri|No|Bil|dll|dsb|cth|Mr|Mrs|Ms|St|Dr|Prof|Fig|vs|etc|U\.S|U\.K)\.$/i;

  const roughTokens = paragraph.split(/(?<=[.!?]["”’']?)\s+/);
  const merged: string[] = [];

  for (const token of roughTokens) {
    const clean = token.trim();
    if (!clean) continue;
    if (merged.length > 0 && abbrevPattern.test(merged[merged.length - 1])) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${clean}`;
    } else {
      merged.push(clean);
    }
  }

  return merged.length > 0 ? merged : [paragraph.trim()];
}

function stripDateline(sentence: string): string {
  // Strip typical newsroom datelines such as "KUALA LUMPUR:" or "PUTRAJAYA, 14 Dis —"
  return sentence
    .replace(/^[A-Z][A-Z\s,.\-0-9]{1,35}(?:[:—–-]|,\s*[A-Za-z0-9\s]+[:—–-])\s*/, '')
    .trim();
}

function generateAutoHeadline(paragraphs: string[], articleLang: 'ms' | 'en'): string {
  const firstPara = paragraphs[0] ?? '';
  const firstSentence = splitSentences(firstPara)[0] ?? firstPara;
  const withoutDateline = stripDateline(firstSentence) || firstSentence;

  // Prefer clause before attribution or semicolon
  const clause = withoutDateline
    .split(/\s*(?:;|—|,\s*(?:katanya|ujarnya|jelasnya|menurut|said|added|according to))\s*/i)[0]
    ?.trim() || withoutDateline;

  const words = clause.replace(/[.!?]+$/, '').split(/\s+/).filter(Boolean);
  const maxHeadlineWords = 12;
  const trimmedWords = words.slice(0, maxHeadlineWords);

  const danglingStopwords = new Set(
    articleLang === 'ms'
      ? ['yang', 'dan', 'atau', 'di', 'ke', 'dari', 'daripada', 'untuk', 'dengan', 'pada', 'dalam', 'serta', 'bahawa']
      : ['the', 'and', 'or', 'of', 'to', 'in', 'for', 'with', 'on', 'at', 'by', 'from', 'that', 'as']
  );

  while (
    trimmedWords.length > 5 &&
    danglingStopwords.has(trimmedWords[trimmedWords.length - 1].toLowerCase().replace(/[,:]+$/, ''))
  ) {
    trimmedWords.pop();
  }

  const rawHeadline = trimmedWords.join(' ').replace(/[,:;–—-]+$/, '').trim();
  if (!rawHeadline) {
    return articleLang === 'ms' ? 'Laporan Berita Terkini' : 'Latest News Report';
  }
  return rawHeadline.charAt(0).toUpperCase() + rawHeadline.slice(1);
}

function trimSentenceToWordCap(sentence: string, maxWords: number): string {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return sentence.trim();
  if (maxWords <= 0) return '';

  const sliced = words.slice(0, maxWords);
  let text = sliced.join(' ').replace(/[,:;–—-]+$/, '').trim();
  if (!/[.!?]["”’']?$/.test(text)) {
    text = `${text}.`;
  }
  return text;
}

function scoreSentence(
  sentence: string,
  paraIdx: number,
  sentIdx: number,
  totalParas: number,
  isRegenerate: boolean,
  previousAttemptNormalized: string
): number {
  let score = 0;

  // Inverted pyramid position weights
  if (paraIdx === 0 && sentIdx === 0) {
    score += 120; // Anchor lead sentence
  } else if (paraIdx === 0 && sentIdx === 1) {
    score += 80;
  } else if (paraIdx === 0) {
    score += 55;
  } else if (paraIdx === 1) {
    score += 45;
  } else {
    score += Math.max(8, 40 - paraIdx * 5);
  }

  // First sentence of each paragraph carries paragraph topic
  if (sentIdx === 0 && paraIdx > 0) {
    score += 14;
  }

  // Closing paragraph outlook/conclusion bonus
  if (paraIdx === totalParas - 1 && totalParas > 2) {
    score += 10;
  }

  // Factual density: numbers, percentages, currency, years
  if (/\b\d+(?:[.,]\d+)?%?\b|\bRM\s?\d+|\bUSD\s?\d+/i.test(sentence)) {
    score += 18;
  }

  // Direct quotes and journalistic attribution
  if (/["“”]|katanya|jelasnya|ujarnya|menurut|berkata|tegasnya|\bsaid\b|\baccording to\b|\badded\b|\bannounced\b/i.test(sentence)) {
    score += 16;
  }

  // Named entities / acronyms (capitalized mid-sentence words or acronyms)
  const acronyms = sentence.match(/\b[A-Z]{2,}\b/g);
  if (acronyms && acronyms.length > 0) {
    score += Math.min(12, acronyms.length * 4);
  }

  // Slight length efficiency preference for compact factual sentences
  const wc = countWords(sentence);
  if (wc >= 10 && wc <= 32) {
    score += 6;
  } else if (wc < 6) {
    score -= 6;
  }

  // For "Olah Semula" (Regenerate), shift secondary supporting sentences
  if (isRegenerate && !(paraIdx === 0 && sentIdx === 0) && previousAttemptNormalized) {
    const normalizedSent = sentence.toLowerCase().replace(/\s+/g, ' ').trim();
    if (previousAttemptNormalized.includes(normalizedSent)) {
      score -= 22;
    } else {
      score += 18;
    }
  }

  return score;
}

function expandAbbreviations(text: string, articleLang: 'ms' | 'en'): string {
  let out = text.replace(/\s+&\s+/g, articleLang === 'ms' ? ' dan ' : ' and ');

  const msMap: Record<string, string> = {
    yg: 'yang',
    dlm: 'dalam',
    utk: 'untuk',
    dgn: 'dengan',
    krn: 'kerana',
    pd: 'pada',
    kpd: 'kepada',
    drpd: 'daripada',
    sbg: 'sebagai',
    shg: 'sehingga',
    bhw: 'bahawa',
    ant: 'antara',
    org: 'orang',
    thn: 'tahun',
    bln: 'bulan',
    hr: 'hari',
    bg: 'bagi',
    spt: 'seperti',
    ttg: 'tentang',
    tdk: 'tidak',
    blm: 'belum',
    sdg: 'sedang',
    tlh: 'telah',
    sgt: 'sangat',
    jg: 'juga',
    shj: 'sahaja',
    sj: 'sahaja',
    krj: 'kerajaan',
    msy: 'masyarakat',
    dll: 'dan lain-lain',
    dsb: 'dan sebagainya',
    cth: 'contohnya',
  };

  const enMap: Record<string, string> = {
    govt: 'government',
    dept: 'department',
    info: 'information',
  };

  if (articleLang === 'ms') {
    // Expand lowercase standalone "dr" (avoid "Dr.") to "dari"
    out = out.replace(/\bdr\b(?!\.)/g, 'dari');
    out = out.replace(
      /\b([A-Za-z]+)\b\.?/g,
      (full, word: string, offset: number, str: string) => {
        const lower = word.toLowerCase();
        const expanded = msMap[lower];
        if (!expanded) return full;
        // Avoid altering uppercase acronyms (e.g., "SJ", "ORG")
        if (word.length >= 2 && word === word.toUpperCase()) return full;
        const preserveCap = word[0] === word[0].toUpperCase() && offset === 0;
        const nextChar = str[offset + full.length] ?? '';
        const keepDot = full.endsWith('.') && nextChar === '' ? '.' : '';
        const finalWord = preserveCap
          ? expanded.charAt(0).toUpperCase() + expanded.slice(1)
          : expanded;
        return `${finalWord}${keepDot}`;
      }
    );
  } else {
    out = out.replace(/\bw\//gi, 'with ');
    out = out.replace(/\be\.g\./gi, 'for example');
    out = out.replace(/\bi\.e\./gi, 'that is');
    out = out.replace(/\bapprox\./gi, 'approximately');
    out = out.replace(/\bmax\./gi, 'maximum');
    out = out.replace(/\bmin\./gi, 'minimum');
    out = out.replace(/\betc\./gi, 'and related matters');
    out = out.replace(/\b([A-Za-z]+)\b/g, (full, word: string, offset: number) => {
      const lower = word.toLowerCase();
      const expanded = enMap[lower];
      if (!expanded) return full;
      if (word.length >= 2 && word === word.toUpperCase()) return full;
      const preserveCap = word[0] === word[0].toUpperCase() && offset === 0;
      return preserveCap ? expanded.charAt(0).toUpperCase() + expanded.slice(1) : expanded;
    });
  }

  return out.replace(/\s{2,}/g, ' ').trim();
}

function splitSemicolonClauses(paragraph: string): string {
  const parts = paragraph.split(/\s*;\s*/);
  if (parts.length <= 1) return paragraph;

  const rebuilt: string[] = [parts[0]];
  for (let i = 1; i < parts.length; i++) {
    const prev = rebuilt[rebuilt.length - 1];
    const curr = parts[i].trim();
    if (!curr) continue;
    if (countWords(prev) >= 5 && countWords(curr) >= 5) {
      const capped = curr.charAt(0).toUpperCase() + curr.slice(1);
      rebuilt[rebuilt.length - 1] = `${prev.replace(/[.]+$/, '')}.`;
      rebuilt.push(capped);
    } else {
      rebuilt[rebuilt.length - 1] = `${prev}; ${curr}`;
    }
  }
  return rebuilt.join(' ');
}

function formatNewsroomParagraphs(paragraphs: string[]): string[] {
  const out: string[] = [];
  for (const para of paragraphs) {
    const sents = splitSentences(para);
    if (sents.length <= 2) {
      out.push(para);
      continue;
    }
    for (let i = 0; i < sents.length; i += 2) {
      out.push(sents.slice(i, i + 2).join(' ').trim());
    }
  }
  return out.filter(Boolean);
}

function adjustStarterCasing(sentence: string, articleLang: 'ms' | 'en'): string {
  const firstWordMatch = sentence.match(/^([A-Za-zÀ-ÖØ-öø-ÿ]+)/);
  if (!firstWordMatch) return sentence;
  const firstWord = firstWordMatch[1];
  if (firstWord.length >= 2 && firstWord === firstWord.toUpperCase()) {
    return sentence; // Keep acronyms like BNM, PETRONAS
  }

  const commonStarters = new Set(
    articleLang === 'ms'
      ? [
          'kerajaan', 'pihak', 'beliau', 'mereka', 'langkah', 'usaha', 'projek', 'program',
          'sistem', 'kadar', 'jumlah', 'sebanyak', 'ia', 'ini', 'tersebut', 'para', 'orang',
          'keadaan', 'situasi', 'kejadian', 'insiden', 'laporan', 'data', 'kajian', 'harga',
          'kos', 'nilai', 'sektor', 'penduduk', 'rakyat', 'pelajar', 'pekerja', 'syarikat',
          'pasukan', 'polis', 'kementerian', 'jabatan', 'menteri', 'penganalisis', 'ramai',
          'dalam', 'pada', 'bagi', 'untuk', 'oleh', 'antara', 'sehingga', 'setakat', 'di',
        ]
      : [
          'the', 'this', 'these', 'that', 'those', 'it', 'they', 'he', 'she', 'officials',
          'authorities', 'residents', 'analysts', 'several', 'many', 'local', 'national',
          'new', 'more', 'such', 'most', 'some', 'all', 'under', 'according', 'over',
          'around', 'nearly', 'about', 'in', 'on', 'at', 'by', 'for', 'with',
        ]
  );

  if (commonStarters.has(firstWord.toLowerCase())) {
    return sentence.charAt(0).toLowerCase() + sentence.slice(1);
  }
  return sentence;
}

function expandShortArticleRuleBased(
  sourceParagraphs: string[],
  articleLang: 'ms' | 'en',
  targetWords: number,
  isRegenerate: boolean
): string[] {
  let working = [...sourceParagraphs];
  const currentTotal = () => countWords(working.join(' '));

  // Pass 1: Expand shorthand/abbreviations safely
  const abbrExpanded = working.map((p) => expandAbbreviations(p, articleLang));
  if (countWords(abbrExpanded.join(' ')) <= targetWords) {
    working = abbrExpanded;
  }

  // Pass 2: Expand unambiguous percentage symbol (% -> peratus / percent) if still under target
  if (currentTotal() < targetWords) {
    const pctWord = articleLang === 'ms' ? 'peratus' : 'percent';
    const pctExpanded = working.map((p) =>
      p.replace(/(\d+(?:[.,]\d+)?)\s*%/g, `$1 ${pctWord}`)
    );
    if (countWords(pctExpanded.join(' ')) <= targetWords) {
      working = pctExpanded;
    }
  }

  // Pass 3: Split dense semicolon compound clauses & structure into crisp newsroom paragraphs
  working = formatNewsroomParagraphs(working.map(splitSemicolonClauses));

  // Pass 4: Add neutral journalistic transitions on secondary paragraphs (strictly no fabricated facts)
  if (currentTotal() < targetWords && working.length > 1) {
    const alreadyStartsWithTransition =
      /^(?:["“'‘]|selain itu|sementara itu|dalam pada itu|bagaimanapun|namun|menurut|katanya|ujarnya|jelasnya|mengulas|pada masa|dalam perkembangan|meanwhile|in addition|furthermore|however|according to|additionally|at the same time|in a related)/i;

    const attributionRegex =
      /["“”]|katanya|jelasnya|ujarnya|menurut|berkata|tegasnya|\bsaid\b|\badded\b|\baccording to\b|\bnoted\b/i;

    const generalOpeners =
      articleLang === 'ms'
        ? [
            'Sementara itu, ',
            'Dalam perkembangan berkaitan, ',
            'Pada masa yang sama, ',
          ]
        : [
            'Meanwhile, ',
            'In a related development, ',
            'At the same time, ',
          ];

    const quoteOpeners =
      articleLang === 'ms'
        ? ['Mengulas lanjut perkara tersebut, ', 'Dalam kenyataan yang sama, ']
        : ['Providing further details, ', 'In the same statement, '];

    let generalIdx = isRegenerate ? 1 : 0;
    let quoteIdx = isRegenerate ? 1 : 0;
    let addedTransitions = 0;

    for (let i = 1; i < working.length && addedTransitions < 3; i++) {
      const para = working[i];
      if (!para || alreadyStartsWithTransition.test(para)) continue;

      const isQuotePara = attributionRegex.test(para);
      const opener = isQuotePara
        ? quoteOpeners[quoteIdx++ % quoteOpeners.length]
        : generalOpeners[generalIdx++ % generalOpeners.length];

      const adjustedPara = `${opener}${adjustStarterCasing(para, articleLang)}`;
      const candidate = working.map((p, idx) => (idx === i ? adjustedPara : p));

      if (countWords(candidate.join(' ')) <= targetWords) {
        working = candidate;
        addedTransitions++;
      }
    }
  }

  return working;
}

function fitWithInvertedPyramid(
  articleTitle: string,
  articleText: string,
  targetWords: number,
  originalWordCount: number,
  uiLang: 'ms' | 'en',
  isRegenerate: boolean,
  previousAttempt?: string
): FitArticleResult {
  const sourceParagraphs = splitParagraphs(articleText);
  const articleLang = detectArticleLanguage(articleText);
  const desk = classifyDesk(`${articleTitle} ${articleText}`, uiLang);

  // If shorter than or equal to target, expand short articles safely without altering facts
  if (originalWordCount <= targetWords) {
    const paragraphs =
      originalWordCount < targetWords
        ? expandShortArticleRuleBased(sourceParagraphs, articleLang, targetWords, isRegenerate)
        : formatNewsroomParagraphs(sourceParagraphs);
    const headline = articleTitle || generateAutoHeadline(paragraphs, articleLang);
    return { headline, paragraphs, desk };
  }

  const prevNorm = previousAttempt ? previousAttempt.toLowerCase().replace(/\s+/g, ' ').trim() : '';
  const allSentences: ScoredSentence[] = [];

  sourceParagraphs.forEach((para, paraIdx) => {
    const sents = splitSentences(para);
    sents.forEach((sentText, sentIdx) => {
      const wc = countWords(sentText);
      if (wc === 0) return;
      allSentences.push({
        paraIdx,
        sentIdx,
        text: sentText,
        wordCount: wc,
        score: scoreSentence(
          sentText,
          paraIdx,
          sentIdx,
          sourceParagraphs.length,
          isRegenerate,
          prevNorm
        ),
      });
    });
  });

  if (allSentences.length === 0) {
    const trimmed = trimSentenceToWordCap(articleText, targetWords);
    const headline = articleTitle || generateAutoHeadline([trimmed], articleLang);
    return { headline, paragraphs: trimmed ? [trimmed] : [], desk };
  }

  const selected: ScoredSentence[] = [];
  let usedWords = 0;

  // Always anchor the lead sentence (para 0, sent 0)
  const lead = allSentences[0];
  if (lead.wordCount <= targetWords) {
    selected.push(lead);
    usedWords = lead.wordCount;
  } else {
    const trimmedLead = trimSentenceToWordCap(lead.text, targetWords);
    const headline = articleTitle || generateAutoHeadline([trimmedLead], articleLang);
    return {
      headline,
      paragraphs: trimmedLead ? [trimmedLead] : [],
      desk,
    };
  }

  // Rank remaining sentences by editorial importance score
  const remaining = allSentences.slice(1).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.paraIdx !== b.paraIdx) return a.paraIdx - b.paraIdx;
    return a.sentIdx - b.sentIdx;
  });

  // For regenerate, slightly vary effective target fill (e.g. ~93%) if needed for tighter cut
  const softBudget = isRegenerate
    ? Math.max(Math.min(targetWords, lead.wordCount + 10), Math.floor(targetWords * 0.94))
    : targetWords;

  for (const candidate of remaining) {
    if (usedWords + candidate.wordCount <= softBudget) {
      selected.push(candidate);
      usedWords += candidate.wordCount;
    }
  }

  // If softBudget left noticeable headroom and another sentence fits under strict targetWords, pack it
  if (usedWords < targetWords * 0.85) {
    const selectedSet = new Set(selected);
    for (const candidate of remaining) {
      if (selectedSet.has(candidate)) continue;
      if (usedWords + candidate.wordCount <= targetWords) {
        selected.push(candidate);
        selectedSet.add(candidate);
        usedWords += candidate.wordCount;
      }
    }
  }

  // Restore chronological newspaper reading order
  selected.sort((a, b) => {
    if (a.paraIdx !== b.paraIdx) return a.paraIdx - b.paraIdx;
    return a.sentIdx - b.sentIdx;
  });

  // Group back into paragraphs by original paraIdx
  const paragraphMap = new Map<number, string[]>();
  for (const item of selected) {
    const list = paragraphMap.get(item.paraIdx) ?? [];
    list.push(item.text);
    paragraphMap.set(item.paraIdx, list);
  }

  const paragraphs = Array.from(paragraphMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, sents]) => sents.join(' ').trim())
    .filter(Boolean);

  const headline = articleTitle || generateAutoHeadline(paragraphs, articleLang);
  return { headline, paragraphs, desk };
}

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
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
      : `The original article body has ${originalWordCount} words, which is under the ${effectiveCap}-word frame limit. Expand terse shorthand, clarify compact sentences, and structure clean newsroom paragraphs to move closer to ${effectiveCap} words using ONLY the exact facts, numbers, names, and quotes in the original article (NEVER invent new facts), keeping total body paragraphs strictly at or under ${effectiveCap} words.`,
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

    const originalWordCount = countWords(articleText);
    const ai = createAiClient();

    let result: FitArticleResult;

    if (!ai) {
      result = fitWithInvertedPyramid(
        articleTitle,
        articleText,
        targetWords,
        originalWordCount,
        uiLang,
        isRegenerate,
        previousAttempt
      );
    } else {
      try {
        result = await runFitPass(
          ai,
          articleTitle,
          articleText,
          targetWords,
          originalWordCount,
          uiLang,
          isRegenerate,
          previousAttempt
        );

        const firstPassCount = countWords(result.paragraphs.join(' '));
        if (firstPassCount > targetWords && originalWordCount > targetWords) {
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
        }
      } catch {
        // Automatic fallback to key-free inverted pyramid engine if AI request fails
        result = fitWithInvertedPyramid(
          articleTitle,
          articleText,
          targetWords,
          originalWordCount,
          uiLang,
          isRegenerate,
          previousAttempt
        );
      }
    }

    const editedWordCount = countWords(result.paragraphs.join(' '));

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
