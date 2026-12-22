import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Badge } from '../../components/ui/Badge';

const EQUAL_GOVERNANCE_ITEMS = [
  'Create, edit, publish, and close 14-field job listings across all employers.',
  'Review candidate applications, download protected resumes, schedule interviews, and record outcomes.',
  'Manage companies, HR contacts, recruitment requirements, and fixed-fee or percentage-based agreements.',
  'Record placements (strictly counting VERIFIED_PLACED joinings as completed placements) and generate company invoices.',
  'Manage Razorpay employer invoice payments, manually verified bank transfers (UTR-deduplicated), refunds, and adjustments.',
  'Access financial ledgers, downloadable CSV reports, founder/portal user management, and full activity audit logs.',
];

const BUSINESS_MODEL_RULES = [
  'MMCG India Solution Private Limited operates exclusively as a Placement and Recruitment Services company.',
  'No training programs, paid courses, certifications, or learning management subscriptions are offered.',
  'Candidates never pay to register, upload resumes, browse jobs, or apply for positions.',
  'Revenue is earned strictly from employer-paid recruitment services under explicit written agreements.',
  'All four founders hold identical SUPER_ADMIN permissions with zero hierarchy and independent login credentials.',
];

export function AdminSettingsPage() {
  const { admin } = useAdminAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Settings &amp; Equal Governance
        </h1>
        <p className="text-[0.86rem] text-[#5D645F]">
          Backend-enforced equal SUPER_ADMIN governance for all four founders.
        </p>
      </div>

      <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4D3AA] bg-[#F6F0E2] text-[#7C6330]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">{admin?.fullName}</h2>
            <p className="text-[0.82rem] text-[#5D645F]">{admin?.email}</p>
          </div>
          <Badge tone="emerald" className="ml-auto">
            {admin?.role || 'SUPER_ADMIN'} · Equal Full Access
          </Badge>
        </div>
      </div>

      <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[1rem] font-semibold text-[#183B35]">
            Equal 4-Founder SUPER_ADMIN Permissions
          </h2>
          <Badge tone="gold">Zero Hierarchy</Badge>
        </div>
        <p className="mt-1 text-[0.84rem] text-[#5D645F]">
          Every founder account holds the exact same <code className="font-mono text-[#183B35]">SUPER_ADMIN</code> role with individual activity log attribution for accountability.
        </p>
        <ul className="mt-4 space-y-2.5">
          {EQUAL_GOVERNANCE_ITEMS.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[0.86rem] text-[#252925]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-[16px] border border-[#E5E1D8] bg-[#F7F5EF]/70 p-6">
        <h2 className="text-[1rem] font-semibold text-[#183B35]">
          Platform Business Model Safeguards
        </h2>
        <ul className="mt-3 space-y-2">
          {BUSINESS_MODEL_RULES.map((rule) => (
            <li key={rule} className="flex items-start gap-2.5 text-[0.85rem] text-[#5D645F]">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6A96B]" aria-hidden="true" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export default AdminSettingsPage;
