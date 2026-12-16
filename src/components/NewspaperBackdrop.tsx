import React from 'react';
import type { Language } from '../types';

interface NewspaperBackdropProps {
  lang: Language;
}

export const NewspaperBackdrop: React.FC<NewspaperBackdropProps> = ({ lang }) => {
  const isMs = lang === 'ms';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Subtle full-width broadsheet column hairline texture */}
      <div
        className="absolute inset-0 opacity-[0.28] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to right, transparent, transparent 159px, rgba(148, 163, 184, 0.14) 159px, rgba(148, 163, 184, 0.14) 160px)',
        }}
      />

      {/* Top-to-bottom subtle ambient vignette so center workspace stays crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-light-surface/60 dark:to-dark-surface/70" />

      {/* LEFT EDITORIAL BROADSHEET COLUMN */}
      <aside
        className="hidden xl:flex flex-col gap-5 fixed top-[96px] -left-3 w-[245px] 2xl:w-[305px] pl-7 pr-6 py-5 rounded-sm border border-light-outline/35 dark:border-dark-outline/35 bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/30 -rotate-[3.5deg] origin-top-left text-light-on-surface/[0.28] dark:text-dark-on-surface/[0.22]"
        style={{
          maskImage: 'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 65%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 65%, transparent 100%)',
        }}
      >
        {/* Broadsheet Folio & Double Rule */}
        <div className="border-t-2 border-b border-light-outline/50 dark:border-dark-outline/50 py-1.5 flex items-center justify-between font-mono text-[10px] tracking-widest uppercase">
          <span>{isMs ? 'Edisi Cetak · NSTP' : 'Print Edition · NSTP'}</span>
          <span>01</span>
        </div>

        {/* Lead Broadsheet Article */}
        <article className="flex flex-col gap-2.5">
          <p className="font-label text-[10px] tracking-[0.18em] uppercase text-light-on-surface-variant/[0.45] dark:text-dark-on-surface-variant/[0.35]">
            {isMs ? 'Laporan Khas · Bilik Berita' : 'Special Report · Newsroom'}
          </p>
          <h3 className="font-display text-[21px] leading-[26px] font-bold text-light-on-surface/[0.36] dark:text-dark-on-surface/[0.28]">
            {isMs
              ? 'Ketepatan Susun Atur Memacu Kualiti Terbitan Harian'
              : 'Editorial Layout Precision Drives Daily Print Clarity'}
          </h3>
          <div className="border-t border-light-outline/40 dark:border-dark-outline/40 pt-2.5 text-[11.5px] leading-[18px] font-body text-justify">
            <p>
              <span className="float-left font-display text-[30px] leading-[26px] font-bold pr-1.5 pt-0.5 text-light-on-surface/[0.38] dark:text-dark-on-surface/[0.30]">
                {isMs ? 'K' : 'K'}
              </span>
              {isMs
                ? 'UALA LUMPUR: Penyuntingan berita mengikut ruang kolum bercetak memastikan setiap fakta utama, angka rasmi dan petikan sumber disampaikan dengan padat tanpa mengorbankan konteks penceritaan.'
                : 'UALA LUMPUR: Shaping newsroom dispatches to fit print column frames ensures that verified figures, key attributions and core context reach readers with zero wasted space.'}
            </p>
          </div>
        </article>

        {/* Miniature Broadsheet Press Frame Graphic */}
        <div className="border border-light-outline/45 dark:border-dark-outline/40 rounded-sm p-2.5 flex flex-col gap-2 bg-light-surface-container-high/[0.35] dark:bg-dark-surface-container/[0.28]">
          <div className="grid grid-cols-3 gap-1.5 h-16">
            <div className="col-span-2 border border-dashed border-light-outline/50 dark:border-dark-outline/45 p-1.5 flex flex-col justify-between">
              <div className="h-1.5 w-4/5 bg-current opacity-35 rounded-xs" />
              <div className="space-y-1">
                <div className="h-1 w-full bg-current opacity-25 rounded-xs" />
                <div className="h-1 w-11/12 bg-current opacity-25 rounded-xs" />
                <div className="h-1 w-3/4 bg-current opacity-25 rounded-xs" />
              </div>
            </div>
            <div className="border border-light-outline/45 dark:border-dark-outline/40 p-1.5 flex flex-col justify-between">
              <div className="h-6 w-full bg-current opacity-15 rounded-xs" />
              <div className="h-1 w-full bg-current opacity-25 rounded-xs" />
            </div>
          </div>
          <span className="font-display italic text-[10.5px] leading-tight">
            {isMs
              ? 'Rajah 1 — Grid imbangan kolum had perkataan muka akhbar.'
              : 'Fig. 1 — Broadsheet column balance and frame word-count grid.'}
          </span>
        </div>

        {/* Secondary Brief */}
        <article className="border-t border-light-outline/40 dark:border-dark-outline/40 pt-3 flex flex-col gap-1.5">
          <h4 className="font-display text-[15px] leading-[20px] font-semibold text-light-on-surface/[0.34] dark:text-dark-on-surface/[0.26]">
            {isMs
              ? 'Piramid Terbalik Kekal Teras Penulisan Pantas'
              : 'Inverted Pyramid Remains Core of Wire Copy'}
          </h4>
          <p className="text-[11px] leading-[17px] font-body text-justify">
            {isMs
              ? 'Maklumat paling kritikal diletakkan pada perenggan pembukaan supaya pembaca memperoleh intipati utama walaupun ruang kolum terhad kepada 500 patah perkataan.'
              : 'Critical facts open every dispatch so readers grasp the core development immediately, even when layout columns tighten to 500 words.'}
          </p>
        </article>
      </aside>

      {/* RIGHT EDITORIAL BROADSHEET COLUMN */}
      <aside
        className="hidden xl:flex flex-col gap-5 fixed top-[96px] -right-3 w-[245px] 2xl:w-[305px] pr-7 pl-6 py-5 rounded-sm border border-light-outline/35 dark:border-dark-outline/35 bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/30 rotate-[3.5deg] origin-top-right text-light-on-surface/[0.28] dark:text-dark-on-surface/[0.22]"
        style={{
          maskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 65%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.8) 65%, transparent 100%)',
        }}
      >
        {/* Broadsheet Folio & Double Rule */}
        <div className="border-t-2 border-b border-light-outline/50 dark:border-dark-outline/50 py-1.5 flex items-center justify-between font-mono text-[10px] tracking-widest uppercase">
          <span>04</span>
          <span>{isMs ? 'Meja Rencana · Arkib' : 'Editorial Desk · Archive'}</span>
        </div>

        {/* Two-Column News Snippet */}
        <div className="grid grid-cols-2 gap-3 border-b border-light-outline/40 dark:border-dark-outline/40 pb-4">
          <div className="flex flex-col gap-1.5">
            <h4 className="font-display text-[14px] leading-[18px] font-bold text-light-on-surface/[0.35] dark:text-dark-on-surface/[0.27]">
              {isMs ? 'Ekonomi Serantau Catat Momentum Stabil' : 'Regional Economy Posts Steady Gains'}
            </h4>
            <p className="text-[10.5px] leading-[16px] font-body text-justify">
              {isMs
                ? 'Sektor perkhidmatan dan pelaburan domestik terus menjadi pemacu utama pertumbuhan suku tahunan negara.'
                : 'Domestic services and capital investment continue to anchor quarterly growth across key industrial corridors.'}
            </p>
          </div>
          <div className="border-l border-light-outline/40 dark:border-dark-outline/40 pl-3 flex flex-col gap-1.5">
            <h4 className="font-display text-[14px] leading-[18px] font-bold text-light-on-surface/[0.35] dark:text-dark-on-surface/[0.27]">
              {isMs ? 'Inisiatif Hijau Bandar Raya' : 'Urban Green Corridor Rollout'}
            </h4>
            <p className="text-[10.5px] leading-[16px] font-body text-justify">
              {isMs
                ? 'Rangkaian bas elektrik diperluas bagi menyokong sasaran pengangkutan rendah karbon menjelang akhir tahun.'
                : 'Expanded electric transit fleets enter service to support low-carbon commuter targets this quarter.'}
            </p>
          </div>
        </div>

        {/* Editorial Pull Quote Block */}
        <blockquote className="border-y border-light-outline/45 dark:border-dark-outline/40 py-3 px-1 text-center flex flex-col gap-1.5">
          <p className="font-display italic text-[15px] leading-[21px] text-light-on-surface/[0.35] dark:text-dark-on-surface/[0.28]">
            {isMs
              ? '“Setiap patah perkataan di halaman hadapan membawa nilai ketepatan dan kepercayaan pembaca.”'
              : '“Every word placed inside a front-page frame carries the weight of editorial trust.”'}
          </p>
          <span className="font-mono text-[9.5px] tracking-widest uppercase">
            {isMs ? 'Panduan Gaya Berita' : 'Newsroom Stylebook'}
          </span>
        </blockquote>

        {/* Lower Dispatch List */}
        <div className="flex flex-col gap-2.5 text-[11px] leading-[16px]">
          <div className="flex items-center justify-between font-mono text-[10px] border-b border-light-outline/35 dark:border-dark-outline/35 pb-1">
            <span>{isMs ? 'Ringkasan Meja' : 'Desk Briefs'}</span>
            <span>500 · 750 · 1,000</span>
          </div>
          <p className="text-justify">
            {isMs
              ? 'Semakan akhir penyunting memastikan tajuk utama kekal berasingan daripada kiraan isi berita sebelum dihantar ke pasukan grafik susun atur.'
              : 'Final sub-editor review keeps headlines separate from body word counts before handoff to layout pagination.'}
          </p>
          <div className="pt-1 flex items-center justify-between font-mono text-[10px] opacity-75">
            <span>+</span>
            <span>{isMs ? 'SUSUN ATUR AKHBAR' : 'PRESS LAYOUT'}</span>
            <span>+</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
