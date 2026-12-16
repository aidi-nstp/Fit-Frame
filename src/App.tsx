import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { HistoryScreen } from './components/HistoryScreen';
import { InputScreen } from './components/InputScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NewspaperBackdrop } from './components/NewspaperBackdrop';
import { ReviewScreen } from './components/ReviewScreen';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  SEED_HISTORY_RECORDS,
  countWords,
  formatArticleToText,
  parseBodyParagraphs,
} from './data/seedData';
import {
  createArticleRecord,
  deleteArticleRecord,
  ensureUserProfile,
  seedSampleArticlesForUser,
  subscribeUserArticles,
  updateArticleRecord,
  updateUserPreferences,
} from './firebase/articleService';
import { auth, googleProvider } from './firebase/config';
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
const EDIT_SYNC_DEBOUNCE_MS = 1500;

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
  const [articleTitle, setArticleTitle] = useState<string>('');
  const [articleText, setArticleText] = useState<string>('');
  const [targetWords, setTargetWords] = useState<number>(500);
  const [customTargetValue, setCustomTargetValue] = useState<string>('');
  const [isFitting, setIsFitting] = useState<boolean>(false);
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>(loadInitialHistory);
  const [cloudRecords, setCloudRecords] = useState<HistoryRecord[]>([]);
  const [reviewSession, setReviewSession] = useState<ReviewSession | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [isSeedingSamples, setIsSeedingSamples] = useState<boolean>(false);

  const langRef = useRef<Language>(lang);
  const themeRef = useRef<ThemeMode>(theme);
  const editSyncTimerRef = useRef<number | null>(null);

  langRef.current = lang;
  themeRef.current = theme;

  const copy = I18N[lang];

  const clearPendingEditSync = useCallback(() => {
    if (editSyncTimerRef.current !== null) {
      window.clearTimeout(editSyncTimerRef.current);
      editSyncTimerRef.current = null;
    }
  }, []);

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

  useEffect(() => {
    let unsubscribeArticles: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeArticles) {
        unsubscribeArticles();
        unsubscribeArticles = null;
      }

      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setCloudRecords([]);
        return;
      }

      unsubscribeArticles = subscribeUserArticles(currentUser.uid, (records) => {
        setCloudRecords(records);
      });

      try {
        const prefs = await ensureUserProfile(currentUser, langRef.current, themeRef.current);
        if (prefs) {
          setLang(prefs.preferredLang);
          setTheme(prefs.preferredTheme);
        }
      } catch (err) {
        console.error('Failed to sync user profile:', err);
      }
    });

    return () => {
      clearPendingEditSync();
      if (unsubscribeArticles) {
        unsubscribeArticles();
      }
      unsubscribeAuth();
    };
  }, [clearPendingEditSync]);

  const handleSignIn = useCallback(async () => {
    setErrorMessage(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setErrorMessage(err instanceof Error ? err.message : 'Sign-in failed.');
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    clearPendingEditSync();
    setErrorMessage(null);
    try {
      await signOut(auth);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  }, [clearPendingEditSync]);

  const handleChangeTheme = useCallback(
    (nextTheme: ThemeMode) => {
      setTheme(nextTheme);
      if (user) {
        void updateUserPreferences(user.uid, langRef.current, nextTheme).catch((err) => {
          console.error('Failed to update theme preference:', err);
        });
      }
    },
    [user]
  );

  const handleChangeLang = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      if (user) {
        void updateUserPreferences(user.uid, nextLang, themeRef.current).catch((err) => {
          console.error('Failed to update language preference:', err);
        });
      }
    },
    [user]
  );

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

      clearPendingEditSync();
      setReviewSession(newSession);
      if (user) {
        void createArticleRecord(user.uid, newRecord, userProvidedTitle).catch((err) => {
          console.error('Failed to save article to Firestore:', err);
        });
      } else {
        setHistoryRecords((prev) => [newRecord, ...prev]);
      }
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

      clearPendingEditSync();
      setReviewSession(updatedSession);

      if (user) {
        void updateArticleRecord(
          reviewSession.id,
          result.headline,
          result.paragraphs,
          result.editedWordCount,
          reviewSession.targetWords,
          result.desk
        ).catch((err) => {
          console.error('Failed to update regenerated article in Firestore:', err);
        });
      } else {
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
      }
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

      if (!reviewSession) return;

      if (user) {
        const hasNonEmptyParagraph = edited.paragraphs.some((p) => p.trim().length > 0);
        if (!hasNonEmptyParagraph) return;

        const targetId = reviewSession.id;
        const targetLimit = reviewSession.targetWords;
        const desk = reviewSession.desk;

        clearPendingEditSync();
        editSyncTimerRef.current = window.setTimeout(() => {
          editSyncTimerRef.current = null;
          void updateArticleRecord(
            targetId,
            edited.headline,
            edited.paragraphs,
            wordCount,
            targetLimit,
            desk
          ).catch((err) => {
            console.error('Failed to sync article edits to Firestore:', err);
          });
        }, EDIT_SYNC_DEBOUNCE_MS);
      } else {
        setHistoryRecords((prev) =>
          prev.map((rec) =>
            rec.id === reviewSession.id
              ? {
                  ...rec,
                  editedHeadline: edited.headline,
                  editedParagraphs: edited.paragraphs,
                  editedWordCount: wordCount,
                  status: wordCount <= rec.targetWords ? 'fit' : 'over',
                }
              : rec
          )
        );
      }
    },
    [reviewSession, user, clearPendingEditSync]
  );

  const handleNewArticle = () => {
    clearPendingEditSync();
    setErrorMessage(null);
    setArticleTitle('');
    setArticleText('');
    setScreen('input');
  };

  const handleClearInput = () => {
    setErrorMessage(null);
    setArticleTitle('');
    setArticleText('');
    setCustomTargetValue('');
    setTargetWords(500);
  };

  const handleNavigate = (nextScreen: Screen) => {
    setErrorMessage(null);
    setScreen(nextScreen);
  };

  const handleOpenHistoryRecord = (record: HistoryRecord) => {
    clearPendingEditSync();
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

  const handleDeleteRecord = useCallback(
    async (id: string) => {
      if (reviewSession?.id === id) {
        clearPendingEditSync();
        setReviewSession(null);
      }

      if (user) {
        try {
          await deleteArticleRecord(id);
        } catch (err) {
          console.error('Failed to delete article from Firestore:', err);
        }
      } else {
        setHistoryRecords((prev) => prev.filter((rec) => rec.id !== id));
      }
    },
    [user, reviewSession, clearPendingEditSync]
  );

  const handleSeedSamples = useCallback(async () => {
    if (!user || isSeedingSamples) return;
    setIsSeedingSamples(true);
    try {
      await seedSampleArticlesForUser(user.uid);
    } catch (err) {
      console.error('Failed to seed NSTP samples:', err);
    } finally {
      setIsSeedingSamples(false);
    }
  }, [user, isSeedingSamples]);

  const displayedRecords = user ? cloudRecords : historyRecords;

  return (
    <div className="relative min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <NewspaperBackdrop lang={lang} />

      <div className="relative z-20">
        <TopBar
          screen={screen}
          lang={lang}
          theme={theme}
          copy={copy}
          targetWords={reviewSession?.targetWords}
          userEmail={user?.email ?? null}
          userName={user?.displayName ?? null}
          authReady={authReady}
          isSigningIn={isSigningIn}
          onNavigate={handleNavigate}
          onChangeTheme={handleChangeTheme}
          onChangeLang={handleChangeLang}
          onNewArticle={handleNewArticle}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col">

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
          onClear={handleClearInput}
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
          records={displayedRecords}
          filter={historyFilter}
          lang={lang}
          copy={copy}
          isSignedIn={Boolean(user)}
          isSeedingSamples={isSeedingSamples}
          onChangeFilter={setHistoryFilter}
          onCopyRecord={handleCopyRecord}
          onOpenRecord={handleOpenHistoryRecord}
          onDeleteRecord={handleDeleteRecord}
          onSeedSamples={handleSeedSamples}
          onStartNew={handleNewArticle}
        />
      )}
      </div>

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
