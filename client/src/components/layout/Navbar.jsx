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
    const onScroll = () => setScrolled(window.scrollY > 12);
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
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[#EAE8E2] bg-white/95 backdrop-blur-md'
          : 'border-[#EAE8E2] bg-white'
      }`}
    >
      <Container>
        <div className="flex h-[82px] items-center justify-between gap-4">
          {/* Official unmodified MMCG horizontal logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center py-1 focus-visible:outline-offset-4"
            aria-label={`${BRAND.name} — Home`}
          >
            <img
              src={BRAND.logoHorizontal}
              alt="MMCG India Solution Private Limited — Placement • Training • Industry Connect"
              width="1497"
              height="331"
              className="h-8 w-auto object-contain sm:h-9 aspect-[1497/331]"
            />
          </Link>

          {/* Minimal Editorial Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-[0.82rem] font-medium tracking-[0.02em] transition-colors ${
                    isActive
                      ? 'text-[#263F35]'
                      : 'text-[#666661] hover:text-[#263F35]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="mmcg-nav-active"
                        transition={{ duration: 0.28, ease: EASE_PREMIUM }}
                        className="absolute inset-x-3.5 bottom-0.5 h-[1.5px] bg-[#C6A96B]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Minimal Action Controls */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] border border-[#EAE8E2] bg-white text-[#263F35] transition-colors hover:border-[#C6A96B] hover:bg-[#FAF8F2] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div id="mmcg-mobile-nav" className="lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[82px] z-30 bg-[#292B29]/20 backdrop-blur-[1px]"
            />
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_PREMIUM }}
              className="fixed inset-x-0 top-[82px] z-40 max-h-[calc(100dvh-82px)] overflow-y-auto border-b border-[#EAE8E2] bg-white px-5 pb-8 pt-4"
            >
              <div className="flex flex-col divide-y divide-[#EAE8E2]">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `flex min-h-[50px] items-center justify-between text-[0.94rem] font-medium ${
                      isActive ? 'text-[#263F35]' : 'text-[#292B29]'
                    }`
                  }
                >
                  Home
                  <ArrowRight className="h-4 w-4 text-[#C6A96B]" />
                </NavLink>
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-[50px] items-center justify-between text-[0.94rem] font-medium ${
                        isActive ? 'text-[#263F35]' : 'text-[#292B29]'
                      }`
                    }
                  >
                    {item.label}
                    <ArrowRight className="h-4 w-4 text-[#C6A96B]" />
                  </NavLink>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button as={Link} to="/enquire" variant="primary" size="lg" className="w-full">
                  Enquire Now
                </Button>
                <Button as={Link} to="/portal/login" variant="secondary" size="lg" className="w-full">
                  Portal Login
                </Button>
              </div>
              <Link
                to="/admin/login"
                className="mt-4 block text-center text-[0.78rem] font-medium uppercase tracking-[0.08em] text-[#666661] hover:text-[#263F35]"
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
