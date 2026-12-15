import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import {
  clampInt,
  isValidFirebaseId,
  MAX_DESK_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_HEADLINE_LENGTH,
  MAX_ORIGINAL_TEXT_LENGTH,
  MAX_TARGET_WORDS,
  MAX_WORD_COUNT,
  MIN_TARGET_WORDS,
  sanitizeParagraphs,
  sanitizeString,
} from './validation';
import type { HistoryRecord, Language, ThemeMode } from '../types';
import { SEED_HISTORY_RECORDS } from '../data/seedData';

interface FirestoreArticleDoc {
  ownerId: string;
  desk: string;
  originalText: string;
  originalHeadline: string;
  originalParagraphs: string[];
  originalWordCount: number;
  editedHeadline: string;
  editedParagraphs: string[];
  editedWordCount: number;
  targetWords: number;
  status: 'fit' | 'over';
  userProvidedTitle: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

interface FirestoreUserDoc {
  uid: string;
  displayName: string;
  email: string;
  preferredLang: Language;
  preferredTheme: ThemeMode;
}

function formatTimestampLabel(ts: Timestamp | undefined, lang: Language): string {
  if (!ts) {
    return lang === 'ms' ? 'Baru sahaja' : 'Just now';
  }
  const date = ts.toDate();
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (isToday) {
    return lang === 'ms' ? `Hari ini, ${time}` : `Today, ${time}`;
  }

  const datePart = date.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    day: 'numeric',
    month: 'short',
  });
  return `${datePart}, ${time}`;
}

export async function ensureUserProfile(
  user: User,
  fallbackLang: Language,
  fallbackTheme: ThemeMode
): Promise<{ preferredLang: Language; preferredTheme: ThemeMode } | null> {
  if (!isValidFirebaseId(user.uid) || !user.email) return null;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: sanitizeString(user.displayName || '', MAX_DISPLAY_NAME_LENGTH),
        email: sanitizeString(user.email, MAX_EMAIL_LENGTH),
        preferredLang: fallbackLang,
        preferredTheme: fallbackTheme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { preferredLang: fallbackLang, preferredTheme: fallbackTheme };
    }

    const data = snap.data() as Partial<FirestoreUserDoc>;
    return {
      preferredLang: data.preferredLang === 'en' ? 'en' : 'ms',
      preferredTheme: data.preferredTheme === 'light' ? 'light' : 'dark',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserPreferences(
  uid: string,
  preferredLang: Language,
  preferredTheme: ThemeMode
): Promise<void> {
  if (!isValidFirebaseId(uid)) return;
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      preferredLang,
      preferredTheme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export function subscribeUserArticles(
  uid: string,
  onRecords: (records: HistoryRecord[]) => void
): () => void {
  const articlesPath = 'articles';
  const q = query(
    collection(db, articlesPath),
    where('ownerId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<{ record: HistoryRecord; sortMs: number }> = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as FirestoreArticleDoc;
        const sortMs = data.createdAt ? data.createdAt.toMillis() : Date.now();
        items.push({
          sortMs,
          record: {
            id: docSnap.id,
            createdAtLabelMs: formatTimestampLabel(data.createdAt, 'ms'),
            createdAtLabelEn: formatTimestampLabel(data.createdAt, 'en'),
            desk: data.desk,
            originalText: data.originalText,
            originalHeadline: data.originalHeadline,
            originalParagraphs: data.originalParagraphs,
            originalWordCount: data.originalWordCount,
            editedHeadline: data.editedHeadline,
            editedParagraphs: data.editedParagraphs,
            editedWordCount: data.editedWordCount,
            targetWords: data.targetWords,
            status: data.status,
          },
        });
      });

      items.sort((a, b) => b.sortMs - a.sortMs);
      onRecords(items.map((item) => item.record));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, articlesPath);
    }
  );
}

export async function createArticleRecord(
  uid: string,
  record: HistoryRecord,
  userProvidedTitle: boolean
): Promise<void> {
  if (!isValidFirebaseId(uid) || !isValidFirebaseId(record.id)) return;
  const origParagraphs = sanitizeParagraphs(record.originalParagraphs);
  const editParagraphs = sanitizeParagraphs(record.editedParagraphs);
  const safeOrigText = sanitizeString(record.originalText, MAX_ORIGINAL_TEXT_LENGTH);

  if (!safeOrigText || origParagraphs.length === 0 || editParagraphs.length === 0) {
    return;
  }

  const docPath = `articles/${record.id}`;
  try {
    await setDoc(doc(db, 'articles', record.id), {
      ownerId: uid,
      desk: sanitizeString(record.desk || 'Meja Nasional', MAX_DESK_LENGTH) || 'Meja Nasional',
      originalText: safeOrigText,
      originalHeadline: sanitizeString(record.originalHeadline, MAX_HEADLINE_LENGTH),
      originalParagraphs: origParagraphs,
      originalWordCount: clampInt(record.originalWordCount, 1, MAX_WORD_COUNT),
      editedHeadline: sanitizeString(record.editedHeadline, MAX_HEADLINE_LENGTH),
      editedParagraphs: editParagraphs,
      editedWordCount: clampInt(record.editedWordCount, 0, MAX_WORD_COUNT),
      targetWords: clampInt(record.targetWords, MIN_TARGET_WORDS, MAX_TARGET_WORDS),
      status: record.status === 'over' ? 'over' : 'fit',
      userProvidedTitle,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateArticleRecord(
  articleId: string,
  editedHeadline: string,
  editedParagraphs: string[],
  editedWordCount: number,
  targetWords: number,
  desk?: string
): Promise<void> {
  if (!isValidFirebaseId(articleId)) return;
  const safeParagraphs = sanitizeParagraphs(editedParagraphs);
  if (safeParagraphs.length === 0) return;

  const docPath = `articles/${articleId}`;
  const safeWordCount = clampInt(editedWordCount, 0, MAX_WORD_COUNT);
  const status = safeWordCount <= targetWords ? 'fit' : 'over';

  try {
    const payload: Record<string, unknown> = {
      editedHeadline: sanitizeString(editedHeadline, MAX_HEADLINE_LENGTH),
      editedParagraphs: safeParagraphs,
      editedWordCount: safeWordCount,
      status,
      updatedAt: serverTimestamp(),
    };
    if (desk) {
      payload.desk = sanitizeString(desk, MAX_DESK_LENGTH) || 'Meja Nasional';
    }
    await updateDoc(doc(db, 'articles', articleId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteArticleRecord(articleId: string): Promise<void> {
  if (!isValidFirebaseId(articleId)) return;
  const docPath = `articles/${articleId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function seedSampleArticlesForUser(uid: string): Promise<void> {
  if (!isValidFirebaseId(uid)) return;
  const batch = writeBatch(db);
  const path = 'articles';

  try {
    SEED_HISTORY_RECORDS.slice(0, 5).forEach((sample, idx) => {
      const id = `sample-${uid.slice(0, 12)}-${idx + 1}-${Date.now()}`;
      const origParagraphs = sanitizeParagraphs(sample.originalParagraphs);
      const editParagraphs = sanitizeParagraphs(sample.editedParagraphs);
      if (origParagraphs.length === 0 || editParagraphs.length === 0) return;

      batch.set(doc(db, 'articles', id), {
        ownerId: uid,
        desk: sanitizeString(sample.desk, MAX_DESK_LENGTH),
        originalText: sanitizeString(sample.originalText, MAX_ORIGINAL_TEXT_LENGTH),
        originalHeadline: sanitizeString(sample.originalHeadline, MAX_HEADLINE_LENGTH),
        originalParagraphs: origParagraphs,
        originalWordCount: clampInt(sample.originalWordCount, 1, MAX_WORD_COUNT),
        editedHeadline: sanitizeString(sample.editedHeadline, MAX_HEADLINE_LENGTH),
        editedParagraphs: editParagraphs,
        editedWordCount: clampInt(sample.editedWordCount, 0, MAX_WORD_COUNT),
        targetWords: clampInt(sample.targetWords, MIN_TARGET_WORDS, MAX_TARGET_WORDS),
        status: sample.status,
        userProvidedTitle: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
