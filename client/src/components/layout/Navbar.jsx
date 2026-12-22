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
          ? 'border-[#E5E1D8] bg-white/95 backdrop-blur-md shadow-[0_1px_12px_rgba(24,59,53,0.05)]'
          : 'border-[#E5E1D8] bg-white'
      }`}
    >
      <Container>
        <div className="flex h-[74px] items-center justify-between gap-4">
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-md py-1 focus-visible:outline-offset-4"
            aria-label={`${BRAND.name} — Home`}
          >
            <img
              src={BRAND.logoHorizontal}
              alt="MMCG India Solution Private Limited"
              width="1497"
              height="331"
              className="h-8 w-auto object-contain sm:h-9 aspect-[1497/331]"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 xl:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-lg px-3 py-2 text-[0.86rem] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#183B35]'
                      : 'text-[#5D645F] hover:bg-[#F7F5EF] hover:text-[#183B35]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="mmcg-nav-active"
                        transition={{ duration: 0.24, ease: EASE_PREMIUM }}
                        className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#C6A96B]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <Button as={Link} to="/portal/login" variant="secondary" size="sm">
              Portal Login
            </Button>
            <Button as={Link} to="/for-employers" variant="primary" size="sm">
              Hire Talent
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mmcg-mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E5E1D8] bg-white text-[#183B35] transition-colors hover:bg-[#F7F5EF] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <div id="mmcg-mobile-nav" className="xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-x-0 bottom-0 top-[74px] z-30 bg-[#183B35]/15 backdrop-blur-[1px]"
            />
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: EASE_PREMIUM }}
              className="fixed inset-x-0 top-[74px] z-40 max-h-[calc(100dvh-74px)] overflow-y-auto border-b border-[#E5E1D8] bg-white px-5 pb-7 pt-4 shadow-[0_18px_40px_rgba(24,59,53,0.1)]"
            >
              <div className="flex flex-col divide-y divide-[#EFECE4]">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex min-h-[48px] items-center justify-between text-[0.95rem] font-medium ${
                        isActive ? 'text-[#183B35]' : 'text-[#5D645F]'
                      }`
                    }
                  >
                    {item.label}
                    <ArrowRight className="h-4 w-4 opacity-50" />
                  </NavLink>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button as={Link} to="/for-employers" variant="primary" size="lg" className="w-full">
                  Hire Talent
                </Button>
                <Button as={Link} to="/portal/login" variant="secondary" size="lg" className="w-full">
                  Portal Login
                </Button>
              </div>
              <Link
                to="/admin/login"
                className="mt-3 block text-center text-[0.8rem] font-medium text-[#5D645F] hover:text-[#183B35]"
              >
                Founder Super Admin
              </Link>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
