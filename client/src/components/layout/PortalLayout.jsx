import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Home } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Badge } from '../ui/Badge';
import { Container } from '../ui/LayoutPrimitives';

const PORTAL_META = {
  STUDENT: { label: 'Student Portal', tone: 'emerald' },
  COLLEGE: { label: 'College Portal', tone: 'gold' },
  INDUSTRY: { label: 'Industry Portal', tone: 'neutral' },
};

export function PortalLayout({
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  headerExtra,
  children,
}) {
  const { user, logout } = usePortalAuth();
  const navigate = useNavigate();
  const meta = PORTAL_META[user?.role] || { label: 'Portal', tone: 'neutral' };

  const handleLogout = () => {
    logout();
    navigate('/portal/login', { replace: true });
  };

  return (
    <div className="mmcg-luxury-scope min-h-dvh bg-[#FAF8F2] text-[#292B29]">
      {/* Pure White Architectural Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#EAE8E2] bg-white">
        <Container>
          <div className="flex h-[70px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" className="shrink-0" aria-label="MMCG Home">
                <img
                  src={BRAND.logoHorizontal}
                  alt="MMCG India Solution"
                  width="1497"
                  height="331"
                  className="h-7 w-auto object-contain sm:h-8 aspect-[1497/331]"
                />
              </Link>
              <span className="hidden sm:inline-flex">
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {headerExtra}
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-[3px] border border-[#EAE8E2] bg-white px-3 py-1.5 text-[0.8rem] font-medium text-[#666661] transition-colors hover:border-[#C6A96B] hover:text-[#263F35] sm:inline-flex"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                Website
              </Link>
              <div className="hidden text-right md:block">
                <p className="text-[0.82rem] font-semibold text-[#263F35]">{user?.fullName}</p>
                <p className="text-[0.7rem] text-[#666661]">{user?.organizationName || user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-[#EAE8E2] bg-white px-3 py-1.5 text-[0.8rem] font-semibold text-[#292B29] transition-colors hover:border-[#C6A96B] hover:bg-[#FAF8F2] hover:text-[#263F35]"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      <Container className="py-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex sm:hidden">
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
            <h1 className="font-display text-[2rem] font-semibold text-[#263F35]">{title}</h1>
            <p className="mt-1 text-[0.92rem] text-[#666661]">{subtitle}</p>
          </div>
        </div>

        {/* Clean Architectural Workspace Tabs */}
        {tabs && tabs.length > 0 && (
          <div
            role="tablist"
            aria-label={`${meta.label} sections`}
            className="mt-6 flex flex-wrap gap-2 border-b border-[#EAE8E2] pb-3"
          >
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(t.key)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-[3px] border px-4 py-2 text-[0.83rem] font-semibold transition-colors ${
                    active
                      ? 'border-[#263F35] bg-[#263F35] text-white'
                      : 'border-[#EAE8E2] bg-white text-[#666661] hover:border-[#C6A96B] hover:text-[#263F35]'
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                  {t.label}
                  {t.badge > 0 && (
                    <span
                      className={`tabular-nums rounded-[2px] px-1.5 py-0.5 text-[0.68rem] font-bold leading-none ${
                        active ? 'bg-white/20 text-white' : 'bg-[#F6F1E6] text-[#7D6330]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-6">{children}</div>
      </Container>
    </div>
  );
}
export default PortalLayout;
