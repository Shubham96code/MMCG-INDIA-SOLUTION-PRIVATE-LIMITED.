import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { getPublicJobs } from '../services/portalService';
import { submitApplication, lookupApplicationStatus } from '../services/enquiryService';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../components/ui/FormFields';

export function FindJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');
  const [appForm, setAppForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    qualification: '',
    experience: '',
    skills: '',
    resumeUrl: '',
    message: '',
  });

  // Tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublicJobs()
      .then((list) => {
        if (active) setJobs(list || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (modeFilter !== 'ALL' && j.mode !== modeFilter) return false;
      const empType = j.employmentType || j.type || 'FULL_TIME';
      if (typeFilter !== 'ALL' && empType !== typeFilter) return false;
      if (q) {
        const hay = `${j.title} ${j.companyName} ${j.department} ${j.location} ${(j.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, search, modeFilter, typeFilter]);

  const openApplyModal = (job) => {
    setSelectedJob(job);
    setApplyError('');
    setApplySuccess('');
    setApplyOpen(true);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplying(true);
    try {
      const res = await submitApplication('PLACEMENT', {
        jobId: selectedJob?._id,
        fullName: appForm.fullName.trim(),
        email: appForm.email.trim(),
        mobile: appForm.mobile.trim(),
        qualification: appForm.qualification.trim(),
        experience: appForm.experience.trim(),
        roleInterest: selectedJob?.title || '',
        skills: appForm.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        resumeUrl: appForm.resumeUrl.trim(),
        message: appForm.message.trim(),
      });
      setApplySuccess(res.referenceId);
      setAppForm({
        fullName: '',
        email: '',
        mobile: '',
        qualification: '',
        experience: '',
        skills: '',
        resumeUrl: '',
        message: '',
      });
    } catch (err) {
      setApplyError(err?.message || 'Unable to submit application.');
    } finally {
      setApplying(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackRef.trim()) return;
    setTrackLoading(true);
    setTrackError('');
    setTrackResult(null);
    try {
      const res = await lookupApplicationStatus(trackRef);
      if (res.found) setTrackResult(res.data);
      else setTrackError(res.message || 'Application not found.');
    } catch {
      setTrackError('Unable to check status right now.');
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5E1D8] bg-[#F7F5EF]/60 py-14 lg:py-18">
        <Container>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <Badge tone="gold">Open Job Mandates</Badge>
              <h1 className="text-page-title mt-4 font-bold text-[#183B35]">
                Find Jobs With Verified Employers
              </h1>
              <p className="mt-3 max-w-[60ch] text-[0.98rem] text-[#5D645F]">
                Browse active full-time, contract, part-time, and internship mandates published
                directly by MMCG&apos;s recruitment team.
              </p>
            </div>
            <div className="inline-flex items-center gap-2.5 self-start rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-[0.84rem] font-semibold text-[#183B35] lg:self-auto">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>100% Free to Register &amp; Apply — Candidates Never Pay</span>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid grid-cols-1 gap-3 rounded-[16px] border border-[#E5E1D8] bg-white p-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D645F]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search role, company, skill, department, or city..."
                aria-label="Search published jobs"
                className="h-11 w-full rounded-[10px] border border-[#E5E1D8] bg-[#F7F5EF]/60 pl-10 pr-3 text-[0.9rem] text-[#252925] placeholder:text-[#7c827d] focus:border-[#183B35] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="lg:col-span-3">
              <SelectField
                id="job-mode-filter"
                aria-label="Filter by work mode"
                options={[
                  { value: 'ALL', label: 'All Work Modes' },
                  { value: 'On-site', label: 'On-site' },
                  { value: 'Hybrid', label: 'Hybrid' },
                  { value: 'Remote', label: 'Remote' },
                ]}
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
              />
            </div>
            <div className="lg:col-span-3">
              <SelectField
                id="job-type-filter"
                aria-label="Filter by employment type"
                options={[
                  { value: 'ALL', label: 'All Employment Types' },
                  { value: 'FULL_TIME', label: 'Full-Time' },
                  { value: 'PART_TIME', label: 'Part-Time' },
                  { value: 'CONTRACT', label: 'Contract' },
                  { value: 'INTERNSHIP', label: 'Internship' },
                ]}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-14 lg:py-16">
        <Container>
          {loading ? (
            <div className="py-16 text-center text-[#5D645F]">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#183B35]" />
              <p className="mt-2 text-sm">Loading published openings...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-[18px] border border-[#E5E1D8] bg-[#F7F5EF]/50 p-12 text-center">
              <Briefcase className="mx-auto h-8 w-8 text-[#C6A96B]" />
              <h2 className="mt-3 text-[1.15rem] font-semibold text-[#183B35]">
                No matching published jobs found
              </h2>
              <p className="mt-1.5 text-[0.88rem] text-[#5D645F]">
                Try clearing your filters or create a free Candidate Portal profile so our founders can reach out.
              </p>
              <Button as={Link} to="/portal/register?role=CANDIDATE" variant="primary" size="sm" className="mt-5">
                Register Free as Candidate
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredJobs.map((job) => (
                <article
                  key={job._id}
                  className="flex flex-col rounded-[18px] border border-[#E5E1D8] bg-white p-6 transition-all hover:border-[#C6A96B] hover:shadow-[0_12px_30px_rgba(24,59,53,0.06)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-[1.16rem] font-semibold text-[#183B35]">{job.title}</h2>
                      <p className="mt-0.5 text-[0.88rem] font-medium text-[#5D645F]">
                        {job.companyName}
                        {job.department ? ` · ${job.department}` : ''}
                      </p>
                    </div>
                    <Badge tone="emerald">
                      {(job.employmentType || job.type || 'FULL_TIME').replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem] text-[#5D645F]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#C6A96B]" />
                      {job.location || 'India'} ({job.mode || 'On-site'})
                    </span>
                    {job.experienceRequired && <span>Exp: {job.experienceRequired}</span>}
                    {job.vacancies && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#C6A96B]" />
                        {job.vacancies} {job.vacancies === 1 ? 'vacancy' : 'vacancies'}
                      </span>
                    )}
                    {job.salaryRange && (
                      <span className="font-semibold text-[#183B35]">{job.salaryRange}</span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-3 text-[0.88rem] leading-relaxed text-[#5D645F]">
                    {job.description}
                  </p>

                  {job.skills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 6).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#E5E1D8] bg-[#F7F5EF] px-2.5 py-0.5 text-[0.72rem] font-medium text-[#252925]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] pt-4">
                    <span className="inline-flex items-center gap-1 text-[0.75rem] text-[#5D645F]">
                      <Calendar className="h-3.5 w-3.5" />
                      {job.applicationDeadline
                        ? `Apply by ${new Date(job.applicationDeadline).toLocaleDateString()}`
                        : 'Open until filled'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedJob(job)}>
                        Full Details
                      </Button>
                      <Button variant="primary" size="sm" onClick={() => openApplyModal(job)}>
                        Apply Free
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Application Status Tracker */}
      <section id="track" className="border-t border-[#E5E1D8] bg-[#F7F5EF]/60 py-14 lg:py-16">
        <Container className="max-w-3xl">
          <SectionHeader
            eyebrow="Application Tracker"
            title="Track Your Job Application"
            description="Enter your MMCG application reference ID (for example, MMCG-APP-...) to check your current stage."
          />
          <form onSubmit={handleTrack} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={trackRef}
              onChange={(e) => setTrackRef(e.target.value)}
              placeholder="MMCG-APP-YYYYMMDD-XXXX"
              aria-label="Application reference ID"
              className="h-12 flex-1 rounded-[12px] border border-[#E5E1D8] bg-white px-4 text-[0.92rem] text-[#252925] focus:border-[#183B35] focus:outline-none"
            />
            <Button type="submit" disabled={trackLoading} className="h-12 px-6">
              {trackLoading ? 'Checking...' : 'Track Status'}
            </Button>
          </form>
          {trackError && (
            <p className="mt-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">
              {trackError}
            </p>
          )}
          {trackResult && (
            <div className="mt-5 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-[#7C6330]">
                    {trackResult.referenceId}
                  </p>
                  <h3 className="mt-1 text-[1.08rem] font-semibold text-[#183B35]">
                    {trackResult.jobTitle || 'Role Application'}
                    {trackResult.companyName ? ` — ${trackResult.companyName}` : ''}
                  </h3>
                </div>
                <Badge tone="emerald">{(trackResult.status || '').replace(/_/g, ' ')}</Badge>
              </div>
              {trackResult.history?.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-[#EFECE4] pt-4">
                  {trackResult.history.map((h, i) => (
                    <li key={i} className="text-[0.83rem] text-[#5D645F]">
                      <span className="font-semibold text-[#183B35]">{(h.status || '').replace(/_/g, ' ')}</span>
                      {h.note ? ` — ${h.note}` : ''}
                      {h.changedAt ? ` (${new Date(h.changedAt).toLocaleDateString()})` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Full Job Details Modal */}
      <Modal
        open={Boolean(selectedJob) && !applyOpen}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.title || 'Job Details'}
      >
        {selectedJob && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="emerald">{(selectedJob.employmentType || selectedJob.type || 'FULL_TIME').replace(/_/g, ' ')}</Badge>
              <Badge tone="ivory">{selectedJob.mode}</Badge>
              {selectedJob.department && <Badge tone="gold">{selectedJob.department}</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F5EF] p-4 text-[0.84rem]">
              <div><p className="text-[#5D645F]">Company</p><p className="font-semibold text-[#183B35]">{selectedJob.companyName}</p></div>
              <div><p className="text-[#5D645F]">Location</p><p className="font-semibold text-[#183B35]">{selectedJob.location || '—'}</p></div>
              <div><p className="text-[#5D645F]">Experience</p><p className="font-semibold text-[#183B35]">{selectedJob.experienceRequired || '—'}</p></div>
              <div><p className="text-[#5D645F]">Salary Range</p><p className="font-semibold text-[#183B35]">{selectedJob.salaryRange || 'As per agreement'}</p></div>
              <div><p className="text-[#5D645F]">Qualification</p><p className="font-semibold text-[#183B35]">{selectedJob.qualification || selectedJob.eligibility || '—'}</p></div>
              <div><p className="text-[#5D645F]">Vacancies</p><p className="font-semibold text-[#183B35]">{selectedJob.vacancies || 1}</p></div>
            </div>
            <div>
              <h4 className="text-[0.84rem] font-semibold text-[#183B35]">Job Description</h4>
              <p className="mt-1 whitespace-pre-line text-[0.88rem] leading-relaxed text-[#5D645F]">
                {selectedJob.description}
              </p>
            </div>
            {selectedJob.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedJob.skills.map((s) => (
                  <span key={s} className="rounded-md border border-[#E5E1D8] bg-[#F7F5EF] px-2.5 py-0.5 text-xs font-medium text-[#183B35]">
                    {s}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <Button as={Link} to="/portal/register?role=CANDIDATE" variant="secondary" size="sm">
                Upload Resume in Portal
              </Button>
              <Button variant="primary" size="sm" onClick={() => setApplyOpen(true)}>
                Apply Free Now
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Free Application Modal */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply Free — ${selectedJob?.title || 'Open Role'}`}
      >
        {applySuccess ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#183B35]" />
            <h3 className="text-[1.15rem] font-semibold text-[#183B35]">Application Submitted</h3>
            <p className="text-[0.88rem] text-[#5D645F]">
              Keep your reference ID to track every interview and selection update:
            </p>
            <p className="mx-auto inline-block rounded-lg border border-[#E4D3AA] bg-[#F6F0E2] px-4 py-2 font-mono text-[0.95rem] font-bold text-[#183B35]">
              {applySuccess}
            </p>
            <div className="pt-2">
              <Button onClick={() => { setApplyOpen(false); setSelectedJob(null); }}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-3.5">
            <p className="rounded-lg border border-[#C6E2DA] bg-[#E6F4F0] px-3 py-2 text-[0.78rem] font-semibold text-[#183B35]">
              Free Application — For resume file upload (PDF/DOCX) and interview alerts, you can also sign in to the Candidate Portal.
            </p>
            {applyError && (
              <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">
                {applyError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InputField id="app-name" label="Full Name" required value={appForm.fullName} onChange={(e) => setAppForm((p) => ({ ...p, fullName: e.target.value }))} />
              <InputField id="app-email" label="Email" type="email" required value={appForm.email} onChange={(e) => setAppForm((p) => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InputField id="app-phone" label="Mobile Number" required value={appForm.mobile} onChange={(e) => setAppForm((p) => ({ ...p, mobile: e.target.value }))} />
              <InputField id="app-exp" label="Total Experience" placeholder="e.g., 2 years" value={appForm.experience} onChange={(e) => setAppForm((p) => ({ ...p, experience: e.target.value }))} />
            </div>
            <InputField id="app-qual" label="Highest Qualification" value={appForm.qualification} onChange={(e) => setAppForm((p) => ({ ...p, qualification: e.target.value }))} />
            <InputField id="app-skills" label="Key Skills (comma separated)" placeholder="React, SQL, Node.js" value={appForm.skills} onChange={(e) => setAppForm((p) => ({ ...p, skills: e.target.value }))} />
            <InputField id="app-resume" label="Resume Link (Optional)" type="url" placeholder="https://drive.google.com/..." value={appForm.resumeUrl} onChange={(e) => setAppForm((p) => ({ ...p, resumeUrl: e.target.value }))} />
            <TextareaField id="app-msg" label="Short Note (Optional)" rows={2} value={appForm.message} onChange={(e) => setAppForm((p) => ({ ...p, message: e.target.value }))} />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" type="button" onClick={() => setApplyOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={applying}>{applying ? 'Submitting...' : 'Submit Free Application'}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
export default FindJobsPage;
