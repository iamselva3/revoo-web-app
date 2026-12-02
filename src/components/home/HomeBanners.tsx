import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flame, LucideIcon, Maximize2, ShieldCheck, Sparkles, Wallet, X, Zap } from 'lucide-react';
import { Banner } from '../../types';
import { resolveImageUrl } from '../../api/client';

/** Banners the home page can show: active, not the launch popup, with a photo or a title. */
export const showableBanners = (list: Banner[]): Banner[] =>
  list
    .filter((b) => b && b.isActive !== false && !b.isPopupModal && (b.imageUrl?.trim() || b.title?.trim()))
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

const WEB_PAGES = ['/sell', '/pickup', '/buy', '/track', '/profile', '/terms', '/privacy'];

/**
 * Banner links are set for the app (/catalogue/brands, /buy, /orders…). On the website they open the
 * matching page; a full web address opens in a new tab.
 */
export const bannerLink = (link?: string): { to?: string; href?: string } => {
  const l = (link || '').trim();
  if (/^https?:\/\//i.test(l)) return { href: l };
  if (!l.startsWith('/')) return { to: '/sell' };
  const path = l.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (path === '/' || path === '/home' || path === '/support' || path === '/login') return {};
  if (WEB_PAGES.some((p) => path === p || path.startsWith(`${p}/`))) return { to: l };
  if (path === '/orders' || path.startsWith('/requests')) return { to: '/track' };
  return { to: '/sell' }; // the app's selling screens: brands, models, evaluation, cart, pickup
};

const ICONS: Record<string, LucideIcon> = {
  flash_on: Zap,
  bolt: Zap,
  account_balance_wallet: Wallet,
  shield: ShieldCheck,
  shield_outlined: ShieldCheck,
  verified_user: ShieldCheck,
  local_fire_department: Flame,
};
const color = (c: string | undefined, fallback: string) => (c && /^#[0-9a-f]{3,8}$/i.test(c.trim()) ? c.trim() : fallback);

/** A banner without a photo: the admin's colours and text, like the app draws it. */
const TextBanner: React.FC<{ banner: Banner }> = ({ banner: b }) => {
  const Icon = ICONS[b.icon || ''] || Sparkles;
  return (
    <span
      className="flex h-full w-full items-center gap-3 p-4 text-left text-white sm:gap-5 sm:p-6 lg:gap-8 lg:p-10"
      style={{ background: `linear-gradient(135deg, ${color(b.color1, '#4c1d95')}, ${color(b.color2, '#1a1033')})` }}
    >
      <span className="min-w-0 flex-1">
        {(b.tag || b.badge) && (
          <span className="flex flex-wrap items-center gap-1.5">
            {b.tag && (
              <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#1a1033] sm:text-[11px]">
                {b.tag}
              </span>
            )}
            {b.badge && (
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold sm:text-[11px]">{b.badge}</span>
            )}
          </span>
        )}
        {b.title && <span className="mt-2 line-clamp-2 block text-lg font-extrabold leading-tight sm:text-3xl lg:mt-3 lg:text-4xl">{b.title}</span>}
        {b.subtitle && <span className="mt-1 line-clamp-2 block text-xs text-white/80 sm:text-sm lg:mt-2 lg:text-base">{b.subtitle}</span>}
      </span>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-amber-300 sm:h-20 sm:w-20 lg:h-24 lg:w-24">
        <Icon className="h-6 w-6 sm:h-10 sm:w-10 lg:h-12 lg:w-12" />
      </span>
    </span>
  );
};

const Slide: React.FC<{
  banner: Banner;
  eager: boolean;
  inHero?: boolean;
  onZoom?: (url: string, label: string) => void;
}> = ({ banner: b, eager, inHero = false, onZoom }) => {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const label = b.title?.trim() || b.tag?.trim() || 'Genie offer';
  // Prefer original full sourceImageUrl over Admin's cropped 7:3 imageUrl so posters never lose top/bottom logos or URLs.
  const rawCandidates = [b.sourceImageUrl?.trim(), b.imageUrl?.trim()].filter(
    (u, idx, arr): u is string => Boolean(u) && arr.indexOf(u) === idx
  );
  const activeRaw = rawCandidates.find((u) => !failedUrls.includes(u)) || '';
  const photoUrl = activeRaw ? resolveImageUrl(activeRaw) : null;
  const handleImgError = () => {
    if (activeRaw) {
      setFailedUrls((prev) => (prev.includes(activeRaw) ? prev : [...prev, activeRaw]));
    }
  };

  // Both mobile and laptop hero render the full poster edge-to-edge at natural proportions (w-full h-auto),
  // eliminating blurry top/bottom bars while ensuring zero text or artwork gets cropped.
  const bannerImg = photoUrl ? (
    <img
      src={photoUrl}
      alt={label}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={handleImgError}
      className="block h-auto w-full"
    />
  ) : null;

  const body = bannerImg ? (
    inHero ? (
      <div className="relative w-full overflow-hidden rounded-3xl ring-1 ring-black/10 dark:ring-white/15 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.28)]">
        {bannerImg}
        {onZoom && photoUrl && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onZoom(photoUrl, label);
            }}
            aria-label={`View full image: ${label}`}
            title="View full image"
            className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/75 border border-white/20"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    ) : (
      bannerImg
    )
  ) : (
    <div className={inHero ? 'aspect-[7/3] w-full' : 'min-h-[215px] w-full sm:aspect-[16/7]'}>
      <TextBanner banner={b} />
    </div>
  );

  const frame = inHero
    ? 'block w-full rounded-3xl'
    : 'block w-full overflow-hidden bg-slate-100 dark:bg-neutral-900 sm:rounded-3xl sm:ring-1 sm:ring-black/5 sm:dark:ring-white/10';
  const clickable = `${frame} transition-shadow hover:shadow-card-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60`;
  const link = bannerLink(b.linkUrl);
  if (link.href) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" draggable={false} className={clickable} aria-label={label}>
        {body}
      </a>
    );
  }
  if (link.to) {
    return (
      <Link to={link.to} draggable={false} className={clickable} aria-label={label}>
        {body}
      </Link>
    );
  }
  return <div className={frame}>{body}</div>;
};

const DEFAULT_AUTO_SECONDS = 5;

/**
 * Promo banners uploaded by the admin: renders each uploaded photo in full (zero cropping,
 * natural proportions, plus optional click-to-enlarge full-image preview).
 */
export const HomeBanners: React.FC<{ banners: Banner[]; inHero?: boolean; autoSwipeSeconds?: number }> = ({
  banners,
  inHero = false,
  autoSwipeSeconds = DEFAULT_AUTO_SECONDS,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [zoomed, setZoomed] = useState<{ url: string; label: string } | null>(null);
  const pageRef = useRef(0);
  const pausedUntil = useRef(0);
  const focused = useRef(false);
  const dragging = useRef<{ startX: number; startLeft: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const count = banners.length;
  const intervalMs = autoSwipeSeconds > 0 ? Math.max(1000, Math.round(autoSwipeSeconds * 1000)) : 0;

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoomed(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  const slideLeft = (i: number) => {
    const el = trackRef.current;
    const kids = el?.children;
    if (!el || !kids?.length) return 0;
    return (kids[Math.min(i, kids.length - 1)] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft;
  };

  // Where the strip is: pages = the positions it can stop at (fewer when two banners fit at once)
  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    const kids = el.children;
    const width = (kids[0] as HTMLElement).offsetWidth;
    const step = kids.length > 1 ? (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft : width;
    const perView = Math.max(1, Math.round((el.clientWidth + step - width) / Math.max(step, 1)));
    const total = Math.max(1, kids.length - perView + 1);
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
    const current = atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / Math.max(step, 1)));
    pageRef.current = current;
    setPages(total);
    setPage(current);
  }, []);

  const goTo = useCallback((i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: slideLeft(i), behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    measure();
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  }, [measure, count]);

  useEffect(() => {
    if (!intervalMs || pages <= 1 || zoomed || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (document.hidden || focused.current || dragging.current || Date.now() < pausedUntil.current) return;
      goTo((pageRef.current + 1) % pages);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, pages, zoomed, goTo]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragging.current;
      const el = trackRef.current;
      if (!d || !el) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 6) d.moved = true;
      el.scrollLeft = d.startLeft - dx;
    };
    const onUp = () => {
      const d = dragging.current;
      if (!d) return;
      if (d.moved) {
        suppressClick.current = true;
        setTimeout(() => {
          suppressClick.current = false;
        }, 80);
        // Snap cleanly to the nearest slide after releasing mouse drag
        const el = trackRef.current;
        if (el && el.children.length) {
          const kids = el.children;
          const step = kids.length > 1 ? (kids[1] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft : (kids[0] as HTMLElement).offsetWidth;
          const target = Math.max(0, Math.min(pages - 1, Math.round(el.scrollLeft / Math.max(step, 1))));
          goTo(target);
        }
      }
      dragging.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [goTo, pages]);

  if (!count) return null;
  const hold = () => {
    pausedUntil.current = Date.now() + Math.max(8000, intervalMs * 2);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Offers"
      className={inHero ? 'w-full' : 'mx-auto w-full max-w-7xl pb-2 sm:px-6 sm:pb-4 sm:pt-4 lg:px-8'}
    >
      <div
        className="relative"
        onTouchStart={hold}
        onFocus={() => {
          focused.current = true;
          hold();
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            focused.current = false;
          }
        }}
      >
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0 || pages <= 1 || !trackRef.current) return;
            dragging.current = { startX: e.clientX, startLeft: trackRef.current.scrollLeft, moved: false };
            hold();
          }}
          onClickCapture={(e) => {
            if (suppressClick.current) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none sm:gap-4 ${pages > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
        >
          {banners.map((b, i) => (
            <div
              key={b._id || i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="w-full shrink-0 snap-start flex items-center justify-center"
            >
              <Slide banner={b} eager={i < 2} inHero={inHero} onZoom={(url, label) => setZoomed({ url, label })} />
            </div>
          ))}
        </div>

        {pages > 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                hold();
                goTo((page - 1 + pages) % pages);
              }}
              aria-label="Previous offer"
              className="absolute left-2.5 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md shadow-md transition hover:scale-105 hover:bg-black/75 sm:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                hold();
                goTo((page + 1) % pages);
              }}
              aria-label="Next offer"
              className="absolute right-2.5 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md shadow-md transition hover:scale-105 hover:bg-black/75 sm:flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-2.5 flex justify-center">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                hold();
                goTo(i);
              }}
              aria-label={`Show offer ${i + 1}`}
              aria-current={i === page}
              className="p-1"
            >
              <span
                className={`block h-1.5 rounded-full transition-all ${
                  i === page ? 'w-6 bg-amber-500' : 'w-1.5 bg-slate-300 dark:bg-neutral-700'
                }`}
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-screen lightbox preview of the uploaded image */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.label}
          onClick={() => setZoomed(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in"
        >
          <button
            type="button"
            onClick={() => setZoomed(null)}
            aria-label="Close full image view"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={zoomed.url}
            alt={zoomed.label}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[94vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
};
