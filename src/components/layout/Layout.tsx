import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { Footer } from './Footer';
import { PromotionalPopup } from '../common/PromotionalPopup';
import { AuthModal } from '../common/AuthModal';
import { LocationPicker, LocationPrompt } from '../location/LocationPicker';
import { GenieAiAssistant } from '../ai/GenieAiAssistant';
import { MobileSplashScreen } from '../home/MobileSplashScreen';
import { usePageLoading } from '../../context/PageLoadingContext';

export const Layout: React.FC = () => {
  const { isPageLoading } = usePageLoading();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isEvaluationFlow = location.pathname.startsWith('/sell') || location.pathname.startsWith('/pickup');

  // Mobile-web-only animated welcome splash on initial entry to "/" (< lg only; laptop & mobile-app untouched)
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [mobileSplashDone, setMobileSplashDone] = useState(
    () => !(typeof window !== 'undefined' && window.innerWidth < 1024 && window.location.pathname === '/')
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const showMobileSplash = isHome && isMobileViewport && !mobileSplashDone;

  // Hide the navbar & chrome while the initial Home loading splash (or mobile splash) is active, then sweep navbar left-to-right.
  const [splashDone, setSplashDone] = useState(() => !isHome || (!isPageLoading && !showMobileSplash));
  const [animateNav, setAnimateNav] = useState(() => !isHome);

  useEffect(() => {
    if (!splashDone && (!isHome || (!isPageLoading && !showMobileSplash))) {
      setSplashDone(true);
      setAnimateNav(true);
    }
  }, [splashDone, isHome, isPageLoading, showMobileSplash]);

  const hideChrome = !splashDone || showMobileSplash;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-black text-slate-900 dark:text-neutral-100 font-sans transition-colors duration-200">
      {showMobileSplash && (
        <MobileSplashScreen
          isReady={!isPageLoading}
          onComplete={() => setMobileSplashDone(true)}
        />
      )}
      {!hideChrome && <Navbar animateEntrance={animateNav} />}
      {/* Without the footer, the page end leaves room for the phone bottom bar and the chat button */}
      <main
        className={`flex-1 flex flex-col bg-slate-50 dark:bg-black ${
          hideChrome ? 'min-h-[100dvh]' : 'min-h-[calc(100vh-80px)]'
        } ${isEvaluationFlow ? 'pb-[calc(var(--bottom-bar,0px)+5rem)] lg:pb-0' : ''}`}
      >
        <Outlet />
      </main>
      {/* Hide footer & floating chrome while loading screen is active */}
      {!hideChrome && !isPageLoading && !isEvaluationFlow && <Footer />}
      {!hideChrome && <MobileNav />}
      {!hideChrome && <PromotionalPopup />}
      <AuthModal />
      <LocationPicker />
      {!hideChrome && <LocationPrompt />}
      {!hideChrome && <GenieAiAssistant />}
    </div>
  );
};
