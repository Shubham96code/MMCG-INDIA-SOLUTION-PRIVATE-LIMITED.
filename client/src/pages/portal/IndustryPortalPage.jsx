import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  GraduationCap,
  MessageSquare,
  Building2,
  Plus,
  CheckCircle2,
  Loader2,
  CreditCard,
} from 'lucide-react';
import { PortalPaymentsPanel } from '../../components/payments/PortalPaymentsPanel';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getIndustryOverview,
  getIndustryJobs,
  postIndustryJob,
  updateIndustryJob,
  getIndustryApplications,
  updateIndustryApplicationStatus,
  getIndustryPartnerships,
  getIndustryEnquiries,
  createIndustryEnquiry,
  updatePortalProfile,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'jobs', label: 'Job Mandates', icon: Briefcase },
  { key: 'applicants', label: 'Shortlisting & Interviews', icon: Users },
  { key: 'training', label: 'Corporate Training', icon: GraduationCap },
  { key: 'payments', label: 'Invoices & Payments', icon: CreditCard },
  { key: 'enquiries', label: 'Partnership & Profile', icon: Building2 },
];

const STAGES = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'];

export function IndustryPortalPage() {
  const { user, setUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {} });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [partnerships, setPartnerships] = useState([]);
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

  const [trainingForm, setTrainingForm] = useState({
    topicOrSkill: '',
    expectedBatchSize: '',
    preferredMode: 'Hybrid',
    message: '',
  });

  const [metaForm, setMetaForm] = useState({
    companySize: user?.companyMetadata?.companySize || '',
    website: user?.companyMetadata?.website || '',
    hiringFocus: user?.companyMetadata?.hiringFocus || '',
  });

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, js, apps, ps, es] = await Promise.all([
        getIndustryOverview(),
        getIndustryJobs(),
        getIndustryApplications(),
        getIndustryPartnerships(),
        getIndustryEnquiries(),
      ]);
      setOverview(ov);
      setJobs(js || []);
      setApplications(apps || []);
      setPartnerships(ps || []);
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
      const res = await createIndustryEnquiry(
        {
          companyName: user?.organizationName || user?.fullName,
          contactPerson: user?.fullName,
          officialEmail: user?.email,
          phone: user?.phone || '+910000000000',
          industry: user?.industry || 'Corporate',
          serviceRequired: enqForm.serviceRequired,
          message: enqForm.message,
        },
        'CORPORATE'
      );
      setEnqForm({ ...enqForm, message: '' });
      notify(`Request sent (${res.referenceId}) and all four founders notified.`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to send request.');
    }
  };

  const handleTrainingEnquiry = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await createIndustryEnquiry(
        {
          organizationOrIndividual: user?.organizationName || user?.fullName,
          contactPerson: user?.fullName,
          email: user?.email,
          mobile: user?.phone || '+910000000000',
          audienceType: 'Corporate Team',
          topicOrSkill: trainingForm.topicOrSkill,
          expectedBatchSize: trainingForm.expectedBatchSize,
          preferredMode: trainingForm.preferredMode,
          message: trainingForm.message,
        },
        'TRAINING'
      );
      setTrainingForm({ topicOrSkill: '', expectedBatchSize: '', preferredMode: 'Hybrid', message: '' });
      notify(`Corporate training enquiry submitted (${res.referenceId}).`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit training enquiry.');
    }
  };

  const handleSaveMeta = async (e) => {
    e.preventDefault();
    try {
      const updated = await updatePortalProfile({ companyMetadata: metaForm });
      setUser(updated);
      notify('Corporate profile updated.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update profile.');
    }
  };

  return (
    <PortalLayout
      title={user?.organizationName || 'Corporate Portal'}
      subtitle="Manage recruitment mandates, shortlist candidates, coordinate interviews, and request corporate training."
      tabs={TABS}
      activeTab={tab}
      onTabChange={setTab}
    >
      {toast && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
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
            <div className="rounded-[16px] border border-[#E4D3AA] bg-[#F6F0E2]/70 p-5">
              <p className="text-[0.82rem] font-medium text-[#7C6330]">Active Mandates</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{overview.stats?.activeJobsCount ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#5D645F]">Total Applicants</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{overview.stats?.totalApplicants ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#C6E2DA] bg-[#E6F4F0]/60 p-5">
              <p className="text-[0.82rem] font-medium text-[#183B35]">Shortlisted / Selected</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{overview.stats?.shortlistedCount ?? 0}</p>
            </div>
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#5D645F]">Enquiries Sent</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{overview.stats?.enquiriesCount ?? 0}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setJobModalOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post New Job / Internship Mandate
            </Button>
            <Button variant="secondary" onClick={() => setTab('training')}>
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Request Corporate Training
            </Button>
          </div>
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
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
            <DataTable
              label="Company job mandates"
              loading={loading}
              rows={jobs}
              rowKey={(j) => j._id}
              emptyTitle="No mandates posted yet"
              columns={[{ label: 'Role' }, { label: 'Type' }, { label: 'Location' }, { label: 'Status' }, { label: 'Action', className: 'text-right' }]}
              renderRow={(j) => (
                <tr key={j._id}>
                  <td className="px-4 py-3.5 font-semibold text-[#183B35]">{j.title}</td>
                  <td className="px-4 py-3.5"><Badge tone="gold">{j.type}</Badge></td>
                  <td className="px-4 py-3.5 text-[#5D645F]">{j.location || j.mode}</td>
                  <td className="px-4 py-3.5"><Badge tone={j.status === 'OPEN' ? 'emerald' : 'neutral'}>{j.status}</Badge></td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleJobStatus(j)}
                      className="rounded-lg border border-[#E5E1D8] px-3 py-1.5 text-[0.78rem] font-semibold text-[#183B35] hover:bg-[#F7F5EF]"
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
        <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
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
                  <p className="font-semibold text-[#183B35]">{a.fullName}</p>
                  <p className="text-[0.75rem] text-[#5D645F]">{a.email} &middot; {a.mobile}</p>
                </td>
                <td className="px-4 py-3.5 text-[#252925]">{a.job?.title}</td>
                <td className="px-4 py-3.5 text-[#5D645F]">{a.qualification || '—'}</td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Stage for ${a.fullName}`}
                    value={a.status}
                    onChange={(e) => handleStageChange(a._id, e.target.value)}
                    className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold text-[#183B35]"
                  >
                    {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </td>
              </tr>
            )}
          />
        </div>
      )}

      {tab === 'training' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleTrainingEnquiry} className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Corporate Training Enquiry</h2>
            <InputField id="ct-topic" label="Skill / Training Topic" required placeholder="e.g., Full-Stack React, Data Engineering" value={trainingForm.topicOrSkill} onChange={(e) => setTrainingForm((p) => ({ ...p, topicOrSkill: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <InputField id="ct-size" label="Team Size" placeholder="e.g., 25" value={trainingForm.expectedBatchSize} onChange={(e) => setTrainingForm((p) => ({ ...p, expectedBatchSize: e.target.value }))} />
              <SelectField id="ct-mode" label="Mode" options={['Hybrid', 'On-Campus / On-Site', 'Live Online']} value={trainingForm.preferredMode} onChange={(e) => setTrainingForm((p) => ({ ...p, preferredMode: e.target.value }))} />
            </div>
            <TextareaField id="ct-msg" label="Requirement Scope" required rows={4} value={trainingForm.message} onChange={(e) => setTrainingForm((p) => ({ ...p, message: e.target.value }))} />
            <Button type="submit" className="w-full">Submit Training Requirement</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-7">
            <DataTable
              label="Corporate training enquiries"
              loading={loading}
              rows={enquiries.filter((e) => e.category === 'TRAINING')}
              rowKey={(e) => e._id}
              emptyTitle="No corporate training enquiries yet"
              columns={[{ label: 'Reference ID' }, { label: 'Topic' }, { label: 'Status' }]}
              renderRow={(e) => (
                <tr key={e._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{e.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#252925]">{e.topicOrSkill || e.interestedService}</td>
                  <td className="px-4 py-3.5"><Badge tone="gold">{e.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'payments' && <PortalPaymentsPanel mode="CORPORATE" onPaymentVerified={loadAll} />}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <form onSubmit={handleSendEnquiry} className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Request Hiring Partnership</h2>
              <SelectField id="ind-srv" label="Service Required" options={['Campus Hiring Pipeline', 'Internship-to-Hire Program', 'Pre-Trained Cohort Sourcing', 'Custom Talent Partnership']} value={enqForm.serviceRequired} onChange={(e) => setEnqForm((p) => ({ ...p, serviceRequired: e.target.value }))} />
              <TextareaField id="ind-msg" label="Details" required rows={3} value={enqForm.message} onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))} />
              <Button type="submit" className="w-full">Send to MMCG Co-Founders</Button>
            </form>

            <form onSubmit={handleSaveMeta} className="space-y-3 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Corporate Profile</h2>
              <InputField id="im-size" label="Company Size" placeholder="e.g., 50-200 employees" value={metaForm.companySize} onChange={(e) => setMetaForm((p) => ({ ...p, companySize: e.target.value }))} />
              <InputField id="im-web" label="Website" placeholder="https://..." value={metaForm.website} onChange={(e) => setMetaForm((p) => ({ ...p, website: e.target.value }))} />
              <InputField id="im-focus" label="Hiring Focus" placeholder="e.g., Software, Data, Operations" value={metaForm.hiringFocus} onChange={(e) => setMetaForm((p) => ({ ...p, hiringFocus: e.target.value }))} />
              <Button type="submit" variant="secondary" className="w-full">Save Profile</Button>
            </form>
          </div>
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
              <DataTable
                label="Corporate enquiries"
                loading={loading}
                rows={enquiries}
                rowKey={(e) => e._id}
                emptyTitle="No requests submitted yet"
                columns={[{ label: 'Reference ID' }, { label: 'Category' }, { label: 'Service / Topic' }, { label: 'Status' }]}
                renderRow={(e) => (
                  <tr key={e._id}>
                    <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{e.referenceId}</td>
                    <td className="px-4 py-3.5"><Badge tone="ivory">{e.category}</Badge></td>
                    <td className="px-4 py-3.5 text-[#252925]">{e.serviceRequired || e.topicOrSkill}</td>
                    <td className="px-4 py-3.5"><Badge tone="gold">{e.status}</Badge></td>
                  </tr>
                )}
              />
            </div>

            <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
              <div className="border-b border-[#E5E1D8] px-5 py-3.5">
                <h3 className="text-[0.95rem] font-semibold text-[#183B35]">Partnership Records</h3>
              </div>
              <DataTable
                label="Corporate partnership records"
                loading={loading}
                rows={partnerships}
                rowKey={(p) => p._id}
                emptyTitle="No active partnership record yet"
                columns={[{ label: 'Company' }, { label: 'Scope' }, { label: 'Status' }]}
                renderRow={(p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-semibold text-[#183B35]">{p.organizationName}</td>
                    <td className="px-4 py-3 text-[#252925]">{p.partnershipScope}</td>
                    <td className="px-4 py-3"><Badge tone="emerald">{p.status}</Badge></td>
                  </tr>
                )}
              />
            </div>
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
