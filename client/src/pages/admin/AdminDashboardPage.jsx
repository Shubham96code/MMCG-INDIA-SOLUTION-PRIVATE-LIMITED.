import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Award, Building2, FileText, IndianRupee, Users } from 'lucide-react';
import { getAnalyticsOverview } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAnalyticsOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const k = data?.kpis || {};
  const fin = data?.financialSummary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.5rem] font-semibold text-[#183B35]">
            Recruitment Operations Dashboard
          </h1>
          <p className="text-[0.86rem] text-[#5D645F]">
            Live overview across all four founders (Equal SUPER_ADMIN). Zero fabricated placements or revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/admin/jobs" size="sm">Manage Jobs</Button>
          <Button as={Link} to="/admin/payments" variant="secondary" size="sm">Invoices &amp; Payments</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Published Jobs', value: loading ? '…' : k.publishedJobs || 0, icon: Briefcase, to: '/admin/jobs' },
          { label: 'Total Applications', value: loading ? '…' : k.totalApplications || 0, icon: FileText, to: '/admin/applications' },
          { label: 'Verified Placements', value: loading ? '…' : k.verifiedPlacements || 0, icon: Award, to: '/admin/placements' },
          { label: 'Employer Revenue (Received)', value: loading ? '…' : formatInr(fin.receivedRevenue), icon: IndianRupee, to: '/admin/payments' },
          { label: 'Active Companies', value: loading ? '…' : k.activeCompanies || 0, icon: Building2, to: '/admin/companies' },
          { label: 'Active Agreements', value: loading ? '…' : k.activeAgreements || 0, icon: FileText, to: '/admin/agreements' },
          { label: 'Registered Candidates', value: loading ? '…' : k.candidatesCount || 0, icon: Users, to: '/admin/candidates' },
          { label: 'Pending Receivables', value: loading ? '…' : formatInr(fin.pendingReceivables), icon: IndianRupee, to: '/admin/finance' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="group rounded-[16px] border border-[#E5E1D8] bg-white p-5 transition-all hover:border-[#C6A96B]">
              <div className="flex items-center justify-between">
                <p className="text-[0.76rem] font-medium text-[#5D645F]">{card.label}</p>
                <Icon className="h-4 w-4 text-[#C6A96B]" />
              </div>
              <p className="mt-2 font-display text-[1.55rem] font-bold tabular-nums text-[#183B35]">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[1.06rem] font-semibold text-[#183B35]">Pending Action Items</h2>
            <Badge tone="gold">{(data?.pendingTasks || []).length}</Badge>
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.pendingTasks || []).length === 0 ? (
              <p className="text-sm text-[#5D645F]">All caught up — no pending invoices or follow-ups.</p>
            ) : (
              data.pendingTasks.map((t) => (
                <Link key={t.id} to={t.to} className="flex items-center justify-between rounded-xl bg-[#F7F5EF] px-4 py-3 text-sm hover:bg-[#EFECE4]">
                  <div>
                    <p className="font-semibold text-[#183B35]">{t.title}</p>
                    <p className="text-xs text-[#5D645F]">{t.meta}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#7C6330]" />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[1.06rem] font-semibold text-[#183B35]">Recent Founder Activity</h2>
            <Link to="/admin/activity" className="text-xs font-semibold text-[#7C6330] hover:underline">View All</Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {(data?.recentActivities || []).length === 0 ? (
              <p className="text-sm text-[#5D645F]">No activity logged yet.</p>
            ) : (
              data.recentActivities.slice(0, 6).map((act) => (
                <div key={act._id} className="rounded-xl border border-[#E5E1D8] px-3.5 py-2.5 text-[0.82rem]">
                  <p className="font-medium text-[#252925]">{act.summary}</p>
                  <p className="mt-0.5 text-[0.7rem] text-[#5D645F]">
                    {act.actorName || 'System'} · {new Date(act.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default AdminDashboardPage;
