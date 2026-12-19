import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Search, Inbox, CheckCircle2, Loader2 } from 'lucide-react';
import { PLACEMENT_PROCESS } from '../data/siteData';
import { lookupApplicationStatus, submitApplication } from '../services/enquiryService';
import { getPublicJobs } from '../services/portalService';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { InputField, SelectField, TextareaField } from '../components/ui/FormFields';
import { Modal } from '../components/ui/Modal';
import { Reveal, StaggerGroup, StaggerItem } from '../components/ui/MotionPrimitives';

export function PlacementPage() {
  const [filterType, setFilterType] = useState('All');
  const [liveJobs, setLiveJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [trackRef, setTrackRef] = useState('');

  useEffect(() => {
    let active = true;
    getPublicJobs()
      .then((jobs) => {
        if (active && Array.isArray(jobs)) setLiveJobs(jobs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleJobs = liveJobs.filter((j) => {
    if (filterType === 'Full-Time Roles') return j.type === 'FULL_TIME';
    if (filterType === 'Internships') return j.type === 'INTERNSHIP';
    return j.type !== 'CAREER';
  });
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackResult, setTrackResult] = useState(null);

  const [applyOpen, setApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    qualification: '',
    opportunityType: 'Placement Drive',
    message: '',
  });
  const [applyError, setApplyError] = useState('');
  const [applySubmitting, setApplySubmitting] = useState(false);
  const [applyDone, setApplyDone] = useState(null);

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!trackRef.trim()) {
      setTrackResult({
        found: false,
        isError: true,
        message: 'Please enter your MMCG application reference ID to check status.',
      });
      document.getElementById('track-ref-input')?.focus();
      return;
    }
    setTrackLoading(true);
    try {
      const result = await lookupApplicationStatus(trackRef);
      setTrackResult(result);
    } finally {
      setTrackLoading(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyForm.fullName.trim() || !applyForm.email.trim() || !applyForm.mobile.trim()) {
      setApplyError('Please complete your name, email address, and mobile number.');
      return;
    }
    setApplyError('');
    setApplySubmitting(true);
    try {
      const res = await submitApplication(applyForm.opportunityType, {
        ...applyForm,
        ...(selectedJob ? { jobId: selectedJob._id } : {}),
      });
      setApplyDone(res);
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplySubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <Badge tone="emerald">Placement &amp; Internships</Badge>
              <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
                Structured Placement Drives &amp; Internship Opportunities.
              </h1>
              <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
                Our placement desk coordinates campus hiring mandates, internship pipelines, and
                interview logistics—keeping candidates and HR teams informed at every stage.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="lg" onClick={() => { setApplyDone(null); setApplyOpen(true); }}>
                Register Candidate Profile
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Process */}
      <section className="border-b border-[#E8EDF2] bg-white py-20">
        <Container>
          <Reveal>
            <SectionHeader
              eyebrow="Placement Process"
              title="Four Disciplined Steps from Mandate to Onboarding"
            />
          </Reveal>
          <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLACEMENT_PROCESS.map((item) => (
              <StaggerItem key={item.step}>
                <div className="h-full rounded-[14px] border border-[#E8EDF2] bg-[#F7FAFC]/55 p-6">
                  <span className="tabular-nums text-[0.75rem] font-bold text-[#19A987]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2.5 text-[1.05rem] font-semibold text-[#123B45]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[0.87rem] leading-relaxed text-[#718096]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* Honest Live Opportunities Board */}
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/60 py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[1.45rem] font-semibold text-[#123B45]">
                Active Job &amp; Internship Mandates
              </h2>
              <p className="mt-1 text-[0.88rem] text-[#718096]">
                Verified opportunities published directly by our Placement Manager appear here.
              </p>
            </div>
            <div className="flex gap-2" role="group" aria-label="Filter opportunities">
              {['All', 'Full-Time Roles', 'Internships'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterType(tab)}
                  className={`min-h-[40px] rounded-full border px-4 py-1.5 text-[0.83rem] font-medium transition-colors ${
                    filterType === tab
                      ? 'border-[#123B45] bg-[#123B45] text-white'
                      : 'border-[#E8EDF2] bg-white text-[#718096] hover:text-[#123B45]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {visibleJobs.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleJobs.map((job) => (
                <article
                  key={job._id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#E8EDF2] bg-white p-6 shadow-[0_1px_2px_rgba(18,59,69,0.03)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={job.type === 'INTERNSHIP' ? 'blue' : 'pink'}>
                        {job.type === 'INTERNSHIP' ? 'Internship' : 'Full-Time'}
                      </Badge>
                      <span className="text-[0.78rem] text-[#718096]">{job.location || job.mode}</span>
                    </div>
                    <h3 className="mt-3 text-[1.2rem] font-semibold text-[#123B45]">{job.title}</h3>
                    <p className="text-[0.86rem] font-medium text-[#0F766E]">{job.companyName}</p>
                    <p className="mt-2 text-[0.88rem] leading-relaxed text-[#718096]">{job.description}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
                    <span className="text-[0.8rem] font-medium text-[#718096]">{job.stipendOrCtc || job.mode}</span>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedJob(job);
                        setApplyForm((p) => ({
                          ...p,
                          opportunityType: job.type === 'INTERNSHIP' ? 'Internship Opportunity' : 'Placement Drive',
                        }));
                        setApplyDone(null);
                        setApplyOpen(true);
                      }}
                    >
                      Apply Now
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-[16px] border border-dashed border-[#cbd5e1] bg-white p-10 text-center sm:p-14">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E8EDF2] bg-[#F7FAFC] text-[#718096]">
                <Inbox className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[1.15rem] font-semibold text-[#123B45]">
                No public {filterType === 'All' ? 'mandates' : filterType.toLowerCase()} currently posted
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-relaxed text-[#718096]">
                We never display expired or placeholder job ads. Register your candidate profile or
                submit a placement enquiry to be notified when verified roles open.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button variant="primary" onClick={() => { setSelectedJob(null); setApplyDone(null); setApplyOpen(true); }}>
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Register for Upcoming Drives
                </Button>
                <Button as={Link} to="/enquire/corporate" variant="secondary">
                  Post a Hiring Mandate
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Application Status Tracking */}
      <section className="py-20">
        <Container>
          <div className="mx-auto max-w-2xl rounded-[18px] border border-[#E8EDF2] bg-white p-7 shadow-[0_1px_2px_rgba(18,59,69,0.03)] sm:p-9">
            <Badge tone="blue">Application Tracking</Badge>
            <h2 className="mt-3 text-[1.45rem] font-semibold text-[#123B45]">
              Track Your Application or Drive Status
            </h2>
            <p className="mt-2 text-[0.9rem] text-[#718096]">
              Enter your MMCG reference ID (for example, <code className="rounded bg-[#F7FAFC] px-1.5 py-0.5 text-[0.82rem] text-[#123B45]">MMCG-APP-20261219-XXXX</code>).
            </p>

            <form role="search" onSubmit={handleTrackSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="track-ref-input" className="visually-hidden">
                Application Reference ID
              </label>
              <input
                id="track-ref-input"
                type="text"
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="Enter reference ID (MMCG-APP-...)"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="min-h-[48px] flex-1 rounded-[10px] border border-[#cbd5e1] bg-white px-4 text-[#293638] placeholder:text-[#94a3b8] focus:border-[#123B45] focus:outline-none focus:ring-2 focus:ring-[#123B45]/12"
              />
              <Button type="submit" variant="primary" size="lg" disabled={trackLoading}>
                {trackLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Search className="h-4 w-4" aria-hidden="true" />
                )}
                Check Status
              </Button>
            </form>

            {trackResult && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-5 rounded-xl border p-4 text-[0.88rem] ${
                  trackResult.isError
                    ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
                    : 'border-[#d6e6ff] bg-[#EAF3FF]/60 text-[#123B45]'
                }`}
              >
                {trackResult.found
                  ? `Status: ${trackResult.data?.status || 'Received'}`
                  : trackResult.message}
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Register Candidate Modal */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={applyDone ? 'Profile Registered' : 'Register Candidate Profile'}
        subtitle={
          applyDone
            ? 'Save your reference ID to track future updates.'
            : 'Share your background so our Placement Manager can match you to relevant mandates.'
        }
      >
        {applyDone ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F7F2] text-[#19A987]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm text-[#718096]">Application Reference ID</p>
            <p className="tabular-nums mt-1 text-lg font-bold text-[#123B45]">
              {applyDone.referenceId}
            </p>
            {applyDone.isPreviewMode && (
              <p className="mt-3 rounded-lg border border-[#d6e6ff] bg-[#EAF3FF] px-3.5 py-2.5 text-[0.8rem] text-[#123B45]">
                Demo preview confirmation generated. Your reference ID is ready for testing.
              </p>
            )}
            <div className="mt-6">
              <Button variant="primary" onClick={() => setApplyOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApplySubmit} className="space-y-4" noValidate>
            {applyError && (
              <div role="alert" className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
                {applyError}
              </div>
            )}
            <InputField
              id="app-name"
              label="Full Name"
              required
              autoComplete="name"
              value={applyForm.fullName}
              onChange={(e) => setApplyForm((p) => ({ ...p, fullName: e.target.value }))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="app-email"
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={applyForm.email}
                onChange={(e) => setApplyForm((p) => ({ ...p, email: e.target.value }))}
              />
              <InputField
                id="app-mobile"
                label="Mobile Number"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                value={applyForm.mobile}
                onChange={(e) => setApplyForm((p) => ({ ...p, mobile: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="app-qual"
                label="Qualification / Branch"
                placeholder="e.g., B.E. Computer Science"
                value={applyForm.qualification}
                onChange={(e) => setApplyForm((p) => ({ ...p, qualification: e.target.value }))}
              />
              <SelectField
                id="app-type"
                label="Preferred Opportunity"
                options={['Placement Drive', 'Internship Opportunity', 'Both Placement & Internship']}
                value={applyForm.opportunityType}
                onChange={(e) => setApplyForm((p) => ({ ...p, opportunityType: e.target.value }))}
              />
            </div>
            <TextareaField
              id="app-message"
              label="Key Skills / Preferred Roles"
              rows={3}
              value={applyForm.message}
              onChange={(e) => setApplyForm((p) => ({ ...p, message: e.target.value }))}
            />
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setApplyOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={applySubmitting}>
                {applySubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {applySubmitting ? 'Submitting...' : 'Submit Profile'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
