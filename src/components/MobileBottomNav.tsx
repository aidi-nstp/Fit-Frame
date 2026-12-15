import React from 'react';
import type { AppCopy } from '../i18n';
import type { Screen } from '../types';

interface MobileBottomNavProps {
  screen: Screen;
  hasReviewSession: boolean;
  copy: AppCopy;
  onNavigate: (screen: Screen) => void;
  onNewArticle: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  screen,
  hasReviewSession,
  copy,
  onNavigate,
  onNewArticle,
}) => {
  const showReviewTab = hasReviewSession;

  return (
    <nav
      aria-label="Navigasi mudah alih"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div
        className={`grid ${
          showReviewTab ? 'grid-cols-4' : 'grid-cols-3'
        } items-center h-16 px-2`}
      >
        <button
          type="button"
          onClick={() => onNavigate('input')}
          aria-current={screen === 'input' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded transition-colors duration-state-change cursor-pointer ${
            screen === 'input'
              ? 'text-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-[22px]"
            style={screen === 'input' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            home
          </span>
          <span className="font-label text-[11px] font-medium mt-0.5 whitespace-nowrap">
            {copy.navHome}
          </span>
        </button>

        {showReviewTab && (
          <button
            type="button"
            onClick={() => onNavigate('review')}
            aria-current={screen === 'review' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-[44px] rounded transition-colors duration-state-change cursor-pointer ${
              screen === 'review'
                ? 'text-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span
              className="material-symbols-outlined text-[22px]"
              style={screen === 'review' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              view_column
            </span>
            <span className="font-label text-[11px] font-medium mt-0.5 whitespace-nowrap">
              {copy.navReview}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('history')}
          aria-current={screen === 'history' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded transition-colors duration-state-change cursor-pointer ${
            screen === 'history'
              ? 'text-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <span
            className="material-symbols-outlined text-[22px]"
            style={screen === 'history' ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            history
          </span>
          <span className="font-label text-[11px] font-medium mt-0.5 whitespace-nowrap">
            {copy.navHistory}
          </span>
        </button>

        <button
          type="button"
          onClick={onNewArticle}
          className="flex flex-col items-center justify-center min-h-[44px] rounded text-light-on-surface-variant dark:text-dark-on-surface-variant active:text-primary transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            add_circle
          </span>
          <span className="font-label text-[11px] font-medium mt-0.5 whitespace-nowrap">
            {copy.navNew}
          </span>
        </button>
      </div>
    </nav>
  );
};
