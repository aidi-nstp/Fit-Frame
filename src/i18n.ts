import type { Language } from './types';

export interface AppCopy {
  navHome: string;
  navReview: string;
  navHistory: string;
  navNew: string;
  themeLightLabel: string;
  themeDarkLabel: string;
  newArticleBtn: string;
  // Screen 1
  inputHeading: string;
  inputPlaceholder: string;
  originalPrefix: string;
  unitWords: string;
  targetLabel: string;
  customLabel: string;
  customPlaceholder: string;
  submitBtn: string;
  processingBtn: string;
  // Screen 2
  targetBadgePrefix: string;
  originalColTitle: string;
  editedColTitle: string;
  statusFitLabel: string;
  statusOverLabel: string;
  reeditBtn: string;
  reeditingBtn: string;
  copyBtn: string;
  editableAriaLabel: string;
  // Screen 3
  historyTitle: string;
  historySubtitle: string;
  filterAll: string;
  filterFit: string;
  filterOver: string;
  thArticle: string;
  thOriginal: string;
  thEdited: string;
  thStatus: string;
  thActions: string;
  emptyHistoryTitle: string;
  emptyHistorySubtitle: string;
  openInReviewLabel: string;
  // Toast & errors
  toastCopied: string;
  toastCloseLabel: string;
  errorEmptyArticle: string;
  errorInvalidTarget: string;
}

export const I18N: Record<Language, AppCopy> = {
  ms: {
    navHome: 'Utama',
    navReview: 'Semakan',
    navHistory: 'Sejarah',
    navNew: 'Baharu',
    themeLightLabel: 'Mod Cerah',
    themeDarkLabel: 'Mod Gelap',
    newArticleBtn: 'Artikel Baharu',
    inputHeading: 'Tampal artikel anda untuk diolah mengikut had frame',
    inputPlaceholder: 'Tampal teks artikel berita di sini...',
    originalPrefix: 'Asal:',
    unitWords: 'perkataan',
    targetLabel: 'Pilih Sasaran Patah Perkataan',
    customLabel: 'Lain-lain',
    customPlaceholder: 'cth. 800',
    submitBtn: 'Olah Artikel',
    processingBtn: 'Sedang Mengolah...',
    targetBadgePrefix: 'Sasaran:',
    originalColTitle: 'Artikel Asal',
    editedColTitle: 'Hasil Olahan',
    statusFitLabel: 'Muat Frame',
    statusOverLabel: 'Melebihi Had',
    reeditBtn: 'Olah Semula',
    reeditingBtn: 'Mengolah Semula...',
    copyBtn: 'Salin Teks',
    editableAriaLabel: 'Teks hasil olahan yang boleh disunting',
    historyTitle: 'Sejarah Olahan',
    historySubtitle: 'Rekod artikel yang telah diolah mengikut had frame susun atur surat khabar.',
    filterAll: 'Semua',
    filterFit: 'Muat Frame',
    filterOver: 'Melebihi Had',
    thArticle: 'Artikel & Meja',
    thOriginal: 'Asal',
    thEdited: 'Hasil / Sasaran',
    thStatus: 'Status Frame',
    thActions: 'Tindakan',
    emptyHistoryTitle: 'Tiada rekod untuk penapis ini',
    emptyHistorySubtitle: 'Cuba pilih penapis status lain atau olah artikel baharu.',
    openInReviewLabel: 'Buka dalam semakan',
    toastCopied: 'Teks berjaya disalin. Sedia ditampal ke layout.',
    toastCloseLabel: 'Tutup notifikasi',
    errorEmptyArticle: 'Sila tampal teks artikel berita sebelum mengolah.',
    errorInvalidTarget: 'Sila masukkan sasaran patah perkataan antara 30 hingga 20,000.',
  },
  en: {
    navHome: 'Home',
    navReview: 'Review',
    navHistory: 'History',
    navNew: 'New',
    themeLightLabel: 'Light Mode',
    themeDarkLabel: 'Dark Mode',
    newArticleBtn: 'New Article',
    inputHeading: 'Paste your article to edit to fit your frame limit',
    inputPlaceholder: 'Paste news article text here...',
    originalPrefix: 'Original:',
    unitWords: 'words',
    targetLabel: 'Select Target Word Count',
    customLabel: 'Custom',
    customPlaceholder: 'e.g. 800',
    submitBtn: 'Fit Article',
    processingBtn: 'Fitting Article...',
    targetBadgePrefix: 'Target:',
    originalColTitle: 'Original Article',
    editedColTitle: 'Edited Result',
    statusFitLabel: 'Fits Frame',
    statusOverLabel: 'Over Limit',
    reeditBtn: 'Re-edit',
    reeditingBtn: 'Re-editing...',
    copyBtn: 'Copy Text',
    editableAriaLabel: 'Editable summarized news text',
    historyTitle: 'Edit History',
    historySubtitle: 'Archive of articles trimmed to fit newspaper layout frame word limits.',
    filterAll: 'All',
    filterFit: 'Fits Frame',
    filterOver: 'Over Limit',
    thArticle: 'Article & Desk',
    thOriginal: 'Original',
    thEdited: 'Edited / Target',
    thStatus: 'Frame Status',
    thActions: 'Actions',
    emptyHistoryTitle: 'No records match this filter',
    emptyHistorySubtitle: 'Try selecting another status filter or fitting a new article.',
    openInReviewLabel: 'Open in review',
    toastCopied: 'Text copied. Ready to paste into layout.',
    toastCloseLabel: 'Close notification',
    errorEmptyArticle: 'Please paste your news article text before fitting.',
    errorInvalidTarget: 'Please enter a target word count between 30 and 20,000.',
  },
};
