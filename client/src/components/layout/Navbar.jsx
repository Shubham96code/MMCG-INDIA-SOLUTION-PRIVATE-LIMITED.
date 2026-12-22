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
          ? 'border-[#E5E1D8] bg-white/92 backdrop-blur-md'
          : 'border-[#E5E1D8]/80 bg-[#F7F5EF]/80 backdrop-blur-sm'
      }`}
    >
      <Container>
        <div className="flex h-[78px] items-center justify-between gap-4">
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

          {/* Minimal Widely-Spaced Editorial Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-[0.83rem] font-medium tracking-[0.01em] transition-colors ${
                    isActive
                      ? 'text-[#183B35]'
                      : 'text-[#636762] hover:text-[#252925]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="mmcg-nav-active"
                        transition={{ duration: 0.26, ease: EASE_PREMIUM }}
                        className="absolute inset-x-3.5 bottom-0.5 h-[1.5px] bg-[#C6A96B]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Subtle Portal link + ARBOR-style Forest Green Pill CTA */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <Link
              to="/portal/login"
              className="text-[0.82rem] font-medium text-[#636762] transition-colors hover:text-[#183B35]"
            >
              Portal Login
            </Link>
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E1D8] bg-white text-[#183B35] transition-colors hover:border-[#C6A96B] lg:hidden"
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
              className="fixed inset-x-0 bottom-0 top-[78px] z-30 bg-[#252925]/20 backdrop-blur-[1px]"
            />
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_PREMIUM }}
              className="fixed inset-x-0 top-[78px] z-40 max-h-[calc(100dvh-78px)] overflow-y-auto border-b border-[#E5E1D8] bg-white px-5 pb-8 pt-4"
            >
              <div className="flex flex-col divide-y divide-[#E5E1D8]">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `flex min-h-[50px] items-center justify-between text-[0.94rem] font-medium ${
                      isActive ? 'text-[#183B35]' : 'text-[#252925]'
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
                        isActive ? 'text-[#183B35]' : 'text-[#252925]'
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
                className="font-mono-spec mt-4 block text-center text-[#636762] hover:text-[#183B35]"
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
