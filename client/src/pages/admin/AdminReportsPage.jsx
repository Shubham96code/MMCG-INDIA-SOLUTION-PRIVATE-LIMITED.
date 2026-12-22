import React from 'react';
import { Download, FileSpreadsheet, GitBranch, IndianRupee, Users, CreditCard } from 'lucide-react';
import { exportEnquiriesCsv, exportReportCsv } from '../../services/adminService';
import { exportPaymentsCsv } from '../../services/paymentService';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

const REPORTS = [
  {
    key: 'enquiries',
    title: 'Enquiries CRM Report',
    badge: 'Leads & Routing',
    icon: FileSpreadsheet,
    description: 'Complete export of Student, College, Corporate, and Training enquiries with reference IDs, assignment owner, statuses, and delivery audit.',
    action: () => exportEnquiriesCsv(),
  },
  {
    key: 'deals',
    title: '9-Stage Business Pipeline Report',
    badge: 'Workflow',
    icon: GitBranch,
    description: 'Tracks every engagement across Enquiry, Lead, Discussion, Proposal, Agreement, Delivery, Invoice, Payment, and Completion (estimates clearly separated from revenue).',
    action: () => exportReportCsv('deals'),
  },
  {
    key: 'finance',
    title: 'Verified Financial Ledger & P&L',
    badge: 'Revenue & Expenses',
    icon: IndianRupee,
    description: 'Invoice numbers, verified revenue and expense transactions, paid amounts, statuses, dates, and founder attribution.',
    action: () => exportReportCsv('finance'),
  },
  {
    key: 'payments',
    title: 'Razorpay Payments & Refunds Report',
    badge: 'Gateway Audit',
    icon: CreditCard,
    description: 'All verified Razorpay transactions, receipt numbers, order/payment IDs, failed/cancelled attempts, and processed refunds.',
    action: () => exportPaymentsCsv(),
  },
  {
    key: 'candidates',
    title: 'Candidates & Academic Directory',
    badge: 'Talent Pool',
    icon: Users,
    description: 'Registered candidate profiles with degree, branch, graduation year, CGPA/percentage, skills, and issued certificates count.',
    action: () => exportReportCsv('candidates'),
  },
];

export function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Downloadable Business Reports
        </h1>
        <p className="mt-1 text-[0.86rem] text-[#5D645F]">
          Generate formula-safe CSV exports directly from live platform records. Accessible equally to all four SUPER_ADMIN founders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          return (
            <div key={r.key} className="flex flex-col justify-between rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E4D3AA] bg-[#F6F0E2] text-[#183B35]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <Badge tone="ivory">{r.badge}</Badge>
                </div>
                <h2 className="mt-4 text-[1.1rem] font-semibold text-[#183B35]">{r.title}</h2>
                <p className="mt-1.5 text-[0.86rem] leading-relaxed text-[#5D645F]">{r.description}</p>
              </div>
              <div className="mt-5">
                <Button variant="primary" size="sm" onClick={() => r.action().catch(() => {})}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download CSV
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default AdminReportsPage;
