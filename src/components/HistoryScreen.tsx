import React from 'react';
import type { AppCopy } from '../i18n';
import type { HistoryFilter, HistoryRecord, Language } from '../types';

interface HistoryScreenProps {
  records: HistoryRecord[];
  filter: HistoryFilter;
  lang: Language;
  copy: AppCopy;
  isSignedIn: boolean;
  isSeedingSamples: boolean;
  onChangeFilter: (filter: HistoryFilter) => void;
  onCopyRecord: (record: HistoryRecord) => void;
  onOpenRecord: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onSeedSamples: () => void;
  onStartNew: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  records,
  filter,
  lang,
  copy,
  isSignedIn,
  isSeedingSamples,
  onChangeFilter,
  onCopyRecord,
  onOpenRecord,
  onDeleteRecord,
  onSeedSamples,
  onStartNew,
}) => {
  const fitCount = records.filter((r) => r.status === 'fit').length;
  const overCount = records.filter((r) => r.status === 'over').length;

  const filteredRecords = records.filter((record) => {
    if (filter === 'all') return true;
    return record.status === filter;
  });

  const filterButtons: { key: HistoryFilter; label: string; count: number }[] = [
    { key: 'all', label: copy.filterAll, count: records.length },
    { key: 'fit', label: copy.filterFit, count: fitCount },
    { key: 'over', label: copy.filterOver, count: overCount },
  ];

  const isCloudEmpty = isSignedIn && records.length === 0;

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-page-margin pt-5 sm:pt-section pb-24 flex flex-col gap-gutter-md sm:gap-gutter-lg">
      {/* Page Title & Filter Row */}
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {copy.historyTitle}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {copy.historySubtitle}
          </p>
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-gutter-sm w-full sm:w-auto">
          {filterButtons.map((btn) => {
            const isActive = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChangeFilter(btn.key)}
                className={`min-h-[44px] sm:min-h-0 inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded border transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline dark:border-dark-outline hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                }`}
              >
                <span className="font-label text-label-md tabular-nums">
                  {btn.label} ({btn.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* History List Card */}
      <section className="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        {isCloudEmpty ? (
          <div className="px-6 py-12 text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[28px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              cloud_done
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {copy.emptyCloudHistoryTitle}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              {copy.emptyCloudHistorySubtitle}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={onStartNew}
                className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary/90 transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-lg">{copy.newArticleBtn}</span>
              </button>
              <button
                type="button"
                onClick={onSeedSamples}
                disabled={isSeedingSamples}
                className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-4 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-60 transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  library_add
                </span>
                <span className="font-label text-label-md">{copy.seedSamplesBtn}</span>
              </button>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-12 text-center flex flex-col items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-[28px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              history
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {copy.emptyHistoryTitle}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {copy.emptyHistorySubtitle}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (Zero horizontal table overflow) */}
            <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredRecords.map((record) => {
                const isFit = record.status === 'fit';
                const timestamp =
                  lang === 'ms' ? record.createdAtLabelMs : record.createdAtLabelEn;
                return (
                  <article key={record.id} className="p-4 flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenRecord(record)}
                        title={copy.openInReviewLabel}
                        className="text-left font-display text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-primary transition-colors duration-state-change text-balance cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {record.editedHeadline || record.originalHeadline}
                      </button>
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {timestamp} • {record.desk}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {copy.thOriginal}: {record.originalWordCount.toLocaleString('en-US')}
                        </span>
                        <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                          ·
                        </span>
                        <span
                          className={
                            isFit
                              ? 'text-light-on-surface dark:text-dark-on-surface'
                              : 'text-error'
                          }
                        >
                          {record.editedWordCount.toLocaleString('en-US')} /{' '}
                          {record.targetWords.toLocaleString('en-US')}
                        </span>
                      </div>

                      <span
                        role="status"
                        className={`inline-flex items-center gap-gutter-xs px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                          isFit
                            ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-secondary/30'
                            : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-error/30'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          {isFit ? 'check_circle' : 'warning'}
                        </span>
                        <span className="font-label text-label-md">
                          {isFit ? copy.statusFitLabel : copy.statusOverLabel}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onCopyRecord(record)}
                        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-3.5 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          content_copy
                        </span>
                        <span className="font-label text-label-md">{copy.copyBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(record.id)}
                        aria-label={copy.deleteBtn}
                        title={copy.deleteBtn}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-error hover:border-error/50 transition-colors duration-state-change cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          delete
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Data Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                    <th scope="col" className="px-6 py-3.5">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.thArticle}
                      </span>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.thOriginal}
                      </span>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.thEdited}
                      </span>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.thStatus}
                      </span>
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {copy.thActions}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {filteredRecords.map((record) => {
                    const isFit = record.status === 'fit';
                    const timestamp =
                      lang === 'ms' ? record.createdAtLabelMs : record.createdAtLabelEn;
                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high/50 transition-colors duration-state-change"
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => onOpenRecord(record)}
                              title={copy.openInReviewLabel}
                              className="text-left font-display text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-primary transition-colors duration-state-change text-balance cursor-pointer focus-visible:outline-none focus-visible:underline"
                            >
                              {record.editedHeadline || record.originalHeadline}
                            </button>
                            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {timestamp} • {record.desk}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {record.originalWordCount.toLocaleString('en-US')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`font-mono text-mono-md tabular-nums ${
                              isFit
                                ? 'text-light-on-surface dark:text-dark-on-surface'
                                : 'text-error'
                            }`}
                          >
                            {record.editedWordCount.toLocaleString('en-US')} /{' '}
                            {record.targetWords.toLocaleString('en-US')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            role="status"
                            className={`inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full border whitespace-nowrap ${
                              isFit
                                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-secondary/30'
                                : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-error/30'
                            }`}
                          >
                            <span
                              className="material-symbols-outlined text-[15px]"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                              aria-hidden="true"
                            >
                              {isFit ? 'check_circle' : 'warning'}
                            </span>
                            <span className="font-label text-label-md">
                              {isFit ? copy.statusFitLabel : copy.statusOverLabel}
                            </span>
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => onCopyRecord(record)}
                              className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                content_copy
                              </span>
                              <span className="font-label text-label-md">{copy.copyBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(record.id)}
                              aria-label={copy.deleteBtn}
                              title={copy.deleteBtn}
                              className="inline-flex items-center justify-center p-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-error hover:border-error/50 transition-colors duration-state-change cursor-pointer shrink-0"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
};
