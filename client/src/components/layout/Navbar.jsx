import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { BRAND, NAV_LINKS } from '../../data/siteData';
import { Button } from '../ui/Button';
import { Container } from '../ui/LayoutPrimitives';
import { EASE_PREMIUM } from '../ui/MotionPrimitives';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#101321]/82 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.32)]'
          : 'border-b border-white/[0.05] bg-[#101321]/55 backdrop-blur-md'
      }`}
    >
      <Container>
        <div className="flex h-[76px] items-center justify-between gap-4">
          {/* Official unmodified MMCG horizontal logo lockup on crisp Warm White pill */}
          <Link
            to="/"
            className="mmcg-logo-pill flex shrink-0 items-center rounded-full px-3 py-1.5 transition-transform duration-200 hover:scale-[1.01] focus-visible:outline-offset-4"
            aria-label={`${BRAND.name} — Home`}
          >
            <img
              src={BRAND.logoHorizontal}
              alt="MMCG India Solution Private Limited — Placement • Training • Industry Connect"
              width="1497"
              height="331"
              className="h-7 w-auto object-contain sm:h-[30px] aspect-[1497/331]"
            />
          </Link>

          {/* PeachWeb-inspired Floating Glass Navigation Pill */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#151B2E]/75 px-2 py-1.5 backdrop-blur-xl lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative rounded-full px-3 py-1.5 text-[0.83rem] font-medium transition-colors ${
                    isActive ? 'text-[#091916]' : 'text-[#CBD5E1] hover:text-[#F5F4EF]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="mmcg-nav-active"
                        transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                        className="absolute inset-0 rounded-full bg-[#9DE8C8]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Action Pills */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <Button as={Link} to="/portal/login" variant="secondary" size="sm">
              Portal Login
            </Button>
            <Button as={Link} to="/enquire" variant="primary" size="sm">
              Enquire Now
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mmcg-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#151B2E]/85 text-[#F5F4EF] transition-colors hover:border-[#9DE8C8]/40 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile Dark Glass Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div id="mmcg-mobile-nav" className="lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[76px] z-30 bg-black/60 backdrop-blur-sm"
            />
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="fixed inset-x-0 top-[76px] z-40 max-h-[calc(100dvh-76px)] overflow-y-auto border-b border-white/10 bg-[#101321]/95 px-5 pb-7 pt-4 backdrop-blur-xl shadow-[0_18px_48px_rgba(0,0,0,0.5)]"
            >
              <div className="flex flex-col divide-y divide-white/[0.08]">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `flex min-h-[48px] items-center justify-between text-[0.95rem] font-medium ${
                      isActive ? 'text-[#9DE8C8]' : 'text-[#F5F4EF]'
                    }`
                  }
                >
                  Home
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </NavLink>
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-[48px] items-center justify-between text-[0.95rem] font-medium ${
                        isActive ? 'text-[#9DE8C8]' : 'text-[#F5F4EF]'
                      }`
                    }
                  >
                    {item.label}
                    <ArrowRight className="h-4 w-4 opacity-50" />
                  </NavLink>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button as={Link} to="/enquire" variant="primary" size="lg" className="w-full">
                  Enquire Now
                </Button>
                <Button as={Link} to="/portal/login" variant="secondary" size="lg" className="w-full">
                  Portal Login
                </Button>
              </div>
              <Link
                to="/admin/login"
                className="mt-3 block text-center text-[0.8rem] font-medium text-[#98A6B8] hover:text-[#9DE8C8]"
              >
                Founder Admin CRM
              </Link>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
