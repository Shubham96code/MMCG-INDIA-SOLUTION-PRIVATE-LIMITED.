import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { Button } from '../ui/Button';
import { Container } from '../ui/LayoutPrimitives';

const FOOTER_COLUMNS = [
  {
    heading: 'Services',
    links: [
      { label: 'Student Training', to: '/training' },
      { label: 'Placement Services', to: '/placement' },
      { label: 'Internship Opportunities', to: '/placement' },
      { label: 'Industry Connect', to: '/industry-connect' },
    ],
  },
  {
    heading: 'Organization',
    links: [
      { label: 'About MMCG', to: '/about' },
      { label: 'College Partnerships', to: '/industry-connect' },
      { label: 'Corporate Partnerships', to: '/industry-connect' },
      { label: 'Leadership Team', to: '/team' },
    ],
  },
  {
    heading: 'Portals & Connect',
    links: [
      { label: 'Student Portal', to: '/portal/login?role=STUDENT' },
      { label: 'College Portal', to: '/portal/login?role=COLLEGE' },
      { label: 'Industry Portal', to: '/portal/login?role=INDUSTRY' },
      { label: 'Careers at MMCG', to: '/careers' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-gradient-to-b from-[#101321] via-[#122026] to-[#142D28]">
      {/* Subtle atmospheric horizon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[340px] w-[760px] -translate-x-1/2 rounded-full bg-[#19A987]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[8%] h-[240px] w-[340px] rounded-full bg-[#A99BFF]/14 blur-[110px]"
      />

      <Container className="relative z-10 py-16 lg:py-20">
        {/* PeachWeb-inspired Closing Centerpiece */}
        <div className="mb-14 flex flex-col items-center border-b border-white/[0.1] pb-14 text-center">
          <Link
            to="/"
            className="mmcg-logo-pill inline-flex rounded-full px-4 py-2"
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
          <h2 className="mt-6 max-w-2xl font-display text-[2rem] font-bold leading-tight text-[#F5F4EF] sm:text-[2.6rem]">
            Start building your career &amp; campus pathway today.
          </h2>
          <p className="mt-3 max-w-lg text-[0.95rem] text-[#98A6B8]">
            Structured training, transparent placements, and direct industry connect across India.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button as={Link} to="/enquire" variant="primary" size="lg">
              Connect With Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button as={Link} to="/portal/login" variant="secondary" size="lg">
              Open Stakeholder Portal
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#9DE8C8]">
              {BRAND.tagline}
            </p>
            <p className="mt-3 max-w-sm text-[0.9rem] leading-relaxed text-[#98A6B8]">
              {BRAND.name} unites students, educational institutions, and corporate hiring teams
              under one accountable readiness and placement framework.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#A99BFF]/35 bg-[#A99BFF]/14 px-3 py-1 text-[0.72rem] font-medium text-[#E5E0FF]">
                Students
              </span>
              <span className="rounded-full border border-[#19A987]/40 bg-[#142D28] px-3 py-1 text-[0.72rem] font-medium text-[#9DE8C8]">
                Colleges
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[0.72rem] font-medium text-[#F5F4EF]">
                Corporates
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-1 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[#9DE8C8]">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-[0.875rem] text-[#A8B4C4] transition-colors hover:text-[#F5F4EF]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-[0.8rem] text-[#98A6B8] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[0.72rem] font-semibold tracking-[0.06em] text-[#9DE8C8]/80">
              {BRAND.tagline}
            </span>
            <Link
              to="/admin/login"
              className="text-[0.78rem] font-medium text-[#98A6B8] underline-offset-4 hover:text-[#9DE8C8] hover:underline"
            >
              Founder Portal
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
