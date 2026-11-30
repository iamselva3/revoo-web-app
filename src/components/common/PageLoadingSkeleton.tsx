import React from 'react';
import { GenieLogo } from '../brand/GenieLogo';

interface PageLoadingSkeletonProps {
  title?: string;
  subtitle?: string;
  type?: 'generic' | 'brands' | 'models' | 'store' | 'home' | 'details';
}

export const PageLoadingSkeleton: React.FC<PageLoadingSkeletonProps> = ({
  title = 'Loading Genie…',
  subtitle = 'Preparing verified device rates & instant offers',
  type = 'generic',
}) => {
  const isHomeSplash = type === 'home';

  return (
    <div
      className={`w-full flex-1 flex flex-col items-center justify-center px-4 animate-fade-in max-w-6xl mx-auto ${
        isHomeSplash ? 'min-h-[88dvh] py-10' : 'min-h-[65vh] py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      {/* Aesthetic Genie Emblem & Orbital Ring Stage */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Ambient Genie aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full bg-gradient-to-tr from-amber-300/30 via-pink-400/20 to-violet-500/30 blur-2xl animate-pulse-subtle dark:from-amber-400/20 dark:via-pink-500/15 dark:to-violet-500/25"
        />

        {/* Twinkling magic sparkles */}
        <span
          aria-hidden="true"
          className="genie-sparkle absolute -top-2 -right-3 h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]"
        />
        <span
          aria-hidden="true"
          className="genie-sparkle absolute bottom-1 -left-4 h-1.5 w-1.5 rounded-full bg-pink-500 shadow-[0_0_8px_#ec4899]"
          style={{ animationDelay: '0.6s' }}
        />
        <span
          aria-hidden="true"
          className="genie-sparkle absolute -top-3 left-1 h-1.5 w-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_#8b5cf6]"
          style={{ animationDelay: '1.2s' }}
        />

        {/* Rotating conic halo around floating emblem */}
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div aria-hidden="true" className="genie-loader-ring absolute inset-0 rounded-full" />
          <div className="relative flex h-[82px] w-[82px] items-center justify-center rounded-full bg-white/95 p-3.5 shadow-[0_20px_50px_-14px_rgba(139,92,246,0.3)] ring-1 ring-slate-200/70 dark:bg-neutral-950/95 dark:ring-white/10 sm:h-[96px] sm:w-[96px] sm:p-4">
            <img
              src="/genie_emblem.png"
              alt="Genie"
              draggable={false}
              className="genie-loader-float h-full w-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Animated Genie Wordmark + Shimmer Progress Bar */}
      <div className="mt-6 flex flex-col items-center text-center max-w-md mx-auto">
        {isHomeSplash ? (
          <GenieLogo animateOnMount size="lg" />
        ) : (
          <h2 className="text-base sm:text-lg font-extrabold text-ink dark:text-white tracking-tight">
            {title}
          </h2>
        )}

        {/* Sleek gradient shimmer bar */}
        <div className="mt-4 h-1 w-44 overflow-hidden rounded-full bg-slate-200/80 dark:bg-neutral-800">
          <div className="genie-loader-shimmer h-full w-1/2 rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500" />
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-neutral-400 leading-relaxed">
          {isHomeSplash ? 'Instant valuations • Free doorstep pickup across Tamil Nadu' : subtitle}
        </p>
      </div>

      {/* Subtle contextual skeletons only for inner listing views */}
      {type === 'brands' && (
        <div className="mt-8 w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white dark:bg-neutral-950 border border-slate-200/70 dark:border-neutral-800 shadow-xs flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-neutral-900" />
              <div className="w-20 h-3.5 bg-slate-100 dark:bg-neutral-900 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {type === 'models' && (
        <div className="mt-8 w-full max-w-4xl space-y-4 animate-pulse">
          <div className="h-12 w-full bg-slate-100 dark:bg-neutral-900 rounded-2xl" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="p-5 rounded-3xl bg-white dark:bg-neutral-950 border border-slate-200/70 dark:border-neutral-800 shadow-xs flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-20 h-24 rounded-xl bg-slate-100 dark:bg-neutral-900" />
                <div className="w-24 h-3.5 bg-slate-100 dark:bg-neutral-900 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}

      {type === 'store' && (
        <div className="mt-8 w-full space-y-6 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="p-4 rounded-3xl bg-white dark:bg-neutral-950 border border-slate-100 dark:border-neutral-800 shadow-xs space-y-3"
              >
                <div className="h-40 bg-slate-100 dark:bg-neutral-900 rounded-2xl" />
                <div className="w-3/4 h-4 bg-slate-100 dark:bg-neutral-900 rounded-full" />
                <div className="w-1/2 h-3 bg-slate-50 dark:bg-neutral-900 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
