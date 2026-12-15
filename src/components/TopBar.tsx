import React, { useState } from 'react';
import type { AppCopy } from '../i18n';
import type { Language, Screen, ThemeMode } from '../types';
import { NSTP_LOGO_URL } from '../data/seedData';

interface TopBarProps {
  screen: Screen;
  lang: Language;
  theme: ThemeMode;
  copy: AppCopy;
  targetWords?: number;
  userEmail?: string | null;
  userName?: string | null;
  authReady?: boolean;
  isSigningIn?: boolean;
  onNavigate: (screen: Screen) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeLang: (lang: Language) => void;
  onNewArticle: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  lang,
  theme,
  copy,
  targetWords,
  userEmail,
  userName,
  authReady = true,
  isSigningIn = false,
  onNavigate,
  onChangeTheme,
  onChangeLang,
  onNewArticle,
  onSignIn,
  onSignOut,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const containerWidth = screen === 'review' ? 'max-w-7xl' : 'max-w-6xl';
  const shortUserLabel = userName?.trim()
    ? userName.trim().split(/\s+/)[0]
    : userEmail?.split('@')[0] ?? '';

  return (
    <header className="w-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-3 sm:px-page-margin py-3 sm:py-gutter-md">
      <div className={`${containerWidth} mx-auto flex items-center justify-between gap-2 sm:gap-gutter-md`}>
        {/* Left: NSTP Logo + Divider + FitFrame Mark */}
        <div className="flex items-center gap-2 sm:gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className="inline-flex items-center px-2 py-1 sm:px-3 sm:py-1.5 rounded bg-light-surface-container-low dark:bg-dark-on-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
            aria-label="FitFrame Utama"
          >
            {!logoFailed ? (
              <img
                src={NSTP_LOGO_URL}
                alt="New Straits Times Press (NSTP)"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-7 sm:h-10 w-auto object-contain"
              />
            ) : (
              <span className="font-headline font-bold text-title-md text-light-on-surface px-1 whitespace-nowrap">
                NSTP
              </span>
            )}
          </button>

          <span className="w-px h-5 sm:h-7 bg-light-outline dark:bg-dark-outline shrink-0" aria-hidden="true" />

          <div className="flex items-center gap-1.5 sm:gap-gutter-sm min-w-0">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center text-on-primary shrink-0">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                view_column
              </span>
            </div>
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface tracking-tight whitespace-nowrap truncate">
              FitFrame
            </span>
          </div>
        </div>

        {/* Center: Desktop Primary Navigation (Mobile uses Fixed Bottom Tab Bar) */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => onNavigate('input')}
            aria-current={screen === 'input' ? 'page' : undefined}
            className={`inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              screen === 'input'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={screen === 'input' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-label text-label-md">{copy.navHome}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            aria-current={screen === 'history' ? 'page' : undefined}
            className={`inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              screen === 'history'
                ? 'bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={screen === 'history' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              history
            </span>
            <span className="font-label text-label-md">{copy.navHistory}</span>
          </button>
        </nav>

        {/* Right: Theme Switcher, Language Switcher, Auth Control, Desktop Contextual Status / Action */}
        <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          {/* Theme Switcher */}
          <div
            role="group"
            aria-label="Pilihan tema"
            className="inline-flex items-center p-0.5 sm:p-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-0.5 sm:gap-gutter-xs"
          >
            <button
              type="button"
              aria-label={copy.themeLightLabel}
              aria-pressed={theme === 'light'}
              onClick={() => onChangeTheme('light')}
              className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 sm:px-2.5 sm:py-1 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                theme === 'light'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                light_mode
              </span>
            </button>
            <button
              type="button"
              aria-label={copy.themeDarkLabel}
              aria-pressed={theme === 'dark'}
              onClick={() => onChangeTheme('dark')}
              className={`inline-flex items-center justify-center min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 sm:px-2.5 sm:py-1 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                theme === 'dark'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                dark_mode
              </span>
            </button>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Pilihan bahasa"
            className="inline-flex items-center p-0.5 sm:p-1 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-0.5 sm:gap-gutter-xs"
          >
            <button
              type="button"
              aria-pressed={lang === 'ms'}
              onClick={() => onChangeLang('ms')}
              className={`min-h-[36px] sm:min-h-0 px-2 sm:px-3 py-1 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                lang === 'ms'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-md">BM</span>
            </button>
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => onChangeLang('en')}
              className={`min-h-[36px] sm:min-h-0 px-2 sm:px-3 py-1 rounded-sm transition-colors duration-state-change ease-state-change cursor-pointer ${
                lang === 'en'
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-md">EN</span>
            </button>
          </div>

          {/* Firebase Google Auth Control */}
          {authReady && (
            userEmail ? (
              <div className="inline-flex items-center gap-1.5 shrink-0">
                <span
                  title={userEmail}
                  className="hidden xl:inline-block max-w-[110px] truncate font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  {shortUserLabel}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  aria-label={copy.signOutBtn}
                  title={`${copy.signOutBtn} (${userEmail})`}
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 px-2 sm:px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    logout
                  </span>
                  <span className="hidden sm:inline font-label text-label-md">{copy.signOutBtn}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={isSigningIn}
                aria-label={copy.signInBtn}
                className="inline-flex items-center justify-center gap-gutter-xs min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 px-2.5 sm:px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-60 transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  login
                </span>
                <span className="hidden sm:inline font-label text-label-md">{copy.signInBtn}</span>
              </button>
            )
          )}

          {screen === 'review' && typeof targetWords === 'number' && (
            <span
              role="status"
              className="hidden lg:inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border border-primary/30 whitespace-nowrap shrink-0"
            >
              <span className="font-mono text-mono-md tabular-nums">
                {copy.targetBadgePrefix} {targetWords.toLocaleString('en-US')} {copy.unitWords}
              </span>
            </span>
          )}

          {(screen === 'review' || screen === 'history') && (
            <button
              type="button"
              onClick={onNewArticle}
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">{copy.newArticleBtn}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
