import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeIndianRupee, Bike, ChevronRight, ShieldCheck, Star, Truck, MapPin } from 'lucide-react';
import { catalogueApi } from '../../api/catalogue';
import { apiClient } from '../../api/client';
import { Banner, Brand, CustomerReview } from '../../types';
import { usePageLoading } from '../../context/PageLoadingContext';
import { PageLoadingSkeleton } from '../../components/common/PageLoadingSkeleton';
import { BrandLogo } from '../../components/brand/BrandLogo';
import { CategoryArt, CategoryArtKind } from '../../components/sell/CategoryArt';
import { HeroDeviceStage } from '../../components/home/HeroDeviceStage';
import { HomeBanners, showableBanners } from '../../components/home/HomeBanners';

const CATEGORIES: Array<{
  id: CategoryArtKind;
  tagline: string;
  title: string;
  sub: string;
  tint: string;
  to?: string;
}> = [
    { id: 'phone', tagline: 'Cash calling', title: 'Sell Mobile', sub: 'Free doorstep pickup', tint: 'from-amber-100 via-orange-50 to-rose-100 dark:from-amber-500/15 dark:via-neutral-900 dark:to-rose-500/10' },
    { id: 'laptop', tagline: 'Upgrade ready', title: 'Sell Laptop', sub: 'The quote is the price', tint: 'from-violet-100 via-indigo-50 to-sky-100 dark:from-violet-500/15 dark:via-neutral-900 dark:to-sky-500/10' },
    { id: 'tablet', tagline: 'Hidden worth', title: 'Sell Tablet', sub: 'Paid by UPI at your door', tint: 'from-sky-100 via-cyan-50 to-emerald-100 dark:from-sky-500/15 dark:via-neutral-900 dark:to-emerald-500/10' },
    { id: 'bike', tagline: 'Two wheels, instant cash', title: 'Sell Bike', sub: 'Free doorstep inspection', tint: 'from-emerald-100 via-teal-50 to-cyan-100 dark:from-emerald-500/15 dark:via-neutral-900 dark:to-cyan-500/10', to: '/bikes' },
    { id: 'tv', tagline: 'Big screen, big cash', title: 'Sell Smart TV', sub: 'Paid before we leave', tint: 'from-rose-100 via-pink-50 to-fuchsia-100 dark:from-rose-500/15 dark:via-neutral-900 dark:to-fuchsia-500/10' },
  ];

const HERO_WORDS = ['phone', 'laptop', 'tablet', 'smart TV'];
// Device drawing shown with each headline word
const HERO_ART: Array<'phone' | 'laptop' | 'tablet' | 'tv'> = ['phone', 'laptop', 'tablet', 'tv'];

const HERO_POINTS = [
  { icon: BadgeIndianRupee, title: 'Instant price', sub: 'Your quote in 60 seconds', tone: 'from-amber-400 to-orange-500' },
  { icon: Truck, title: 'Free pickup', sub: 'From your door, any day', tone: 'from-pink-500 to-rose-500' },
  { icon: ShieldCheck, title: 'Paid on the spot', sub: 'UPI, bank transfer or cash', tone: 'from-violet-500 to-indigo-500' },
];

/** Glassy info card floating around the hero device. */
const HeroCard: React.FC<{ point: (typeof HERO_POINTS)[number]; className?: string; delay?: string }> = ({ point, className = '', delay = '0s' }) => {
  const Icon = point.icon;
  return (
    <div
      className={`absolute z-10 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 px-3.5 py-3 shadow-[0_18px_40px_-18px_rgba(76,29,149,0.35)] motion-safe:animate-drift dark:border-neutral-800 dark:bg-neutral-900/95 ${className}`}
      style={{ animationDelay: delay }}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${point.tone} text-white shadow-md`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="pr-1">
        <span className="block text-sm font-bold text-ink dark:text-white">{point.title}</span>
        <span className="block text-xs text-slate-500 dark:text-neutral-400">{point.sub}</span>
      </span>
    </div>
  );
};

/** Cycling device category word inside the hero headline. */
const RotatingDeviceWord: React.FC<{ wordIdx: number }> = ({ wordIdx }) => (
  <span className="-mb-[0.18em] inline-grid whitespace-nowrap">
    {HERO_WORDS.map((word, i) => {
      const state =
        i === wordIdx
          ? 'opacity-100 translate-y-0 duration-300 delay-200'
          : i === (wordIdx + HERO_WORDS.length - 1) % HERO_WORDS.length
            ? 'opacity-0 -translate-y-2 duration-200'
            : 'opacity-0 translate-y-2 duration-0';
      return (
        <span
          key={word}
          aria-hidden={i !== wordIdx}
          className={`col-start-1 row-start-1 justify-self-start bg-gradient-to-r from-amber-500 via-pink-500 to-violet-600 bg-clip-text pb-[0.18em] text-transparent transition-[opacity,transform] ease-out motion-reduce:transition-none ${state}`}
        >
          {word}
        </span>
      );
    })}
  </span>
);

const WHY = [
  { icon: Truck, title: 'Collected from your door', text: 'Pick a slot. A verified Genie agent comes to your home or office anywhere in Tamil Nadu.' },
  { icon: ShieldCheck, title: 'The quote is the price', text: "Answer honestly and the price you see online is the price you're paid. No haggling at the door." },
  { icon: BadgeIndianRupee, title: 'Paid before we leave', text: 'UPI, bank transfer or cash, done on the spot after a quick 2-minute check.' },
];

const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="mb-3 flex items-start justify-between gap-4 sm:mb-6 sm:items-end">
    {/* min-w-0: a long title wraps, so the action ("View all") always stays on screen */}
    <div className="min-w-0 flex-1">
      <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white sm:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">{subtitle}</p>}
    </div>
    {/* Phones: on the title line, clear of the floating Genie AI button in the corner */}
    {action && <div className="shrink-0 pt-1 sm:pt-0">{action}</div>}
  </div>
);

const ReviewCard: React.FC<{ review: CustomerReview }> = ({ review }) => {
  const name = review.customerName || 'Verified customer';
  return (
    <figure className="surface flex w-[295px] shrink-0 flex-col justify-between gap-4 p-5 sm:w-[345px] lg:w-[375px]">
      <div>
        <div className="flex gap-0.5" aria-label={`${review.rating || 5} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < (review.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-neutral-800'}`}
            />
          ))}
        </div>
        <blockquote className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-neutral-300">
          “{review.comment}”
        </blockquote>
      </div>
      <figcaption className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs dark:border-neutral-900">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-xs font-bold text-white">
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink dark:text-white">{name}</span>
            <span className="block truncate text-slate-500 dark:text-neutral-500">{review.city || 'Tamil Nadu'}</span>
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-medium text-slate-700 dark:text-neutral-300">{review.deviceModel}</span>
          {review.amount ? (
            <span className="block font-semibold text-emerald-600 dark:text-emerald-400">
              ₹{Number(review.amount).toLocaleString('en-IN')} paid
            </span>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
};

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { setIsPageLoading } = usePageLoading();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [bikeBrands, setBikeBrands] = useState<Array<{ _id: string; name: string; slug: string; logoUrl?: string }>>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [bannerSwipeSeconds, setBannerSwipeSeconds] = useState<number>(5);
  const [isLoading, setIsLoading] = useState(true);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    setIsPageLoading(true);
    // Top brands open the phone flow: phone brands only
    // Banners load with the rest, so the hero never jumps down when they arrive
    Promise.all([
      catalogueApi.getBrands('phone').catch(() => []),
      apiClient.get('/bikes/brands').then((r) => r.data?.data || []).catch(() => []),
      catalogueApi.getReviews('sell'),
      catalogueApi.getBannersConfig(),
    ])
      .then(([brandData, bikeBrandData, reviewData, bannerConfig]) => {
        setBrands(brandData);
        setBikeBrands(Array.isArray(bikeBrandData) ? bikeBrandData : []);
        setReviews(reviewData);
        setBanners(showableBanners(bannerConfig.banners));
        setBannerSwipeSeconds(bannerConfig.autoSwipeSeconds);
      })
      .catch((err) => console.error('Error loading home data:', err))
      .finally(() => {
        setIsLoading(false);
        setIsPageLoading(false);
      });
    return () => setIsPageLoading(false);
  }, [setIsPageLoading]);

  useEffect(() => {
    // Long enough for the 3D device to fly in, land and be seen
    const id = setInterval(() => setWordIdx((p) => (p + 1) % HERO_WORDS.length), 3400);
    return () => clearInterval(id);
  }, []);

  if (isLoading) {
    return <PageLoadingSkeleton title="Loading Genie…" subtitle="Fetching the latest prices and offers" type="home" />;
  }

  return (
    <div className="space-y-14 pb-20 sm:space-y-20">
      {/* 1A. Mobile & Tablet Hero (< lg): larger full-view banner + action buttons above category grid */}
      <div className="lg:hidden">
        <HomeBanners banners={banners} autoSwipeSeconds={bannerSwipeSeconds} />
        <div className="mx-auto max-w-7xl px-4 pb-2 pt-2 sm:px-6 sm:pb-4 sm:pt-3">
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <Link to="/sell" className="btn-genie !px-4 !py-3 !text-sm sm:!px-6 sm:!py-3.5 sm:!text-base">
              Get your price <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </Link>
            <Link to="/track" className="btn-ghost !px-4 !py-3 !text-sm sm:!px-5 sm:!py-3.5 sm:!text-base">
              Track a pickup
            </Link>
          </div>
        </div>
      </div>

      {/* 1B. Laptop & Desktop Hero (>= lg): catchy unified above-the-fold showcase + full uploaded banner */}
      <section className="relative hidden overflow-hidden border-b border-slate-200/70 bg-white bg-[radial-gradient(ellipse_at_top_right,_rgba(251,191,36,0.2),_transparent_52%),radial-gradient(ellipse_at_bottom_left,_rgba(236,72,153,0.1),_transparent_48%),radial-gradient(ellipse_at_center,_rgba(139,92,246,0.08),_transparent_65%)] dark:border-neutral-900 dark:bg-[#06040d] dark:bg-[radial-gradient(ellipse_at_top_right,_rgba(251,191,36,0.12),_transparent_52%),radial-gradient(ellipse_at_bottom_left,_rgba(139,92,246,0.18),_transparent_55%)] lg:block !mt-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gradient-to-br from-amber-300/25 via-pink-400/20 to-violet-500/25 blur-3xl dark:from-amber-400/15 dark:to-violet-600/20"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-12 items-center gap-10 px-8 py-14">
          {/* Left: Headline & CTAs */}
          <div className="col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-amber-800 shadow-xs backdrop-blur dark:border-amber-400/25 dark:bg-neutral-900/90 dark:text-amber-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>Free doorstep pickup across all 38 Tamil Nadu districts</span>
            </p>

            <h1 className="mt-4 text-5xl font-extrabold leading-[1.08] tracking-tight text-ink dark:text-white xl:text-[3.3rem]">
              Turn your old <RotatingDeviceWord wordIdx={wordIdx} />
              <br />
              into instant cash.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 dark:text-neutral-300">
              Get a locked-in price in 60 seconds, a free pickup right from your door, and instant payment by UPI, bank transfer, or cash before our agent leaves.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/sell" className="btn-genie !px-6 !py-3.5 !text-base">
                Check your price <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/track" className="btn-ghost !px-5 !py-3.5">
                Track a pickup
              </Link>
            </div>
          </div>

          {/* Right: Full uncropped uploaded banner showcase (or 3D device stage when no banner) */}
          <div className="col-span-6">
            {banners.length > 0 ? (
              <div className="space-y-3">
                <div className="relative rounded-[28px] bg-gradient-to-br from-amber-400/20 via-pink-500/15 to-violet-600/20 p-1.5 ring-1 ring-amber-400/30 dark:ring-violet-500/25 shadow-[0_24px_60px_-15px_rgba(124,58,237,0.22)]">
                  <HomeBanners banners={banners} inHero autoSwipeSeconds={bannerSwipeSeconds} />
                </div>
                <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-slate-500 dark:text-neutral-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>4.9/5 seller rating across Tamil Nadu • Zero hidden doorstep cuts</span>
                </div>
              </div>
            ) : (
              <div className="relative h-[440px]" aria-hidden="true">
                <HeroDeviceStage kinds={HERO_ART} index={wordIdx} />
                <HeroCard point={HERO_POINTS[0]} className="left-0 top-6" delay="0.4s" />
                <HeroCard point={HERO_POINTS[1]} className="bottom-2 right-0" delay="0.9s" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Sell your gadgets (category cards): close under the hero on phones, so Sell Mobile and
          Sell Laptop show on the first screen */}
      <section className="mx-auto w-full max-w-7xl px-4 !mt-4 sm:px-6 sm:!mt-8 lg:!mt-20 lg:px-8">
        <SectionHeader
          title="Choose a category to sell"
          subtitle="Phones, laptops, tablets and TVs, all picked up free from your door."
          action={
            <Link to="/sell" className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-ink hover:text-amber-600 dark:text-white dark:hover:text-amber-300">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(c.to || `/sell?category=${c.id}`)}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <span className={`relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br ${c.tint} p-3 sm:p-5`}>
                <CategoryArt kind={c.id} className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="flex flex-1 flex-col p-3.5 sm:p-5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">{c.tagline}</span>
                <span className="mt-1 flex items-center justify-between gap-2 text-base font-bold text-ink dark:text-white sm:text-lg">
                  {c.title}
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink dark:text-neutral-500 dark:group-hover:text-white" />
                </span>
                <span className="mt-0.5 text-xs text-slate-500 dark:text-neutral-400 sm:text-sm">{c.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Top brands */}
      {brands.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Top brands"
            subtitle="Every brand worth naming, priced to the model."
            action={
              <Link to="/sell" className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-ink hover:text-amber-600 dark:text-white dark:hover:text-amber-300">
                All brands <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
            {brands.slice(0, 16).map((b) => (
              <button
                key={b._id}
                type="button"
                onClick={() => navigate(`/sell?brand=${b.slug}`)}
                title={`Sell old ${b.name} phone`}
                className="logo-tile group flex h-16 items-center justify-center rounded-2xl border border-slate-200 px-3 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-soft focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40 dark:border-neutral-800 sm:h-20 sm:px-4"
              >
                <BrandLogo name={b.name} slug={b.slug} logoUrl={b.logoUrl} className="h-7 w-full max-w-[90px] sm:h-8" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3B. Bike brands to discover */}
      {bikeBrands.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
            <Bike className="h-3.5 w-3.5" />
            <span>Here we go — We’re accepting Bikes &amp; Scooters too!</span>
          </div>
          <SectionHeader
            title="Bike brands to discover"
            subtitle="Now accepting two-wheelers across India — pick your brand for a doorstep quote."
            action={
              <Link to="/bikes" className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-ink hover:text-amber-600 dark:text-white dark:hover:text-amber-300">
                All bike brands <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
            {bikeBrands.slice(0, 16).map((b) => (
              <button
                key={b._id}
                type="button"
                onClick={() => navigate(`/bikes?brand=${b.slug}`)}
                title={`Sell old ${b.name} bike`}
                className="logo-tile group flex h-16 items-center justify-center rounded-2xl border border-slate-200 px-2.5 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-soft focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40 dark:border-neutral-800 sm:h-20 sm:px-3"
              >
                <img
                  src={`${b.logoUrl || `/brands/bikes/${b.slug}.svg`}?v=3`}
                  alt={`${b.name} logo`}
                  loading="lazy"
                  draggable={false}
                  className="h-9 w-full max-w-[92px] rounded-lg bg-[#ffffff] object-contain p-1 sm:h-10"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 4. Why Genie */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Why Genie" subtitle="Built so nothing changes at the door." />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WHY.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="surface p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-400/10 dark:text-amber-300">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-4xl font-bold text-slate-100 dark:text-neutral-900">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink dark:text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-neutral-400">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link to="/sell" className="btn-genie !text-base">
            Check your phone's price <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* 5. Reviews Marquee */}
      {reviews.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title="Loved by sellers across Tamil Nadu" subtitle="Real feedback from Genie customers." />
          <div className="genie-marquee-container genie-marquee-mask relative overflow-hidden py-1">
            <div className="genie-marquee-track">
              <div className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5">
                {reviews.map((r, idx) => (
                  <ReviewCard key={r._id || `review-${idx}`} review={r} />
                ))}
              </div>
              <div className="genie-marquee-clone flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5" aria-hidden="true">
                {reviews.map((r, idx) => (
                  <ReviewCard key={`dup-${r._id || idx}`} review={r} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
