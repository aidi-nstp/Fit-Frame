export type Screen = 'input' | 'review' | 'history';

export type Language = 'ms' | 'en';

export type ThemeMode = 'dark' | 'light';

export type FrameStatus = 'fit' | 'over';

export type HistoryFilter = 'all' | 'fit' | 'over';

export interface ArticleStructure {
  headline: string;
  paragraphs: string[];
}

export interface ReviewSession {
  id: string;
  revisionId: number;
  userProvidedTitle: boolean;
  originalText: string;
  original: ArticleStructure;
  originalWordCount: number;
  edited: ArticleStructure;
  editedWordCount: number;
  targetWords: number;
  desk: string;
}

export interface HistoryRecord {
  id: string;
  createdAtLabelMs: string;
  createdAtLabelEn: string;
  desk: string;
  originalText: string;
  originalHeadline: string;
  originalParagraphs: string[];
  originalWordCount: number;
  editedHeadline: string;
  editedParagraphs: string[];
  editedWordCount: number;
  targetWords: number;
  status: FrameStatus;
}
