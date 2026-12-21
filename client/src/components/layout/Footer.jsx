import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/siteData';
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
    <footer className="border-t border-[#E8EDF2] bg-white">
      <Container className="py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex rounded-md" aria-label={`${BRAND.name} — Home`}>
              <img
                src={BRAND.logoHorizontal}
                alt="MMCG India Solution Private Limited"
                width="1497"
                height="331"
                className="h-9 w-auto object-contain aspect-[1497/331]"
              />
            </Link>
            <p className="mt-4 max-w-sm text-[0.9rem] leading-relaxed text-[#718096]">
              Structured training, placement coordination, and industry connect for students,
              educational institutions, and corporate HR teams.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#d6e6ff] bg-[#EAF3FF] px-3 py-1 text-[0.72rem] font-medium text-[#123B45]">
                Students
              </span>
              <span className="rounded-full border border-[#c8eee2] bg-[#E6F7F2] px-3 py-1 text-[0.72rem] font-medium text-[#0F766E]">
                Colleges
              </span>
              <span className="rounded-full border border-[#f9d0e6] bg-[#FCE7F3] px-3 py-1 text-[0.72rem] font-medium text-[#9D174D]">
                Corporates
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-1 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#123B45]">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-[0.875rem] text-[#718096] transition-colors hover:text-[#123B45]"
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
        <div className="mt-12 flex flex-col gap-3 border-t border-[#E8EDF2] pt-6 text-[0.8rem] text-[#718096] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[0.72rem] font-semibold tracking-[0.06em] text-[#123B45]/80">
              {BRAND.tagline}
            </span>
            <Link
              to="/admin/login"
              className="text-[0.78rem] font-medium text-[#718096] underline-offset-4 hover:text-[#123B45] hover:underline"
            >
              Founder Portal
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
