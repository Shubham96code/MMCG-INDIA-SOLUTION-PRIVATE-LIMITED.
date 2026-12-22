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
    <footer className="border-t border-[#EAE8E2] bg-[#FAF8F2]">
      <Container className="py-16 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex" aria-label={`${BRAND.name} — Home`}>
              <img
                src={BRAND.logoHorizontal}
                alt="MMCG India Solution Private Limited"
                width="1497"
                height="331"
                className="h-9 w-auto object-contain aspect-[1497/331]"
              />
            </Link>
            <div className="mt-5 h-[1px] w-12 bg-[#C6A96B]" aria-hidden="true" />
            <p className="mt-5 max-w-sm text-[0.9rem] leading-[1.72] text-[#666661]">
              Structured training, placement coordination, and industry connect for students,
              educational institutions, and corporate HR teams.
            </p>
            <p className="mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#8A6F36]">
              {BRAND.tagline}
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-1 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#263F35]">
                  {col.heading}
                </h3>
                <ul className="mt-5 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-[0.875rem] text-[#666661] transition-colors hover:text-[#263F35]"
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
        <div className="mt-14 flex flex-col gap-3 border-t border-[#EAE8E2] pt-7 text-[0.78rem] text-[#666661] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to="/enquire"
              className="font-medium text-[#263F35] underline-offset-4 hover:text-[#8A6F36] hover:underline"
            >
              Start an Enquiry
            </Link>
            <Link
              to="/admin/login"
              className="font-medium text-[#666661] underline-offset-4 hover:text-[#263F35] hover:underline"
            >
              Founder Portal
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
