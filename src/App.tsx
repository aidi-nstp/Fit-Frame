import { useCallback, useEffect, useState } from 'react';
import { HistoryScreen } from './components/HistoryScreen';
import { InputScreen } from './components/InputScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ReviewScreen } from './components/ReviewScreen';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_SAMPLE_BODY,
  DEFAULT_SAMPLE_TITLE,
  SEED_HISTORY_RECORDS,
  countWords,
  formatArticleToText,
  parseBodyParagraphs,
} from './data/seedData';
import { I18N } from './i18n';
import type {
  ArticleStructure,
  HistoryFilter,
  HistoryRecord,
  Language,
  ReviewSession,
  Screen,
  ThemeMode,
} from './types';

const STORAGE_THEME_KEY = 'fitframe_theme';
const STORAGE_LANG_KEY = 'fitframe_lang';
const STORAGE_HISTORY_KEY = 'fitframe_history_v1';

interface FitArticleApiResponse {
  headline: string;
  paragraphs: string[];
  desk: string;
  originalWordCount: number;
  editedWordCount: number;
  targetWords: number;
  error?: string;
}

function formatNowLabels(): { ms: string; en: string } {
  const now = new Date();
  const time = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return {
    ms: `Hari ini, ${time}`,
    en: `Today, ${time}`,
  };
}

function loadInitialHistory(): HistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return SEED_HISTORY_RECORDS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as HistoryRecord[];
    }
  } catch {
    // Ignore storage read errors
  }
  return SEED_HISTORY_RECORDS;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore
    }
    return 'dark';
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === 'ms' || saved === 'en') return saved;
    } catch {
      // Ignore
    }
    return 'ms';
  });

  const [screen, setScreen] = useState<Screen>('input');
  const [articleTitle, setArticleTitle] = useState<string>(DEFAULT_SAMPLE_TITLE);
  const [articleText, setArticleText] = useState<string>(DEFAULT_SAMPLE_BODY);
  const [targetWords, setTargetWords] = useState<number>(500);
  const [customTargetValue, setCustomTargetValue] = useState<string>('');
  const [isFitting, setIsFitting] = useState<boolean>(false);
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>(loadInitialHistory);
  const [reviewSession, setReviewSession] = useState<ReviewSession | null>(null);

  const copy = I18N[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [theme, lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyRecords));
    } catch {
      // Ignore
    }
  }, [historyRecords]);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
    } catch {
      // Clipboard fallback ignored if blocked
    }
    setToastVisible(true);
  }, []);

  const callFitApi = async (params: {
    title: string;
    text: string;
    target: number;
    isRegenerate?: boolean;
    previousAttempt?: string;
  }): Promise<FitArticleApiResponse> => {
    const response = await fetch('/api/fit-article', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        articleTitle: params.title,
        articleText: params.text,
        targetWords: params.target,
        uiLang: lang,
        isRegenerate: Boolean(params.isRegenerate),
        previousAttempt: params.previousAttempt,
      }),
    });

    const data = (await response.json()) as FitArticleApiResponse;
    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  };

  const handleFitArticle = async () => {
    setErrorMessage(null);
    const trimmedBody = articleText.trim();
    const trimmedTitle = articleTitle.trim();

    if (!trimmedBody) {
      setErrorMessage(copy.errorEmptyArticle);
      return;
    }

    const effectiveTarget =
      customTargetValue.trim() !== '' ? parseInt(customTargetValue, 10) : targetWords;

    if (!Number.isFinite(effectiveTarget) || effectiveTarget < 30 || effectiveTarget > 20000) {
      setErrorMessage(copy.errorInvalidTarget);
      return;
    }

    setTargetWords(effectiveTarget);
    setIsFitting(true);

    try {
      const result = await callFitApi({
        title: trimmedTitle,
        text: trimmedBody,
        target: effectiveTarget,
      });

      const originalParagraphs = parseBodyParagraphs(trimmedBody);
      const userProvidedTitle = trimmedTitle.length > 0;
      const sessionId = `article-${Date.now()}`;
      const newSession: ReviewSession = {
        id: sessionId,
        revisionId: 1,
        userProvidedTitle,
        originalText: trimmedBody,
        original: {
          headline: trimmedTitle,
          paragraphs: originalParagraphs,
        },
        originalWordCount: result.originalWordCount,
        edited: {
          headline: result.headline,
          paragraphs: result.paragraphs,
        },
        editedWordCount: result.editedWordCount,
        targetWords: result.targetWords,
        desk: result.desk,
      };

      const labels = formatNowLabels();
      const newRecord: HistoryRecord = {
        id: sessionId,
        createdAtLabelMs: labels.ms,
        createdAtLabelEn: labels.en,
        desk: result.desk,
        originalText: trimmedBody,
        originalHeadline: trimmedTitle || result.headline,
        originalParagraphs,
        originalWordCount: result.originalWordCount,
        editedHeadline: result.headline,
        editedParagraphs: result.paragraphs,
        editedWordCount: result.editedWordCount,
        targetWords: result.targetWords,
        status: result.editedWordCount <= result.targetWords ? 'fit' : 'over',
      };

      setReviewSession(newSession);
      setHistoryRecords((prev) => [newRecord, ...prev]);
      setScreen('review');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Ralat rangkaian.');
    } finally {
      setIsFitting(false);
    }
  };

  const handleRegenerate = async () => {
    if (!reviewSession) return;
    setErrorMessage(null);
    setIsRegenerating(true);

    try {
      const previousAttempt = reviewSession.edited.paragraphs.filter(Boolean).join('\n\n');
      const result = await callFitApi({
        title: reviewSession.userProvidedTitle ? reviewSession.edited.headline : '',
        text: reviewSession.originalText,
        target: reviewSession.targetWords,
        isRegenerate: true,
        previousAttempt,
      });

      const updatedSession: ReviewSession = {
        ...reviewSession,
        revisionId: reviewSession.revisionId + 1,
        edited: {
          headline: result.headline,
          paragraphs: result.paragraphs,
        },
        editedWordCount: result.editedWordCount,
        desk: result.desk,
      };

      setReviewSession(updatedSession);
      setHistoryRecords((prev) =>
        prev.map((rec) =>
          rec.id === reviewSession.id
            ? {
                ...rec,
                editedHeadline: result.headline,
                editedParagraphs: result.paragraphs,
                editedWordCount: result.editedWordCount,
                status: result.editedWordCount <= reviewSession.targetWords ? 'fit' : 'over',
              }
            : rec
        )
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Ralat rangkaian.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleUpdateEdited = useCallback(
    (edited: ArticleStructure, wordCount: number) => {
      setReviewSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          edited,
          editedWordCount: wordCount,
        };
      });

      setHistoryRecords((prev) => {
        if (!reviewSession) return prev;
        return prev.map((rec) =>
          rec.id === reviewSession.id
            ? {
                ...rec,
                editedHeadline: edited.headline,
                editedParagraphs: edited.paragraphs,
                editedWordCount: wordCount,
                status: wordCount <= rec.targetWords ? 'fit' : 'over',
              }
            : rec
        );
      });
    },
    [reviewSession]
  );

  const handleNewArticle = () => {
    setErrorMessage(null);
    setArticleTitle('');
    setArticleText('');
    setScreen('input');
  };

  const handleNavigate = (nextScreen: Screen) => {
    setErrorMessage(null);
    setScreen(nextScreen);
  };

  const handleOpenHistoryRecord = (record: HistoryRecord) => {
    setErrorMessage(null);
    const session: ReviewSession = {
      id: record.id,
      revisionId: 1,
      userProvidedTitle: Boolean(record.originalHeadline),
      originalText: record.originalText,
      original: {
        headline: record.originalHeadline,
        paragraphs: record.originalParagraphs,
      },
      originalWordCount: record.originalWordCount || countWords(record.originalText),
      edited: {
        headline: record.editedHeadline,
        paragraphs: record.editedParagraphs,
      },
      editedWordCount: record.editedWordCount,
      targetWords: record.targetWords,
      desk: record.desk,
    };
    setReviewSession(session);
    setScreen('review');
  };

  const handleCopyRecord = (record: HistoryRecord) => {
    const text = formatArticleToText({
      headline: record.editedHeadline,
      paragraphs: record.editedParagraphs,
    });
    copyToClipboard(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <TopBar
        screen={screen}
        lang={lang}
        theme={theme}
        copy={copy}
        targetWords={reviewSession?.targetWords}
        onNavigate={handleNavigate}
        onChangeTheme={setTheme}
        onChangeLang={setLang}
        onNewArticle={handleNewArticle}
      />

      {screen === 'input' && (
        <InputScreen
          articleTitle={articleTitle}
          articleText={articleText}
          targetWords={targetWords}
          customTargetValue={customTargetValue}
          isSubmitting={isFitting}
          errorMessage={errorMessage}
          copy={copy}
          onChangeTitle={setArticleTitle}
          onChangeArticle={setArticleText}
          onSelectPreset={(val) => {
            setCustomTargetValue('');
            setTargetWords(val);
            setErrorMessage(null);
          }}
          onChangeCustomTarget={(val) => {
            setCustomTargetValue(val);
            const parsed = parseInt(val, 10);
            if (!Number.isNaN(parsed) && parsed > 0) {
              setTargetWords(parsed);
            }
            setErrorMessage(null);
          }}
          onSubmit={handleFitArticle}
        />
      )}

      {screen === 'review' && reviewSession && (
        <ReviewScreen
          session={reviewSession}
          isRegenerating={isRegenerating}
          errorMessage={errorMessage}
          copy={copy}
          onUpdateEdited={handleUpdateEdited}
          onRegenerate={handleRegenerate}
          onCopyEdited={copyToClipboard}
        />
      )}

      {screen === 'history' && (
        <HistoryScreen
          records={historyRecords}
          filter={historyFilter}
          lang={lang}
          copy={copy}
          onChangeFilter={setHistoryFilter}
          onCopyRecord={handleCopyRecord}
          onOpenRecord={handleOpenHistoryRecord}
        />
      )}

      <MobileBottomNav
        screen={screen}
        hasReviewSession={Boolean(reviewSession)}
        copy={copy}
        onNavigate={handleNavigate}
        onNewArticle={handleNewArticle}
      />

      <Toast
        visible={toastVisible}
        message={copy.toastCopied}
        closeLabel={copy.toastCloseLabel}
        onClose={() => setToastVisible(false)}
      />
    </div>
  );
}
