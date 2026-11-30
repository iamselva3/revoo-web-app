import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, ShieldCheck, Zap } from 'lucide-react';

interface MobileSplashScreenProps {
  /** Whether initial home data has finished loading underneath. */
  isReady: boolean;
  /** Called once the user taps "Let's Get Started" (after exit transition completes). */
  onComplete: () => void;
}

const SPARKLE_STARS = [
  { top: '7%', left: '14%', size: 12, delay: '0.2s' },
  { top: '12%', right: '13%', size: 14, delay: '0.7s' },
  { top: '28%', left: '9%', size: 10, delay: '1.1s' },
  { top: '24%', right: '10%', size: 11, delay: '0.4s' },
  { top: '42%', left: '78%', size: 9, delay: '1.5s' },
];

const GENIE_LETTERS = ['G', 'e', 'n', 'i', 'e'] as const;

const FourPointStar: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = '#fde047',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 1.5 L14.6 9.4 L22.5 12 L14.6 14.6 L12 22.5 L9.4 14.6 L1.5 12 L9.4 9.4 Z"
      fill={color}
    />
  </svg>
);

const HandshakeIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 11L9 6L15 10L19 7C20.4 5.9 22.5 6 23.7 7.3L28 12L32 10"
      stroke="#facc15"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 17L9 20L15 24C16.2 24.8 17.8 24.4 18.6 23.2L19.5 22M19 14L24.5 18.8C25.5 19.7 27 19.5 27.8 18.4C28.4 17.5 28.2 16.2 27.3 15.5L22.5 11.4M16 18L20.5 21.8C21.5 22.6 23 22.4 23.7 21.4M13 20.5L16.8 23.4"
      stroke="#facc15"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.5 10.5L6.5 6.5M29.5 6.5L33.5 10.5"
      stroke="#fde047"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * First-visit animated splash screen shown exclusively on mobile web (< lg).
 * Plays the choreographed entrance (~1.9s), then fades out smoothly after 2 seconds
 * once initial home data is ready (or immediately on tap). Desktop & mobile-app stay untouched.
 */
export const MobileSplashScreen: React.FC<MobileSplashScreenProps> = ({ isReady, onComplete }) => {
  const uid = useId().replace(/:/g, '');
  const [exiting, setExiting] = useState(false);
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [tappedEarly, setTappedEarly] = useState(false);
  const exitedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const triggerExit = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(onComplete, 500);
  }, [onComplete]);

  useEffect(() => {
    const t = window.setTimeout(() => setMinTimeDone(true), 2000);
    return () => {
      window.clearTimeout(t);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if ((minTimeDone || tappedEarly) && isReady) {
      triggerExit();
    }
  }, [minTimeDone, tappedEarly, isReady, triggerExit]);

  const handleStartClick = () => {
    if (isReady) {
      triggerExit();
    } else {
      setTappedEarly(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Genie"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none lg:hidden transition-[opacity,transform] duration-500 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 95% 58% at 50% 24%, #7622eb 0%, #4b10b3 48%, #260568 100%)',
      }}
    >
      {/* Ambient Twilight Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/2 top-[18%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.5) 0%, transparent 72%)' }}
        />
        {SPARKLE_STARS.map((star, idx) => (
          <div
            key={idx}
            className="ms-star-twinkle absolute"
            style={{
              top: star.top,
              left: star.left,
              right: star.right,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            }}
          >
            <FourPointStar className="h-full w-full drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]" />
          </div>
        ))}
      </div>

      {/* Top Hero Stage: Magic Emergence + Genie Wordmark */}
      <div className="relative z-10 flex flex-1 min-h-0 flex-col items-center justify-center px-5 pt-3 sm:pt-5">
        {/* Initial Magic Spark Vortex Burst (Small -> High Emergence Origin) */}
        <div className="relative flex w-full max-w-[330px] items-center justify-center">
          <div
            aria-hidden="true"
            className="ms-vortex pointer-events-none absolute bottom-4 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, transparent, rgba(250,204,21,0.8), rgba(56,189,248,0.85), rgba(168,85,247,0.7), transparent)',
              filter: 'blur(10px)',
            }}
          />

          {/* Genie Mascot Character Rising from Small to High */}
          <div className="ms-genie-stage relative w-full max-w-[295px] sm:max-w-[325px]">
            {/* Warm golden halo behind Genie & phone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-[22%] h-36 w-36 rounded-full opacity-65 blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, transparent 72%)' }}
            />

            {/* Back golden magic ribbon sweeping subtly behind upper shoulders */}
            <svg
              viewBox="0 0 360 330"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id={`orbit-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fde047" stopOpacity="0" />
                  <stop offset="40%" stopColor="#fde047" stopOpacity="0.9" />
                  <stop offset="75%" stopColor="#fb923c" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="ms-magic-ribbon-back"
                pathLength={1}
                d="M 295 148 C 330 192, 92 206, 48 162 C 18 130, 102 104, 175 122"
                fill="none"
                stroke={`url(#orbit-${uid})`}
                strokeWidth="5.5"
                strokeLinecap="round"
                filter="drop-shadow(0 0 8px rgba(250,204,21,0.75))"
              />
            </svg>

            <div className="ms-genie-float relative z-10">
              <img
                src="/splash/genie-mascot.webp"
                alt="Genie mascot holding smartphone"
                loading="eager"
                decoding="async"
                draggable={false}
                className="mx-auto h-auto max-h-[32dvh] w-full object-contain drop-shadow-[0_14px_26px_rgba(12,0,40,0.45)]"
              />
            </div>
          </div>
        </div>

        {/* Brand Lockup: Yellow Crescent + Animated "Genie" Letters + Tagline */}
        <div className="relative -mt-4 flex flex-col items-center">
          <div className="relative inline-flex items-center justify-center pl-4 pr-2">
            {/* Crescent Moon Arc sweeping left of Genie */}
            <svg
              viewBox="0 0 80 86"
              aria-hidden="true"
              className="pointer-events-none absolute -left-0.5 -top-1.5 h-[54px] w-[52px] overflow-visible"
            >
              <defs>
                <linearGradient id={`crescent-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <path
                className="ms-crescent-draw"
                pathLength={1}
                d="M 55 10 C 16 14, 4 50, 32 76 C 16 54, 24 22, 57 17 Z"
                fill={`url(#crescent-${uid})`}
                stroke="#facc15"
                strokeWidth="2.5"
                strokeLinejoin="round"
                filter="drop-shadow(0 0 8px rgba(250,204,21,0.45))"
              />
            </svg>

            {/* Animated Italic Bold "Genie" Typography */}
            <div
              className="relative flex items-baseline text-[44px] sm:text-[50px] font-extrabold italic leading-none tracking-[-0.03em] text-white drop-shadow-[0_4px_14px_rgba(10,0,40,0.4)]"
              aria-label="Genie"
            >
              {GENIE_LETTERS.map((ch, idx) =>
                ch === 'i' ? (
                  <span
                    key={idx}
                    className="ms-letter-pop relative inline-block"
                    style={{ ['--ms-i' as any]: idx }}
                  >
                    {/* Clip only the upper dot off the italic 'i' so our golden star sparkles cleanly in its place */}
                    <span className="inline-block" style={{ clipPath: 'inset(35% 0 0 0)' }}>
                      i
                    </span>
                    <span
                      aria-hidden="true"
                      className="ms-star-pop absolute -right-[4px] -top-[2px] h-4 w-4 sm:h-[18px] sm:w-[18px]"
                    >
                      <FourPointStar className="ms-star-twinkle h-full w-full drop-shadow-[0_0_8px_rgba(253,224,71,0.95)]" />
                    </span>
                  </span>
                ) : (
                  <span
                    key={idx}
                    className="ms-letter-pop inline-block"
                    style={{ ['--ms-i' as any]: idx }}
                  >
                    {ch}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Tagline + Animated Golden Curved Smile */}
          <div className="ms-fade-up mt-1 flex flex-col items-center" style={{ ['--ms-d' as any]: '680ms' }}>
            <p className="text-[15px] sm:text-[17px] font-bold tracking-tight text-white">
              Sell Smart. <span className="text-[#facc15]">Get More.</span>
            </p>
            <svg
              viewBox="0 0 120 14"
              aria-hidden="true"
              className="mt-0.5 h-2.5 w-28 self-end pr-1 overflow-visible"
            >
              <path
                className="ms-draw-stroke"
                pathLength={1}
                d="M 6 3 Q 60 14 114 3"
                fill="none"
                stroke="#facc15"
                strokeWidth="3.2"
                strokeLinecap="round"
                style={{ ['--ms-d' as any]: '740ms', ['--ms-dur' as any]: '300ms' }}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Middle Showcase + Bottom Curved Horizon */}
      <div className="relative z-10 w-full shrink-0">
        {/* Phones Stack + "Used Mobile -> Cash" Conversion Banner + Arrow + Cash Hand */}
        <div className="relative mx-auto flex h-[175px] sm:h-[195px] w-full max-w-md items-end justify-between px-2">
          {/* Left: Clean Transparent Used Smartphones Stack */}
          <div className="ms-phones-enter relative z-20 -ml-1 mb-0.5 w-[38%] max-w-[148px] shrink-0">
            <img
              src="/splash/used-phones.webp"
              alt="Used smartphones"
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-auto w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.5)]"
            />
          </div>

          {/* Center: Tilted "Used Mobile" + "-> Cash" Banner & Drawing Golden Curve Arrow */}
          <div className="relative z-30 mb-8 flex flex-col items-center px-1">
            {/* Three Kinetic Golden Rays off "Cash" corner */}
            <svg
              viewBox="0 0 28 32"
              aria-hidden="true"
              className="ms-badge-pop pointer-events-none absolute -right-5 top-5 h-7 w-7 overflow-visible"
              style={{ ['--ms-d' as any]: '920ms' }}
            >
              <path d="M 3 8 L 17 2" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 5 16 L 23 15" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M 4 24 L 19 29" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            </svg>

            <div
              className="ms-badge-pop -rotate-3 rounded-lg bg-gradient-to-r from-[#fde047] to-[#facc15] px-3.5 py-1 shadow-[0_6px_16px_rgba(0,0,0,0.3)]"
              style={{ ['--ms-d' as any]: '780ms' }}
            >
              <span className="block whitespace-nowrap text-[14px] sm:text-[15px] font-extrabold tracking-tight text-[#1f074f]">
                Used Mobile
              </span>
            </div>

            <div
              className="ms-badge-pop -mt-1.5 flex items-center gap-1 rounded-xl bg-white px-4 py-1 shadow-[0_10px_22px_rgba(15,0,48,0.45)]"
              style={{ ['--ms-d' as any]: '840ms' }}
            >
              <ArrowRight className="h-4 w-4 stroke-[3] text-[#4c1d95]" aria-hidden="true" />
              <span className="text-[22px] sm:text-[24px] font-black leading-none tracking-tight text-[#3b0764]">
                Cash
              </span>
            </div>

            {/* Curved Golden Arrow Connecting Phones to Cash */}
            <svg
              viewBox="0 0 130 34"
              aria-hidden="true"
              className="mt-1 h-7 w-28 overflow-visible"
            >
              <path
                className="ms-draw-stroke"
                pathLength={1}
                d="M 8 10 Q 62 29 114 14"
                fill="none"
                stroke="#facc15"
                strokeWidth="4.2"
                strokeLinecap="round"
                style={{ ['--ms-d' as any]: '920ms', ['--ms-dur' as any]: '280ms' }}
              />
              <path
                className="ms-badge-pop"
                d="M 106 8 L 122 12 L 111 24"
                fill="none"
                stroke="#facc15"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ ['--ms-d' as any]: '1080ms' }}
              />
            </svg>
          </div>

          {/* Right: Clean Transparent Hand Holding Rupee Cash Fan */}
          <div className="ms-cash-enter relative z-20 -mr-2 mb-1 w-[35%] max-w-[140px] shrink-0">
            <img
              src="/splash/cash-hand.webp"
              alt="Instant cash payment"
              loading="eager"
              decoding="async"
              draggable={false}
              className="h-auto w-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
            />
          </div>
        </div>

        {/* Curved Deep Violet Footer Stage + Gold Ribbon Base */}
        <div className="relative -mt-12 w-full pt-10 pb-[max(22px,calc(env(safe-area-inset-bottom)+14px))]">
          {/* Curved Violet Hill Background */}
          <svg
            viewBox="0 0 390 210"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id={`hill-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#4f16b8" />
                <stop offset="48%" stopColor="#350887" />
                <stop offset="100%" stopColor="#21035c" />
              </linearGradient>
            </defs>
            <path d="M0 36 Q195 6 390 24 L390 210 L0 210 Z" fill={`url(#hill-${uid})`} />
            {/* Bright Golden Bottom Corner Wave */}
            <path
              d="M0 182 Q92 206 195 207 Q298 208 390 184 L390 210 L0 210 Z"
              fill="#facc15"
            />
          </svg>

          {/* 3 Trust Features Strip */}
          <div className="relative z-10 mx-auto grid max-w-sm grid-cols-3 items-center divide-x divide-white/25 px-4 pt-1 pb-4 text-center">
            <div
              className="ms-fade-up flex flex-col items-center gap-1 px-1.5"
              style={{ ['--ms-d' as any]: '960ms' }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-[#facc15]">
                <ShieldCheck className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-white/95">
                Safe &amp;<br />Secure
              </span>
            </div>

            <div
              className="ms-fade-up flex flex-col items-center gap-1 px-1.5"
              style={{ ['--ms-d' as any]: '1020ms' }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-[#facc15]">
                <Zap className="h-6 w-6 fill-[#facc15]" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-white/95">
                Instant<br />Payment
              </span>
            </div>

            <div
              className="ms-fade-up flex flex-col items-center gap-1 px-1.5"
              style={{ ['--ms-d' as any]: '1080ms' }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-[#facc15]">
                <HandshakeIcon className="h-6 w-7" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-white/95">
                Best<br />Price
              </span>
            </div>
          </div>

          {/* Primary CTA: Let's Get Started > */}
          <div className="ms-cta-enter relative z-10 flex justify-center px-4 pb-1">
            <button
              type="button"
              onClick={handleStartClick}
              disabled={tappedEarly}
              className="group inline-flex items-center gap-3 rounded-full bg-white/15 px-5 py-2 text-[16px] sm:text-[17px] font-bold tracking-tight text-white ring-1 ring-white/30 backdrop-blur-sm shadow-[0_8px_22px_rgba(12,0,40,0.4)] transition active:scale-[0.97] hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60"
            >
              <span>{tappedEarly ? 'Opening Genie…' : "Let's Get Started"}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#facc15] text-[#240662] shadow-[0_0_16px_rgba(250,204,21,0.55)] transition-transform group-hover:scale-105">
                <ChevronRight className="ms-arrow-nudge h-5 w-5 stroke-[2.8]" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
