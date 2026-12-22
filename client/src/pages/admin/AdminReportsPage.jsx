import React from 'react';
import { Download } from 'lucide-react';
import { exportEnquiriesCsv, exportReportCsv } from '../../services/adminService';
import { exportPaymentsCsv } from '../../services/paymentService';
import { Button } from '../../components/ui/Button';

const REPORTS = [
  {
    title: 'Applications Report',
    desc: 'All candidate applications, statuses, interviews count, resume status, and dates.',
    action: () => exportReportCsv('applications'),
  },
  {
    title: 'Placements Report',
    desc: 'Verified placements, offers, joining dates, agreed fees, and invoice/payment statuses.',
    action: () => exportReportCsv('placements'),
  },
  {
    title: 'Candidates Directory',
    desc: 'Candidate profiles, qualifications, experience, skills, and resume upload status.',
    action: () => exportReportCsv('candidates'),
  },
  {
    title: 'Company Payments & Transfers',
    desc: 'Employer Razorpay payments, verified bank transfers (UTR), refunds, and receipts.',
    action: () => exportPaymentsCsv(),
  },
  {
    title: 'Revenue & Finance Ledger',
    desc: 'Employer recruitment revenue categories, pending receivables, and expenses.',
    action: () => exportReportCsv('finance'),
  },
  {
    title: 'Enquiries Report',
    desc: 'All employer hiring requirements and candidate support enquiries with assignments.',
    action: () => exportEnquiriesCsv(),
  },
];

export function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Reports &amp; CSV Exports
        </h1>
        <p className="text-[0.86rem] text-[#5D645F]">
          All four founders share identical SUPER_ADMIN access to download verified recruitment &amp; financial reports.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <div key={r.title} className="flex flex-col justify-between rounded-[16px] border border-[#E5E1D8] bg-white p-6">
            <div>
              <h2 className="text-[1.05rem] font-semibold text-[#183B35]">{r.title}</h2>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-[#5D645F]">{r.desc}</p>
            </div>
            <div className="mt-5">
              <Button variant="secondary" size="sm" onClick={r.action}>
                <Download className="h-4 w-4" />
                Download CSV
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default AdminReportsPage;
