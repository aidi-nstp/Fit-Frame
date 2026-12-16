import React from 'react';
import type { AppCopy } from '../i18n';
import { countWords } from '../data/seedData';

interface InputScreenProps {
  articleTitle: string;
  articleText: string;
  targetWords: number;
  customTargetValue: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  copy: AppCopy;
  onChangeTitle: (value: string) => void;
  onChangeArticle: (value: string) => void;
  onSelectPreset: (target: number) => void;
  onChangeCustomTarget: (value: string) => void;
  onClear: () => void;
  onSubmit: () => void;
}

const PRESETS = [500, 750, 1000];

export const InputScreen: React.FC<InputScreenProps> = ({
  articleTitle,
  articleText,
  targetWords,
  customTargetValue,
  isSubmitting,
  errorMessage,
  copy,
  onChangeTitle,
  onChangeArticle,
  onSelectPreset,
  onChangeCustomTarget,
  onClear,
  onSubmit,
}) => {
  // Title is intentionally excluded from the article word count
  const wordCount = countWords(articleText);
  const isCustomActive = customTargetValue.trim() !== '';
  const canClear =
    articleTitle.length > 0 ||
    articleText.length > 0 ||
    customTargetValue.length > 0 ||
    targetWords !== 500 ||
    errorMessage !== null;

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-page-margin pt-5 sm:py-section pb-24 sm:pb-section flex flex-col justify-start sm:justify-center gap-gutter-md sm:gap-gutter-lg">
      {/* Heading */}
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-display text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px] font-bold tracking-tight text-primary text-balance">
          Fit Text To Frame
        </h1>
        <p className="font-headline text-title-md sm:text-headline-md font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
          {copy.inputHeading}
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {/* Title Input Window (Excluded from Word Count) */}
        <section className="flex flex-col rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant focus-within:border-primary/70 transition-colors duration-state-change overflow-hidden">
          <label
            htmlFor="article-title-input"
            className="px-4 sm:px-gutter-lg pt-3 pb-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {copy.titleLabel}
          </label>
          <input
            id="article-title-input"
            type="text"
            value={articleTitle}
            onChange={(e) => onChangeTitle(e.target.value)}
            disabled={isSubmitting}
            placeholder={copy.titlePlaceholder}
            className="w-full bg-transparent border-0 px-4 sm:px-gutter-lg pb-3.5 pt-1 text-light-on-surface dark:text-dark-on-surface font-display text-headline-md placeholder-light-on-surface-variant/70 dark:placeholder-dark-on-surface-variant/70 focus:ring-0 focus:outline-none disabled:opacity-60"
          />
        </section>

        {/* Article Body Input Card */}
        <section className="relative flex flex-col rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant focus-within:border-primary/70 transition-colors duration-state-change overflow-hidden">
          <label htmlFor="article-textarea" className="sr-only">
            {copy.inputPlaceholder}
          </label>
          <textarea
            id="article-textarea"
            rows={10}
            value={articleText}
            onChange={(e) => onChangeArticle(e.target.value)}
            disabled={isSubmitting}
            placeholder={copy.inputPlaceholder}
            className="w-full min-h-[200px] sm:min-h-[320px] resize-y sm:resize-none bg-transparent border-0 p-4 sm:p-gutter-lg text-light-on-surface dark:text-dark-on-surface font-body text-body-md sm:text-body-lg placeholder-light-on-surface-variant dark:placeholder-dark-on-surface-variant focus:ring-0 focus:outline-none disabled:opacity-60"
          />

          {/* Bottom bar: Clear/Reset button + body word counter */}
          <div className="flex items-center justify-between gap-gutter-sm px-4 sm:px-gutter-lg py-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
            <button
              type="button"
              disabled={isSubmitting || !canClear}
              onClick={onClear}
              className="min-h-[36px] sm:min-h-0 inline-flex items-center gap-gutter-xs px-2.5 py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-error hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                ink_eraser
              </span>
              <span className="font-label text-label-md">{copy.clearBtn}</span>
            </button>

            <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {copy.originalPrefix} {wordCount.toLocaleString('en-US')} {copy.unitWords}
            </span>
          </div>
        </section>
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

      {/* Target Word Count Selector & Primary Action */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
            {copy.targetLabel}
          </span>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-gutter-md">
            {/* Preset Target Options + Custom Input */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm">
              {PRESETS.map((preset) => {
                const isSelected = !isCustomActive && targetWords === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isSubmitting}
                    onClick={() => onSelectPreset(preset)}
                    className={`inline-flex items-center justify-center sm:justify-start gap-gutter-xs min-h-[44px] sm:min-h-0 px-3 sm:px-4 py-2 rounded border transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline dark:border-dark-outline hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="font-label text-label-lg tabular-nums">
                      {preset.toLocaleString('en-US')} {copy.unitWords}
                    </span>
                  </button>
                );
              })}

              {/* Custom Input */}
              <label className="inline-flex items-center justify-between sm:justify-start gap-gutter-sm sm:ml-2 min-h-[44px] sm:min-h-0 px-3 sm:px-0 py-1 sm:py-0 rounded sm:rounded-none bg-light-surface-container-low sm:bg-transparent dark:bg-dark-surface-container-low sm:dark:bg-transparent border sm:border-0 border-light-outline dark:border-dark-outline">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  {copy.customLabel}
                </span>
                <input
                  id="custom-target-input"
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={20000}
                  disabled={isSubmitting}
                  value={customTargetValue}
                  onChange={(e) => onChangeCustomTarget(e.target.value)}
                  placeholder={copy.customPlaceholder}
                  className="w-20 sm:w-28 px-2 sm:px-3 py-1.5 sm:py-2 rounded bg-transparent sm:bg-light-surface-container-low sm:dark:bg-dark-surface-container-low border-0 sm:border sm:border-light-outline sm:dark:border-dark-outline text-right sm:text-left text-light-on-surface dark:text-dark-on-surface placeholder-light-on-surface-variant dark:placeholder-dark-on-surface-variant font-mono text-mono-md tabular-nums focus:outline-none sm:focus:border-primary sm:focus:ring-1 sm:focus:ring-primary disabled:opacity-60"
                />
              </label>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onSubmit}
              className="w-full sm:w-auto min-h-[48px] sm:min-h-0 inline-flex items-center justify-center gap-gutter-sm px-6 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-70 disabled:cursor-wait"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                  <span className="font-label text-label-lg">{copy.processingBtn}</span>
                </>
              ) : (
                <>
                  <span className="font-label text-label-lg">{copy.submitBtn}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
