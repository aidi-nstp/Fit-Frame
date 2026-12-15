import React, { useEffect, useRef, useState } from 'react';
import type { AppCopy } from '../i18n';
import type { ArticleStructure, ReviewSession } from '../types';
import { countWords, parseArticleText } from '../data/seedData';

interface ReviewScreenProps {
  session: ReviewSession;
  isRegenerating: boolean;
  errorMessage: string | null;
  copy: AppCopy;
  onUpdateEdited: (edited: ArticleStructure, wordCount: number) => void;
  onRegenerate: () => void;
  onCopyEdited: (textToCopy: string) => void;
}

type MobileTab = 'edited' | 'original';

export const ReviewScreen: React.FC<ReviewScreenProps> = ({
  session,
  isRegenerating,
  errorMessage,
  copy,
  onUpdateEdited,
  onRegenerate,
  onCopyEdited,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('edited');

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    el.innerHTML = '';
    if (session.edited.headline) {
      const h3 = document.createElement('h3');
      h3.className = 'font-display text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance';
      h3.textContent = session.edited.headline;
      el.appendChild(h3);
    }
    session.edited.paragraphs.forEach((paragraph) => {
      const p = document.createElement('p');
      p.className = 'font-body text-body-md sm:text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty';
      p.textContent = paragraph;
      el.appendChild(p);
    });
  }, [session.id, session.revisionId]);

  const handleEditorInput = () => {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerText;
    const parsed = parseArticleText(raw);
    const words = countWords(raw);
    onUpdateEdited(parsed, words);
  };

  const handleCopyClick = () => {
    const el = editorRef.current;
    const text = el
      ? el.innerText.trim()
      : [session.edited.headline, ...session.edited.paragraphs].filter(Boolean).join('\n\n');
    onCopyEdited(text);
  };

  const isFit = session.editedWordCount <= session.targetWords;

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-page-margin pt-4 sm:pt-gutter-lg pb-24 flex flex-col gap-gutter-md">
      {/* Mobile Target Banner & Segmented Tab Switcher */}
      <div className="lg:hidden flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-primary/30 whitespace-nowrap"
          >
            <span className="font-mono text-xs tabular-nums">
              {copy.targetBadgePrefix} {session.targetWords.toLocaleString('en-US')} {copy.unitWords}
            </span>
          </span>
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {session.desk}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Paparan semakan"
          className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'edited'}
            onClick={() => setMobileTab('edited')}
            className={`min-h-[44px] px-3 py-2 rounded-sm font-label text-label-md transition-colors duration-state-change cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mobileTab === 'edited'
                ? 'bg-primary text-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span>{copy.editedColTitle}</span>
            <span className="font-mono text-xs tabular-nums opacity-90">
              ({session.editedWordCount.toLocaleString('en-US')})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'original'}
            onClick={() => setMobileTab('original')}
            className={`min-h-[44px] px-3 py-2 rounded-sm font-label text-label-md transition-colors duration-state-change cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
              mobileTab === 'original'
                ? 'bg-primary text-on-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span>{copy.originalColTitle}</span>
            <span className="font-mono text-xs tabular-nums opacity-90">
              ({session.originalWordCount.toLocaleString('en-US')})
            </span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-gutter-sm px-4 py-3 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border border-error/30"
        >
          <span
            className="material-symbols-outlined text-[18px] shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            error
          </span>
          <span className="font-body text-body-md">{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        {/* LEFT COLUMN: Original Article */}
        <section
          className={`${
            mobileTab === 'original' ? 'flex' : 'hidden lg:flex'
          } flex-col rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden`}
        >
          <header className="flex items-center justify-between gap-gutter-sm px-4 sm:px-6 py-3 sm:py-4 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {copy.originalColTitle}
            </h1>
            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
              {session.originalWordCount.toLocaleString('en-US')} {copy.unitWords}
            </span>
          </header>

          <div className="flex-1 p-4 sm:p-6 overflow-y-auto max-h-[60vh] lg:max-h-[560px] flex flex-col gap-gutter-md">
            {session.original.headline && (
              <h2 className="font-display text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                {session.original.headline}
              </h2>
            )}
            {session.original.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="font-body text-body-md sm:text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* RIGHT COLUMN: Edited Result */}
        <section
          className={`${
            mobileTab === 'edited' ? 'flex' : 'hidden lg:flex'
          } flex-col rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden`}
        >
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm px-4 sm:px-6 py-3 sm:py-4 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {copy.editedColTitle}
            </h2>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs px-2.5 sm:px-3 py-1 rounded-full border whitespace-nowrap ${
                isFit
                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-secondary/30'
                  : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-error/30'
              }`}
            >
              <span
                className="material-symbols-outlined text-[15px] shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                {isFit ? 'check_circle' : 'warning'}
              </span>
              <span className="font-mono text-xs sm:text-mono-md tabular-nums">
                {session.editedWordCount.toLocaleString('en-US')} /{' '}
                {session.targetWords.toLocaleString('en-US')} {copy.unitWords} •{' '}
                {isFit ? copy.statusFitLabel : copy.statusOverLabel}
              </span>
            </span>
          </header>

          {/* Editable Summarized News Text */}
          <div className="relative flex-1 flex flex-col">
            <div
              ref={editorRef}
              contentEditable={!isRegenerating}
              suppressContentEditableWarning
              onInput={handleEditorInput}
              aria-label={copy.editableAriaLabel}
              className={`flex-1 p-4 sm:p-6 overflow-y-auto max-h-[55vh] lg:max-h-[480px] flex flex-col gap-gutter-md focus:outline-none focus:ring-1 focus:ring-inset focus:ring-primary/50 ${
                isRegenerating ? 'opacity-50 pointer-events-none' : ''
              }`}
            />
          </div>

          {/* Action Buttons Footer */}
          <footer className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-gutter-sm px-4 sm:px-6 py-3 sm:py-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <button
              type="button"
              disabled={isRegenerating}
              onClick={onRegenerate}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-wait"
            >
              {isRegenerating && (
                <span className="w-4 h-4 border-2 border-light-on-surface/30 dark:border-dark-on-surface/30 border-t-primary rounded-full animate-spin" />
              )}
              <span className="font-label text-label-lg">
                {isRegenerating ? copy.reeditingBtn : copy.reeditBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={isRegenerating}
              onClick={handleCopyClick}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded bg-secondary text-on-secondary hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                content_copy
              </span>
              <span className="font-label text-label-lg">{copy.copyBtn}</span>
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
};
