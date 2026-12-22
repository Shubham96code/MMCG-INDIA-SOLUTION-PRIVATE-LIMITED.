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
    const onScroll = () => setScrolled(window.scrollY > 10);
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
      className={`sticky top-0 z-40 w-full border-b transition-all duration-200 ${
        scrolled
          ? 'border-[#E8EDF2] bg-white/95 backdrop-blur-md shadow-[0_1px_12px_rgba(18,59,69,0.05)]'
          : 'border-[#E8EDF2] bg-white'
      }`}
    >
      <Container>
        <div className="flex h-[74px] items-center justify-between gap-4">
          {/* Official unmodified MMCG horizontal logo lockup */}
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-md py-1 focus-visible:outline-offset-4"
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

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative rounded-lg px-3 py-2 text-[0.875rem] font-medium transition-colors ${
                    isActive ? 'text-[#123B45]' : 'text-[#64748b] hover:text-[#123B45] hover:bg-[#F7FAFC]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="mmcg-nav-active"
                        transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                        className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#19A987]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA */}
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E8EDF2] bg-white text-[#123B45] transition-colors hover:bg-[#F7FAFC] lg:hidden"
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
              className="fixed inset-x-0 bottom-0 top-[74px] z-30 bg-[#123B45]/15 backdrop-blur-[1px]"
            />
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="fixed inset-x-0 top-[74px] z-40 max-h-[calc(100dvh-74px)] overflow-y-auto border-b border-[#E8EDF2] bg-white px-5 pb-7 pt-4 shadow-[0_18px_40px_rgba(18,59,69,0.1)]"
            >
              <div className="flex flex-col divide-y divide-[#F1F5F9]">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `flex min-h-[48px] items-center justify-between text-[0.95rem] font-medium ${
                      isActive ? 'text-[#19A987]' : 'text-[#293638]'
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
                        isActive ? 'text-[#19A987]' : 'text-[#293638]'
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
                className="mt-3 block text-center text-[0.8rem] font-medium text-[#718096] hover:text-[#123B45]"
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
