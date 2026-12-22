import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../data/siteData';
import { Container } from '../ui/LayoutPrimitives';

const FOOTER_COLUMNS = [
  {
    heading: 'Business Verticals',
    links: [
      { label: 'Student Training', to: '/training' },
      { label: 'Placement Services', to: '/placement' },
      { label: 'Industry Connect', to: '/industry-connect' },
      { label: 'College Partnerships', to: '/college-partnerships' },
      { label: 'Corporate Partnerships', to: '/corporate-partnerships' },
    ],
  },
  {
    heading: 'Enquiries & Org',
    links: [
      { label: 'About MMCG', to: '/about' },
      { label: 'Training Enquiry', to: '/enquire/training' },
      { label: 'College Enquiry', to: '/enquire/college' },
      { label: 'Corporate Enquiry', to: '/enquire/corporate' },
      { label: 'Leadership Team', to: '/team' },
    ],
  },
  {
    heading: 'Portals & Connect',
    links: [
      { label: 'Student Portal', to: '/portal/login?role=STUDENT' },
      { label: 'College Portal', to: '/portal/login?role=COLLEGE' },
      { label: 'Corporate Portal', to: '/portal/login?role=INDUSTRY' },
      { label: 'Careers at MMCG', to: '/careers' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E5E1D8] bg-[#F7F5EF]/60">
      <Container className="py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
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
            <p className="mt-4 max-w-sm text-[0.9rem] leading-relaxed text-[#5D645F]">
              Integrated business, training, placement, and industry partnership platform serving
              students, educational institutions, and corporate employers.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#E5E1D8] bg-white px-3 py-1 text-[0.72rem] font-medium text-[#183B35]">
                Students
              </span>
              <span className="rounded-full border border-[#E4D3AA] bg-[#F6F0E2] px-3 py-1 text-[0.72rem] font-medium text-[#7C6330]">
                Colleges
              </span>
              <span className="rounded-full border border-[#C6E2DA] bg-[#E6F4F0] px-3 py-1 text-[0.72rem] font-medium text-[#183B35]">
                Corporates
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-1 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#183B35]">
                  {col.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-[0.875rem] text-[#5D645F] transition-colors hover:text-[#183B35]"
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

        <div className="mt-12 flex flex-col gap-3 border-t border-[#E5E1D8] pt-6 text-[0.8rem] text-[#5D645F] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[0.72rem] font-semibold tracking-[0.06em] text-[#183B35]/85">
              {BRAND.tagline}
            </span>
            <Link
              to="/admin/login"
              className="text-[0.78rem] font-medium text-[#5D645F] underline-offset-4 hover:text-[#183B35] hover:underline"
            >
              Founder Super Admin
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
