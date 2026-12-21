import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PageTransition, ScrollProgressBar } from '../ui/MotionPrimitives';

export function PublicLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="mmcg-dark-scope flex min-h-dvh flex-col bg-[#101321] text-[#F5F4EF]">
      <a
        href="#main-content"
        className="visually-hidden z-50 rounded-full bg-[#19A987] px-4 py-2 text-sm font-semibold text-[#091916] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <ScrollProgressBar />

      <Navbar />

      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
