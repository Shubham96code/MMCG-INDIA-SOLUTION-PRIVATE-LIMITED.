import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Users,
  FileText,
  CreditCard,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getEmployerOverview,
  getEmployerJobs,
  postEmployerJob,
  getEmployerApplications,
  updateEmployerApplicationStatus,
  getEmployerAgreements,
  getEmployerPlacements,
  updatePortalProfile,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { PortalPaymentsPanel } from '../../components/payments/PortalPaymentsPanel';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Company Profile', icon: Building2 },
  { id: 'jobs', label: 'Job Requests', icon: Briefcase },
  { id: 'applicants', label: 'Applicants', icon: Users },
  { id: 'agreements', label: 'Agreements & Hires', icon: FileText },
  { id: 'payments', label: 'Invoices & Payments', icon: CreditCard },
];

export function EmployerPortalPage() {
  const { user, refreshUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {} });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [jobModal, setJobModal] = useState(false);
  const [toast, setToast] = useState('');
  const [profile, setProfile] = useState({ organizationName: '', phone: '', location: '', industry: '', website: '', companySize: '', hiringFocus: '' });
  const [jobForm, setJobForm] = useState({
    title: '', department: '', location: '', mode: 'On-site', employmentType: 'FULL_TIME',
    experienceRequired: '', qualification: '', skillsText: '', salaryRange: '', vacancies: 1, description: '', applicationDeadline: '',
  });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const loadAll = async () => {
    const [ov, j, a, ag, pl] = await Promise.all([
      getEmployerOverview(),
      getEmployerJobs(),
      getEmployerApplications(),
      getEmployerAgreements(),
      getEmployerPlacements(),
    ]);
    setOverview(ov || { stats: {} });
    setJobs(j || []);
    setApplications(a || []);
    setAgreements(ag || []);
    setPlacements(pl || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!user) return;
    setProfile({
      organizationName: user.organizationName || '',
      phone: user.phone || '',
      location: user.location || '',
      industry: user.industry || '',
      website: user.companyMetadata?.website || '',
      companySize: user.companyMetadata?.companySize || '',
      hiringFocus: user.companyMetadata?.hiringFocus || '',
    });
  }, [user]);

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    await updatePortalProfile({
      organizationName: profile.organizationName,
      phone: profile.phone,
      location: profile.location,
      industry: profile.industry,
      companyMetadata: { website: profile.website, companySize: profile.companySize, hiringFocus: profile.hiringFocus },
    });
    await refreshUser();
    notify('Company profile updated.');
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    await postEmployerJob({
      ...jobForm,
      companyName: user?.organizationName || user?.fullName,
      skills: jobForm.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      vacancies: Number(jobForm.vacancies) || 1,
      status: 'DRAFT',
    });
    setJobModal(false);
    setJobForm({ title: '', department: '', location: '', mode: 'On-site', employmentType: 'FULL_TIME', experienceRequired: '', qualification: '', skillsText: '', salaryRange: '', vacancies: 1, description: '', applicationDeadline: '' });
    await loadAll();
    notify('Job requirement submitted to MMCG founders for publishing.');
  };

  const handleAppStatus = async (appId, status) => {
    await updateEmployerApplicationStatus(appId, { status });
    await loadAll();
    notify(`Applicant moved to ${status.replace(/_/g, ' ')}.`);
  };

  const s = overview.stats || {};

  return (
    <PortalLayout
      title="Employer Portal"
      subtitle={user?.organizationName || 'Manage recruitment mandates, shortlisted applicants, agreements, and invoices.'}
      tabs={TABS}
      activeTab={tab}
      onTabChange={setTab}
    >
      <div className="space-y-6">
        {toast && (
          <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </div>
        )}

        {tab === 'overview' && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[
              { label: 'Active Jobs', value: s.activeJobs || 0 },
              { label: 'Total Mandates', value: s.totalJobs || 0 },
              { label: 'Applicants', value: s.applicationsCount || 0 },
              { label: 'Verified Hires', value: s.verifiedPlacements || 0 },
              { label: 'Active Agreements', value: s.activeAgreements || 0 },
            ].map((k) => (
              <div key={k.label} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                <p className="text-[0.75rem] font-medium text-[#5D645F]">{k.label}</p>
                <p className="mt-2 font-display text-[1.6rem] font-bold tabular-nums text-[#183B35]">{k.value}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveCompany} className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 space-y-4">
            <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Company Profile</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField id="ep-org" label="Company Name" value={profile.organizationName} onChange={(e) => setProfile((p) => ({ ...p, organizationName: e.target.value }))} />
              <InputField id="ep-ind" label="Industry" value={profile.industry} onChange={(e) => setProfile((p) => ({ ...p, industry: e.target.value }))} />
              <InputField id="ep-loc" label="Headquarters / Location" value={profile.location} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} />
              <InputField id="ep-ph" label="Phone" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
              <InputField id="ep-size" label="Company Size" value={profile.companySize} onChange={(e) => setProfile((p) => ({ ...p, companySize: e.target.value }))} />
              <InputField id="ep-web" label="Website" value={profile.website} onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))} />
            </div>
            <InputField id="ep-focus" label="Hiring Focus" value={profile.hiringFocus} onChange={(e) => setProfile((p) => ({ ...p, hiringFocus: e.target.value }))} />
            <div className="flex justify-end"><Button type="submit">Save Company Profile</Button></div>
          </form>
        )}

        {tab === 'jobs' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-display text-[1.15rem] font-semibold text-[#183B35]">Job Mandates &amp; Requests</h2>
              <Button onClick={() => setJobModal(true)}>
                <Plus className="h-4 w-4" />
                Submit Job Request
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {jobs.length === 0 ? (
                <p className="text-sm text-[#5D645F]">No job mandates submitted yet.</p>
              ) : (
                jobs.map((j) => (
                  <div key={j._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-semibold text-[#183B35]">{j.title}</h3>
                        <p className="text-[0.8rem] text-[#5D645F]">{j.department || 'General'} · {j.location} ({j.mode})</p>
                      </div>
                      <Badge tone={j.status === 'PUBLISHED' || j.status === 'OPEN' ? 'emerald' : 'gold'}>{j.status}</Badge>
                    </div>
                    <p className="mt-2 text-[0.82rem] text-[#5D645F]">{j.salaryRange || 'Compensation per discussion'} · {j.vacancies || 1} vacancies</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'applicants' && (
          <div className="space-y-3">
            {applications.length === 0 ? (
              <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">
                No candidate applications on your mandates yet.
              </div>
            ) : (
              applications.map((a) => (
                <div key={a._id} className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                  <div>
                    <p className="font-semibold text-[#183B35]">{a.fullName}</p>
                    <p className="text-[0.8rem] text-[#5D645F]">{a.job?.title} · {a.email} · {a.experience || 'Exp N/A'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="gold">{(a.status || '').replace(/_/g, ' ')}</Badge>
                    <Button size="sm" variant="secondary" onClick={() => handleAppStatus(a._id, 'SHORTLISTED')}>Shortlist</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleAppStatus(a._id, 'REJECTED')}>Reject</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'agreements' && (
          <div className="space-y-6">
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Active Recruitment Agreements</h2>
              {agreements.length === 0 ? (
                <p className="mt-3 text-sm text-[#5D645F]">No agreements attached yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {agreements.map((ag) => (
                    <div key={ag._id} className="rounded-xl bg-[#F7F5EF] p-4 flex flex-wrap justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#183B35]">{ag.title}</p>
                        <p className="text-[0.8rem] text-[#5D645F]">
                          {ag.agreementCode} · {ag.feeType === 'FIXED' ? `Fixed ₹${Number(ag.fixedFeeAmount).toLocaleString('en-IN')}` : `${ag.percentageRate}% of Annual CTC`} · {ag.replacementGuaranteeDays}d Guarantee
                        </p>
                      </div>
                      <Badge tone="emerald">{ag.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Hiring History &amp; Verified Placements</h2>
              {placements.length === 0 ? (
                <p className="mt-3 text-sm text-[#5D645F]">No placements recorded yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {placements.map((p) => (
                    <div key={p._id} className="rounded-xl border border-[#E5E1D8] p-4 flex flex-wrap justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#183B35]">{p.candidateName} — {p.jobTitle}</p>
                        <p className="text-[0.8rem] text-[#5D645F]">{p.placementCode} · Fee: ₹{Number(p.recruitmentFee || 0).toLocaleString('en-IN')}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge tone={p.placementStatus === 'VERIFIED_PLACED' ? 'emerald' : 'gold'}>{(p.placementStatus || '').replace(/_/g, ' ')}</Badge>
                        <Badge tone={p.paymentStatus === 'PAID' ? 'emerald' : 'ivory'}>{p.paymentStatus}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'payments' && <PortalPaymentsPanel />}
      </div>

      <Modal open={jobModal} onClose={() => setJobModal(false)} title="Submit Recruitment Mandate">
        <form onSubmit={handleCreateJob} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="ej-title" label="Job Title" required value={jobForm.title} onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))} />
            <InputField id="ej-dept" label="Department" value={jobForm.department} onChange={(e) => setJobForm((p) => ({ ...p, department: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InputField id="ej-loc" label="Location" required value={jobForm.location} onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))} />
            <SelectField id="ej-mode" label="Work Mode" options={['On-site', 'Hybrid', 'Remote']} value={jobForm.mode} onChange={(e) => setJobForm((p) => ({ ...p, mode: e.target.value }))} />
            <SelectField id="ej-type" label="Employment Type" options={['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']} value={jobForm.employmentType} onChange={(e) => setJobForm((p) => ({ ...p, employmentType: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InputField id="ej-exp" label="Experience" placeholder="2-4 yrs" value={jobForm.experienceRequired} onChange={(e) => setJobForm((p) => ({ ...p, experienceRequired: e.target.value }))} />
            <InputField id="ej-sal" label="Salary Range" placeholder="₹8 - 12 LPA" value={jobForm.salaryRange} onChange={(e) => setJobForm((p) => ({ ...p, salaryRange: e.target.value }))} />
            <InputField id="ej-vac" label="Vacancies" type="number" min="1" value={jobForm.vacancies} onChange={(e) => setJobForm((p) => ({ ...p, vacancies: e.target.value }))} />
          </div>
          <InputField id="ej-qual" label="Qualification" value={jobForm.qualification} onChange={(e) => setJobForm((p) => ({ ...p, qualification: e.target.value }))} />
          <InputField id="ej-sk" label="Skills (comma separated)" value={jobForm.skillsText} onChange={(e) => setJobForm((p) => ({ ...p, skillsText: e.target.value }))} />
          <TextareaField id="ej-desc" label="Job Description" required rows={3} value={jobForm.description} onChange={(e) => setJobForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setJobModal(false)}>Cancel</Button>
            <Button type="submit">Submit Mandate</Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}
export default EmployerPortalPage;
