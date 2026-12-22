import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowRight, Inbox, Sparkles, CheckCircle2, Clock } from 'lucide-react';
import { getAnalyticsOverview } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { SkeletonBlock, AnimatedCounter } from '../../components/ui/MotionPrimitives';

const STATUS_BADGE = {
  NEW: 'blue',
  ASSIGNED: 'neutral',
  CONTACTED: 'blue',
  FOLLOW_UP: 'pink',
  INTERESTED: 'emerald',
  CONVERTED: 'emeraldSolid',
  CLOSED: 'neutral',
};

const CAT_BADGE = {
  STUDENT: 'blue',
  COLLEGE: 'emerald',
  CORPORATE: 'pink',
  GENERAL: 'neutral',
};

const DONUT_COLORS = ['#19A987', '#123B45', '#db2777', '#60a5fa'];

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getAnalyticsOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Unable to load dashboard analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <SkeletonBlock key={n} className="h-[118px] rounded-[16px]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <SkeletonBlock className="h-[320px] rounded-[16px] lg:col-span-8" />
          <SkeletonBlock className="h-[320px] rounded-[16px] lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[16px] border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        {error}
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const categories = data?.categoryBreakdown || {};
  const portalUsers = data?.portalUsers || {};
  const total = kpis.totalEnquiries || 0;
  const convertedRate = total > 0 ? ((kpis.convertedLeads / total) * 100).toFixed(1) : '0.0';

  const donutData = [
    { name: 'Converted', value: kpis.convertedLeads || 0 },
    { name: 'Interested', value: kpis.interestedLeads || 0 },
    { name: 'Pending', value: kpis.pendingEnquiries || 0 },
    { name: 'Open', value: (kpis.newEnquiries || 0) + (kpis.contactedLeads || 0) },
  ].filter((d) => d.value > 0);

  const rawTrend = data?.trend || [];
  const trendData =
    rawTrend.length > 1
      ? rawTrend
      : rawTrend.length === 1
      ? [{ label: 'Prior', total: 0, converted: 0 }, ...rawTrend]
      : [
          { label: 'Prior', total: 0, converted: 0 },
          { label: 'Current', total, converted: kpis.convertedLeads || 0 },
        ];

  const catList = [
    { label: 'Student', count: categories.STUDENT || 0, bar: 'bg-[#183B35]' },
    { label: 'College', count: categories.COLLEGE || 0, bar: 'bg-[#19A987]' },
    { label: 'Corporate', count: categories.CORPORATE || 0, bar: 'bg-[#C6A96B]' },
    { label: 'Training', count: categories.TRAINING || 0, bar: 'bg-[#7C6330]' },
  ];

  const fin = data?.financialSummary || { receivedRevenue: 0, pendingReceivables: 0, totalExpenses: 0, netProfit: 0 };
  const pendingTasks = data?.pendingTasks || [];
  const dealStageCounts = data?.dealStageCounts || {};
  const maxWorkload = Math.max(1, ...(data?.founderWorkload || []).map((f) => f.assignedCount));

  return (
    <div className="space-y-6">
      {/* Row 0: Verified Financial & Pipeline Snapshot */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/admin/finance" className="rounded-[16px] border border-[#183B35] bg-[#183B35] p-5 text-white transition-transform hover:-translate-y-0.5">
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-[#C6A96B]">Verified Received Revenue</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-white">
            ₹{Number(fin.receivedRevenue || 0).toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[0.72rem] text-white/75">
            Net Profit: ₹{Number(fin.netProfit || 0).toLocaleString('en-IN')}
          </p>
        </Link>
        <Link to="/admin/finance" className="rounded-[16px] border border-[#E4D3AA] bg-[#F6F0E2] p-5 transition-transform hover:-translate-y-0.5">
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-[#7C6330]">Pending Receivables</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            ₹{Number(fin.pendingReceivables || 0).toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[0.72rem] text-[#5D645F]">Verified invoices awaiting payment</p>
        </Link>
        <Link to="/admin/workflow" className="rounded-[16px] border border-[#E5E1D8] bg-white p-5 transition-transform hover:-translate-y-0.5">
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-[#5D645F]">Active Workflow Deals</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            {kpis.activeDealsCount ?? 0}
          </p>
          <p className="mt-1 text-[0.72rem] text-[#5D645F]">Completed: {dealStageCounts.COMPLETION || 0}</p>
        </Link>
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-[#5D645F]">Pending Action Queue</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            {pendingTasks.length}
          </p>
          <p className="mt-1 text-[0.72rem] text-[#7C6330]">Equal 4-Founder Visibility</p>
        </div>
      </div>

      {/* Row 1: 4 Executive Bento KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[16px] border border-[#d6e6ff] bg-[#EAF3FF] p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[0.82rem] font-medium text-[#123B45]">Total Enquiries</p>
            <Inbox className="h-4 w-4 text-[#123B45]" aria-hidden="true" />
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="tabular-nums font-display text-[2.1rem] font-bold leading-none text-[#123B45]">
              <AnimatedCounter value={kpis.totalEnquiries ?? 0} duration={450} />
            </p>
            <Badge tone="neutral" className="bg-white/90">
              {data?.isDemo ? 'Demo Preview' : 'Live DB'}
            </Badge>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[0.82rem] font-medium text-[#718096]">New Enquiries</p>
            <Sparkles className="h-4 w-4 text-[#3b82f6]" aria-hidden="true" />
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="tabular-nums font-display text-[2.1rem] font-bold leading-none text-[#123B45]">
              <AnimatedCounter value={kpis.newEnquiries ?? 0} duration={450} />
            </p>
            <Badge tone="blue">Awaiting Triage</Badge>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[0.82rem] font-medium text-[#718096]">Converted Leads</p>
            <CheckCircle2 className="h-4 w-4 text-[#19A987]" aria-hidden="true" />
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="tabular-nums font-display text-[2.1rem] font-bold leading-none text-[#123B45]">
              <AnimatedCounter value={kpis.convertedLeads ?? 0} duration={450} />
            </p>
            <Badge tone="emerald">{convertedRate}% Rate</Badge>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
          <div className="flex items-center justify-between">
            <p className="text-[0.82rem] font-medium text-[#718096]">Pending &amp; Follow-up</p>
            <Clock className="h-4 w-4 text-[#db2777]" aria-hidden="true" />
          </div>
          <div className="mt-4 flex items-end justify-between gap-2">
            <p className="tabular-nums font-display text-[2.1rem] font-bold leading-none text-[#123B45]">
              <AnimatedCounter value={kpis.pendingEnquiries ?? 0} duration={450} />
            </p>
            <Badge tone="pink">Action Queue</Badge>
          </div>
        </div>
      </div>

      {/* Compact Ecosystem Strip */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[14px] border border-[#E8EDF2] bg-white px-5 py-3.5 text-[0.82rem]">
        <span className="font-semibold text-[#123B45]">Pipeline &amp; Accounts:</span>
        <span className="text-[#718096]">
          Contacted <strong className="tabular-nums text-[#123B45]">{kpis.contactedLeads ?? 0}</strong>
        </span>
        <span className="text-[#718096]">
          Closed <strong className="tabular-nums text-[#123B45]">{kpis.closedEnquiries ?? 0}</strong>
        </span>
        <span className="rounded-full bg-[#EAF3FF] px-2.5 py-0.5 text-[#123B45]">
          Students <strong className="tabular-nums">{portalUsers.STUDENT ?? 0}</strong>
        </span>
        <span className="rounded-full bg-[#E6F7F2] px-2.5 py-0.5 text-[#0F766E]">
          Colleges <strong className="tabular-nums">{portalUsers.COLLEGE ?? 0}</strong>
        </span>
        <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[#9D174D]">
          Industry <strong className="tabular-nums">{portalUsers.INDUSTRY ?? 0}</strong>
        </span>
      </div>

      {/* Row 2: 8/4 Interactive Charts Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6 shadow-[0_1px_2px_rgba(18,59,69,0.03)] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[1.05rem] font-semibold text-[#123B45]">
                Enquiries &amp; Conversions Over Time
              </h2>
              <p className="text-[0.8rem] text-[#718096]">
                {data?.isDemo ? 'Sample preview weekly trend' : 'Real-time MongoDB weekly aggregation'}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[0.76rem] font-medium text-[#718096]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#123B45]" /> Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#19A987]" /> Converted
              </span>
            </div>
          </div>
          <div className="mt-5 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="mmcgTotalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EAF3FF" stopOpacity={0.9} />
                    <stop offset="95%" stopColor="#EAF3FF" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="mmcgConvFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#19A987" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#19A987" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#718096', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#718096', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E8EDF2',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#123B45',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Enquiries"
                  stroke="#123B45"
                  strokeWidth={2.2}
                  fill="url(#mmcgTotalFill)"
                  dot={{ r: 3, strokeWidth: 2, fill: '#FFFFFF' }}
                  activeDot={{ r: 5 }}
                  animationDuration={420}
                />
                <Area
                  type="monotone"
                  dataKey="converted"
                  name="Converted"
                  stroke="#19A987"
                  strokeWidth={2.2}
                  fill="url(#mmcgConvFill)"
                  dot={{ r: 3, strokeWidth: 2, fill: '#FFFFFF' }}
                  activeDot={{ r: 5 }}
                  animationDuration={420}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Conversion Gauge */}
        <div className="flex flex-col rounded-[16px] border border-[#E8EDF2] bg-white p-6 shadow-[0_1px_2px_rgba(18,59,69,0.03)] lg:col-span-4">
          <h2 className="text-[1.05rem] font-semibold text-[#123B45]">
            Pipeline Breakdown
          </h2>
          <p className="text-[0.8rem] text-[#718096]">Active status distribution</p>

          <div className="relative mt-4 flex h-[200px] items-center justify-center">
            {donutData.length === 0 ? (
              <p className="text-sm text-[#718096]">No enquiries recorded yet.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={2}
                      stroke="none"
                      animationDuration={420}
                    >
                      {donutData.map((_, i) => (
                        <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="tabular-nums font-display text-[1.45rem] font-bold text-[#123B45]">
                    {convertedRate}%
                  </span>
                  <span className="text-[0.66rem] font-semibold uppercase tracking-wider text-[#718096]">
                    Converted
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="mt-auto grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2 text-[0.76rem]">
            {donutData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 truncate text-[#718096]">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
                  />
                  {d.name}
                </span>
                <span className="tabular-nums font-semibold text-[#123B45]">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: 3-Column Operational Bento */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Recent Enquiries */}
        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5">
            <h2 className="text-[1rem] font-semibold text-[#123B45]">Recent Enquiries</h2>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-[0.8rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[#F1F5F9]">
            {(data?.recentEnquiries || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-[#718096]">
                No enquiries submitted yet.
              </p>
            ) : (
              data.recentEnquiries.map((e) => (
                <Link
                  key={e._id}
                  to={`/admin/enquiries?open=${e._id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[#F7FAFC]/70"
                >
                  <div className="min-w-0">
                    <p className="tabular-nums truncate text-[0.83rem] font-semibold text-[#123B45]">
                      {e.referenceId}
                    </p>
                    <p className="truncate text-[0.76rem] text-[#718096]">
                      {e.contactName} {e.organizationName ? `· ${e.organizationName}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone={CAT_BADGE[e.category] || 'neutral'}>{e.category}</Badge>
                    <Badge tone={STATUS_BADGE[e.status] || 'neutral'}>{e.status}</Badge>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Category & 4-Founder Workload */}
        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)] lg:col-span-4">
          <h2 className="text-[1rem] font-semibold text-[#123B45]">Category &amp; Workload</h2>
          <p className="text-[0.78rem] text-[#718096]">Audience split and founder assignments</p>

          <div className="mt-4 space-y-3">
            {catList.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-[0.8rem]">
                    <span className="font-medium text-[#123B45]">{item.label}</span>
                    <span className="tabular-nums text-[#718096]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className={`h-full rounded-full ${item.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-[#F1F5F9] pt-4">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.07em] text-[#718096]">
              4-Founder Assignments
            </p>
            <div className="mt-3 space-y-2.5">
              {(data?.founderWorkload || []).map((f) => {
                const wPct = Math.round((f.assignedCount / maxWorkload) * 100);
                return (
                  <div key={f.id}>
                    <div className="flex justify-between text-[0.78rem]">
                      <span className="truncate font-medium text-[#293638]">{f.title || f.fullName}</span>
                      <span className="tabular-nums font-semibold text-[#123B45]">
                        {f.assignedCount}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        className="h-full rounded-full bg-[#123B45] transition-all duration-500"
                        style={{ width: `${f.assignedCount > 0 ? Math.max(8, wPct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 shadow-[0_1px_2px_rgba(18,59,69,0.03)] lg:col-span-3">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5">
            <h2 className="text-[1rem] font-semibold text-[#123B45]">Live Activity</h2>
            <Link to="/admin/activity" className="text-[0.78rem] font-semibold text-[#0F766E]">
              Logs
            </Link>
          </div>
          <div className="mt-3 space-y-3.5">
            {pendingTasks.length > 0 && (
              <div className="mb-4 space-y-2 border-b border-[#E5E1D8] pb-3.5">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.07em] text-[#7C6330]">
                  Pending Tasks &amp; Follow-ups
                </p>
                {pendingTasks.slice(0, 4).map((t) => (
                  <Link
                    key={t.id}
                    to={t.link}
                    className="block rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-2.5 py-2 transition-colors hover:border-[#C6A96B]"
                  >
                    <p className="truncate text-[0.78rem] font-semibold text-[#183B35]">{t.title}</p>
                    <p className="text-[0.68rem] text-[#5D645F]">{t.subtitle}</p>
                  </Link>
                ))}
              </div>
            )}
            {(data?.recentActivities || []).length === 0 ? (
              <p className="py-8 text-center text-sm text-[#718096]">No activity yet.</p>
            ) : (
              data.recentActivities.slice(0, 5).map((act) => (
                <div key={act._id} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#19A987]" />
                  <div className="min-w-0">
                    <p className="text-[0.8rem] leading-snug text-[#293638]">{act.summary}</p>
                    <p className="mt-0.5 text-[0.68rem] text-[#718096]">
                      {new Date(act.createdAt).toLocaleString()}
                    </p>
                  </div>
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
