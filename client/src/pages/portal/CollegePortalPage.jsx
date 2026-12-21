import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Handshake,
  BookOpen,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getCollegeOverview,
  getCollegePartnerships,
  requestCollegePartnership,
  getCollegeEnquiries,
  createCollegeEnquiry,
  getCollegePrograms,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'partnerships', label: 'Partnerships', icon: Handshake },
  { key: 'programs', label: 'Training & Drives', icon: BookOpen },
  { key: 'enquiries', label: 'Campus Requests', icon: MessageSquare },
];

export function CollegePortalPage() {
  const { user } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {} });
  const [partnerships, setPartnerships] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [programs, setPrograms] = useState({ courses: [], openDrives: [] });
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [partScope, setPartScope] = useState('');
  const [enqForm, setEnqForm] = useState({
    partnershipInterest: 'Campus Training Program',
    institutionLocation: user?.location || '',
    message: '',
  });

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, ps, es, pr] = await Promise.all([
        getCollegeOverview(),
        getCollegePartnerships(),
        getCollegeEnquiries(),
        getCollegePrograms(),
      ]);
      setOverview(ov);
      setPartnerships(ps || []);
      setEnquiries(es || []);
      setPrograms(pr || { courses: [], openDrives: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRequestPartnership = async (e) => {
    e.preventDefault();
    if (!partScope.trim()) return;
    setError('');
    try {
      await requestCollegePartnership({
        organizationName: user?.organizationName || user?.fullName,
        contactPerson: user?.fullName,
        phone: user?.phone,
        location: user?.location,
        partnershipScope: partScope.trim(),
      });
      setPartScope('');
      notify('College partnership request recorded.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit request.');
    }
  };

  const handleCampusEnquiry = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await createCollegeEnquiry({
        institutionName: user?.organizationName || user?.fullName,
        contactPerson: user?.fullName,
        officialEmail: user?.email,
        mobile: user?.phone || '+910000000000',
        institutionLocation: enqForm.institutionLocation || user?.location || 'India',
        partnershipInterest: enqForm.partnershipInterest,
        message: enqForm.message,
      });
      setEnqForm({ ...enqForm, message: '' });
      notify(`Campus request submitted (${res.referenceId}) and founders notified.`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit campus request.');
    }
  };

  return (
    <PortalLayout
      title={user?.organizationName || 'College Portal'}
      subtitle="Manage institutional partnerships, request campus training calendars, and view active drives."
      tabs={TABS}
      activeTab={tab}
      onTabChange={setTab}
    >
      {toast && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-[#c8eee2] bg-[#E6F7F2] px-4 py-3 text-sm font-semibold text-[#0F766E]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}
      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">
          {error}
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[16px] border border-[#c8eee2] bg-[#E6F7F2] p-5">
            <p className="text-[0.82rem] font-medium text-[#0F766E]">Partnerships</p>
            <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.partnershipsCount ?? 0}</p>
          </div>
          <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
            <p className="text-[0.82rem] font-medium text-[#718096]">Campus Requests</p>
            <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.enquiriesCount ?? 0}</p>
          </div>
          <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
            <p className="text-[0.82rem] font-medium text-[#718096]">Open Drives</p>
            <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.openDrivesCount ?? 0}</p>
          </div>
          <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
            <p className="text-[0.82rem] font-medium text-[#718096]">Training Tracks</p>
            <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.availableCoursesCount ?? 0}</p>
          </div>
        </div>
      )}

      {tab === 'partnerships' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleRequestPartnership} className="space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Request Institutional Partnership</h2>
            <TextareaField id="col-scope" label="Proposed Scope & Cohort Details" required rows={4} value={partScope} onChange={(e) => setPartScope(e.target.value)} placeholder="Describe training batches, placement cell collaboration, or MoU goals..." />
            <Button type="submit" className="w-full">Submit Partnership Request</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white lg:col-span-7">
            <DataTable
              label="College partnerships table"
              loading={loading}
              rows={partnerships}
              rowKey={(p) => p._id}
              emptyTitle="No partnerships submitted yet"
              columns={[{ label: 'Institution' }, { label: 'Scope' }, { label: 'Status' }]}
              renderRow={(p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3.5 font-semibold text-[#123B45]">{p.organizationName}</td>
                  <td className="px-4 py-3.5 text-[#293638]">{p.partnershipScope}</td>
                  <td className="px-4 py-3.5"><Badge tone="emerald">{p.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'programs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Available Campus Training Programs</h2>
            <div className="mt-4 space-y-3">
              {programs.courses.map((c) => (
                <div key={c._id} className="rounded-xl border border-[#E8EDF2] bg-[#F7FAFC]/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-[#123B45]">{c.title}</h3>
                    <Badge tone="blue">{c.category}</Badge>
                  </div>
                  <p className="mt-1 text-[0.83rem] text-[#718096]">{c.summary}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Active Placement &amp; Internship Drives</h2>
            <div className="mt-4 space-y-3">
              {programs.openDrives.length === 0 ? (
                <p className="py-6 text-sm text-[#718096]">No open drives currently listed.</p>
              ) : (
                programs.openDrives.map((d) => (
                  <div key={d._id} className="rounded-xl border border-[#E8EDF2] bg-[#F7FAFC]/70 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-[#123B45]">{d.title}</h3>
                      <Badge tone="pink">{d.type}</Badge>
                    </div>
                    <p className="mt-0.5 text-[0.82rem] text-[#0F766E]">{d.companyName}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleCampusEnquiry} className="space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Submit Campus Drive / Training Request</h2>
            <SelectField id="ce-int" label="Partnership Interest" options={['Campus Training Program', 'Placement Drive Coordination', 'Internship Tie-Up', 'Industry Connect & Guest Sessions']} value={enqForm.partnershipInterest} onChange={(e) => setEnqForm((p) => ({ ...p, partnershipInterest: e.target.value }))} />
            <InputField id="ce-loc" label="Location" value={enqForm.institutionLocation} onChange={(e) => setEnqForm((p) => ({ ...p, institutionLocation: e.target.value }))} />
            <TextareaField id="ce-msg" label="Request Details" required rows={4} value={enqForm.message} onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))} />
            <Button type="submit" className="w-full">Send to MMCG Leadership</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white lg:col-span-7">
            <DataTable
              label="College enquiries table"
              loading={loading}
              rows={enquiries}
              rowKey={(e) => e._id}
              emptyTitle="No campus requests submitted yet"
              columns={[{ label: 'Reference ID' }, { label: 'Interest' }, { label: 'Status' }]}
              renderRow={(e) => (
                <tr key={e._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#123B45]">{e.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#293638]">{e.partnershipInterest}</td>
                  <td className="px-4 py-3.5"><Badge tone="emerald">{e.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
export default CollegePortalPage;
