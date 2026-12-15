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
  titleLabel: string;
  titlePlaceholder: string;
  inputPlaceholder: string;
  originalPrefix: string;
  unitWords: string;
  targetLabel: string;
  customLabel: string;
  customPlaceholder: string;
  clearBtn: string;
  submitBtn: string;
  processingBtn: string;
  // Screen 2
  targetBadgePrefix: string;
  originalColTitle: string;
  editedColTitle: string;
  editedTitlePlaceholder: string;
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
  emptyCloudHistoryTitle: string;
  emptyCloudHistorySubtitle: string;
  seedSamplesBtn: string;
  deleteBtn: string;
  signInBtn: string;
  signOutBtn: string;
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
    titleLabel: 'Tajuk Artikel (Pilihan — tidak dikira dalam had perkataan)',
    titlePlaceholder: 'Masukkan tajuk artikel, atau biarkan kosong untuk dijana automatik...',
    inputPlaceholder: 'Tampal teks isi artikel berita di sini...',
    originalPrefix: 'Asal:',
    unitWords: 'perkataan',
    targetLabel: 'Pilih Sasaran Patah Perkataan',
    customLabel: 'Lain-lain',
    customPlaceholder: 'cth. 800',
    clearBtn: 'Kosongkan',
    submitBtn: 'Olah Artikel',
    processingBtn: 'Sedang Mengolah...',
    targetBadgePrefix: 'Sasaran:',
    originalColTitle: 'Artikel Asal',
    editedColTitle: 'Hasil Olahan',
    editedTitlePlaceholder: 'Tajuk artikel...',
    statusFitLabel: 'Muat Frame',
    statusOverLabel: 'Melebihi Had',
    reeditBtn: 'Olah Semula',
    reeditingBtn: 'Mengolah Semula...',
    copyBtn: 'Salin Teks',
    editableAriaLabel: 'Teks isi hasil olahan yang boleh disunting',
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
    emptyCloudHistoryTitle: 'Belum ada artikel dalam sejarah awan anda',
    emptyCloudHistorySubtitle: 'Olah artikel baharu untuk menyimpannya ke Firestore atau muat contoh NSTP.',
    seedSamplesBtn: 'Muat 5 Contoh NSTP',
    deleteBtn: 'Padam',
    signInBtn: 'Log Masuk',
    signOutBtn: 'Keluar',
    openInReviewLabel: 'Buka dalam semakan',
    toastCopied: 'Teks berjaya disalin. Sedia ditampal ke layout.',
    toastCloseLabel: 'Tutup notifikasi',
    errorEmptyArticle: 'Sila tampal teks isi artikel berita sebelum mengolah.',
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
    titleLabel: 'Article Title (Optional — excluded from word count)',
    titlePlaceholder: 'Enter article title, or leave blank to auto-generate...',
    inputPlaceholder: 'Paste news article body text here...',
    originalPrefix: 'Original:',
    unitWords: 'words',
    targetLabel: 'Select Target Word Count',
    customLabel: 'Custom',
    customPlaceholder: 'e.g. 800',
    clearBtn: 'Clear',
    submitBtn: 'Fit Article',
    processingBtn: 'Fitting Article...',
    targetBadgePrefix: 'Target:',
    originalColTitle: 'Original Article',
    editedColTitle: 'Edited Result',
    editedTitlePlaceholder: 'Article title...',
    statusFitLabel: 'Fits Frame',
    statusOverLabel: 'Over Limit',
    reeditBtn: 'Re-edit',
    reeditingBtn: 'Re-editing...',
    copyBtn: 'Copy Text',
    editableAriaLabel: 'Editable summarized news body text',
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
    emptyCloudHistoryTitle: 'No saved articles in your cloud history yet',
    emptyCloudHistorySubtitle: 'Fit an article to save it to Firestore, or load the NSTP sample set.',
    seedSamplesBtn: 'Load 5 NSTP Samples',
    deleteBtn: 'Delete',
    signInBtn: 'Sign In',
    signOutBtn: 'Sign Out',
    openInReviewLabel: 'Open in review',
    toastCopied: 'Text copied. Ready to paste into layout.',
    toastCloseLabel: 'Close notification',
    errorEmptyArticle: 'Please paste your news article body text before fitting.',
    errorInvalidTarget: 'Please enter a target word count between 30 and 20,000.',
  },
};
