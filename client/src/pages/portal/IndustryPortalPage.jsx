import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  MessageSquare,
  Plus,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getIndustryOverview,
  getIndustryJobs,
  postIndustryJob,
  updateIndustryJob,
  getIndustryApplications,
  updateIndustryApplicationStatus,
  getIndustryEnquiries,
  createIndustryEnquiry,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'jobs', label: 'My Job Mandates', icon: Briefcase },
  { key: 'applicants', label: 'Applicants', icon: Users },
  { key: 'enquiries', label: 'Connect Requests', icon: MessageSquare },
];

const STAGES = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'];

export function IndustryPortalPage() {
  const { user } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {} });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [jobForm, setJobForm] = useState({
    title: '',
    type: 'FULL_TIME',
    location: '',
    mode: 'Hybrid',
    stipendOrCtc: '',
    description: '',
  });

  const [enqForm, setEnqForm] = useState({
    serviceRequired: 'Campus Hiring Pipeline',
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
      const [ov, js, apps, es] = await Promise.all([
        getIndustryOverview(),
        getIndustryJobs(),
        getIndustryApplications(),
        getIndustryEnquiries(),
      ]);
      setOverview(ov);
      setJobs(js || []);
      setApplications(apps || []);
      setEnquiries(es || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.description.trim()) {
      setError('Role title and description are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await postIndustryJob({
        ...jobForm,
        companyName: user?.organizationName || user?.fullName,
      });
      setJobModalOpen(false);
      setJobForm({ title: '', type: 'FULL_TIME', location: '', mode: 'Hybrid', stipendOrCtc: '', description: '' });
      notify('Job mandate published live to students and colleges.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to post job mandate.');
    } finally {
      setSaving(false);
    }
  };

  const toggleJobStatus = async (job) => {
    const next = job.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    await updateIndustryJob(job._id, { status: next });
    notify(`Mandate marked as ${next}.`);
    await loadAll();
  };

  const handleStageChange = async (appId, status) => {
    await updateIndustryApplicationStatus(appId, { status });
    notify(`Candidate stage updated to ${status}.`);
    await loadAll();
  };

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await createIndustryEnquiry({
        companyName: user?.organizationName || user?.fullName,
        contactPerson: user?.fullName,
        officialEmail: user?.email,
        phone: user?.phone || '+910000000000',
        industry: user?.industry || 'Corporate',
        serviceRequired: enqForm.serviceRequired,
        message: enqForm.message,
      });
      setEnqForm({ ...enqForm, message: '' });
      notify(`Request sent (${res.referenceId}) and founders notified.`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to send request.');
    }
  };

  return (
    <PortalLayout
      title={user?.organizationName || 'Industry Portal'}
      subtitle="Post job & internship mandates, review applicants, and connect with MMCG leadership."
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[16px] border border-[#f9d0e6] bg-[#FCE7F3] p-5">
              <p className="text-[0.82rem] font-medium text-[#9D174D]">Active Mandates</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.activeJobsCount ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#718096]">Total Applicants</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.totalApplicants ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#718096]">Shortlisted / Selected</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.shortlistedCount ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#718096]">Connect Requests</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">{overview.stats?.enquiriesCount ?? 0}</p>
            </div>
          </div>

          <Button onClick={() => setJobModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post New Job / Internship Mandate
          </Button>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setJobModalOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post Mandate
            </Button>
          </div>
          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white">
            <DataTable
              label="Company job mandates"
              loading={loading}
              rows={jobs}
              rowKey={(j) => j._id}
              emptyTitle="No mandates posted yet"
              columns={[{ label: 'Role' }, { label: 'Type' }, { label: 'Location' }, { label: 'Status' }, { label: 'Action', className: 'text-right' }]}
              renderRow={(j) => (
                <tr key={j._id}>
                  <td className="px-4 py-3.5 font-semibold text-[#123B45]">{j.title}</td>
                  <td className="px-4 py-3.5"><Badge tone="pink">{j.type}</Badge></td>
                  <td className="px-4 py-3.5 text-[#718096]">{j.location || j.mode}</td>
                  <td className="px-4 py-3.5"><Badge tone={j.status === 'OPEN' ? 'emerald' : 'neutral'}>{j.status}</Badge></td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleJobStatus(j)}
                      className="rounded-lg border border-[#E8EDF2] px-3 py-1.5 text-[0.78rem] font-semibold text-[#123B45] hover:bg-[#F7FAFC]"
                    >
                      {j.status === 'OPEN' ? 'Close' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'applicants' && (
        <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white">
          <DataTable
            label="Candidate applicants table"
            loading={loading}
            rows={applications}
            rowKey={(a) => a._id}
            emptyTitle="No applicants yet"
            emptyDescription="Candidates applying to your published mandates appear here."
            columns={[{ label: 'Candidate' }, { label: 'Role' }, { label: 'Qualification' }, { label: 'Hiring Stage' }]}
            renderRow={(a) => (
              <tr key={a._id}>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#123B45]">{a.fullName}</p>
                  <p className="text-[0.75rem] text-[#718096]">{a.email} &middot; {a.mobile}</p>
                </td>
                <td className="px-4 py-3.5 text-[#293638]">{a.job?.title}</td>
                <td className="px-4 py-3.5 text-[#718096]">{a.qualification || '—'}</td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Stage for ${a.fullName}`}
                    value={a.status}
                    onChange={(e) => handleStageChange(a._id, e.target.value)}
                    className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold text-[#123B45]"
                  >
                    {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </td>
              </tr>
            )}
          />
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleSendEnquiry} className="space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Request Industry Connect</h2>
            <SelectField id="ind-srv" label="Service Required" options={['Campus Hiring Pipeline', 'Internship-to-Hire Program', 'Pre-Trained Cohort Sourcing', 'Custom Talent Partnership']} value={enqForm.serviceRequired} onChange={(e) => setEnqForm((p) => ({ ...p, serviceRequired: e.target.value }))} />
            <TextareaField id="ind-msg" label="Details" required rows={4} value={enqForm.message} onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))} />
            <Button type="submit" className="w-full">Send to MMCG Leadership</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white lg:col-span-7">
            <DataTable
              label="Corporate enquiries"
              loading={loading}
              rows={enquiries}
              rowKey={(e) => e._id}
              emptyTitle="No requests submitted yet"
              columns={[{ label: 'Reference ID' }, { label: 'Service' }, { label: 'Status' }]}
              renderRow={(e) => (
                <tr key={e._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#123B45]">{e.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#293638]">{e.serviceRequired}</td>
                  <td className="px-4 py-3.5"><Badge tone="pink">{e.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      <Modal open={jobModalOpen} onClose={() => setJobModalOpen(false)} title="Post Job / Internship Mandate">
        <form onSubmit={handlePostJob} className="space-y-4">
          <InputField id="ij-title" label="Role Title" required value={jobForm.title} onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SelectField id="ij-type" label="Type" options={['FULL_TIME', 'INTERNSHIP']} value={jobForm.type} onChange={(e) => setJobForm((p) => ({ ...p, type: e.target.value }))} />
            <SelectField id="ij-mode" label="Mode" options={['On-site', 'Hybrid', 'Remote']} value={jobForm.mode} onChange={(e) => setJobForm((p) => ({ ...p, mode: e.target.value }))} />
            <InputField id="ij-loc" label="Location" value={jobForm.location} onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))} />
          </div>
          <InputField id="ij-ctc" label="Stipend / CTC (optional)" value={jobForm.stipendOrCtc} onChange={(e) => setJobForm((p) => ({ ...p, stipendOrCtc: e.target.value }))} />
          <TextareaField id="ij-desc" label="Job Description" required rows={4} value={jobForm.description} onChange={(e) => setJobForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setJobModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Mandate
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}
export default IndustryPortalPage;
