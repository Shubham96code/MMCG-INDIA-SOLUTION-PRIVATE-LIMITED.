import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Briefcase,
  FileText,
  Calendar,
  Bell,
  Upload,
  CheckCircle2,
  Plus,
  Trash2,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getCandidateOverview,
  getPublicJobs,
  getCandidateApplications,
  applyToJob,
  getCandidateInterviews,
  getCandidatePlacements,
  getCandidateNotifications,
  markAllCandidateNotificationsRead,
  updatePortalProfile,
  uploadCandidateResume,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { InputField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Resume', icon: UserCheck },
  { id: 'jobs', label: 'Find Jobs (Free)', icon: Briefcase },
  { id: 'applications', label: 'My Applications', icon: FileText },
  { id: 'interviews', label: 'Interviews', icon: Calendar },
  { id: 'selections', label: 'Selection & Alerts', icon: Bell },
];

export function CandidatePortalPage() {
  const { user, refreshUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState({ stats: {}, recentApplications: [], placements: [] });
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    fullName: '',
    phone: '',
    location: '',
    headline: '',
    totalExperience: '',
    currentCtc: '',
    expectedCtc: '',
    noticePeriod: '',
    qualification: '',
    skillsText: '',
    resumeUrl: '',
    institution: '',
    degree: '',
    branch: '',
    graduationYear: '',
    cgpaOrPercentage: '',
  });
  const [workExperience, setWorkExperience] = useState([]);
  const [newExp, setNewExp] = useState({ company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: '' });
  const [uploadingResume, setUploadingResume] = useState(false);

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  };

  const loadAll = async () => {
    try {
      const [ov, j, a, i, p, n] = await Promise.all([
        getCandidateOverview(),
        getPublicJobs(),
        getCandidateApplications(),
        getCandidateInterviews(),
        getCandidatePlacements(),
        getCandidateNotifications(),
      ]);
      setOverview(ov || { stats: {}, recentApplications: [], placements: [] });
      setJobs(j || []);
      setApplications(a || []);
      setInterviews(i || []);
      setPlacements(p || []);
      setNotifications(n || []);
    } catch {
      setError('Unable to load candidate workspace data.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!user) return;
    setProfile({
      fullName: user.fullName || '',
      phone: user.phone || '',
      location: user.location || '',
      headline: user.headline || '',
      totalExperience: user.totalExperience || '',
      currentCtc: user.currentCtc || '',
      expectedCtc: user.expectedCtc || '',
      noticePeriod: user.noticePeriod || '',
      qualification: user.qualification || '',
      skillsText: (user.skills || []).join(', '),
      resumeUrl: user.resumeUrl || '',
      institution: user.academicInfo?.institution || '',
      degree: user.academicInfo?.degree || '',
      branch: user.academicInfo?.branch || '',
      graduationYear: user.academicInfo?.graduationYear || '',
      cgpaOrPercentage: user.academicInfo?.cgpaOrPercentage || '',
    });
    setWorkExperience(Array.isArray(user.workExperience) ? user.workExperience : []);
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updatePortalProfile({
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
        location: profile.location.trim(),
        headline: profile.headline.trim(),
        totalExperience: profile.totalExperience.trim(),
        currentCtc: profile.currentCtc.trim(),
        expectedCtc: profile.expectedCtc.trim(),
        noticePeriod: profile.noticePeriod.trim(),
        qualification: profile.qualification.trim(),
        resumeUrl: profile.resumeUrl.trim(),
        skills: profile.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        academicInfo: {
          institution: profile.institution.trim(),
          degree: profile.degree.trim(),
          branch: profile.branch.trim(),
          graduationYear: profile.graduationYear.trim(),
          cgpaOrPercentage: profile.cgpaOrPercentage.trim(),
        },
        workExperience,
      });
      await refreshUser();
      await loadAll();
      notify('Candidate profile saved.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save profile.');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type)) {
      setError('Please upload a PDF, DOC, or DOCX resume file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Resume file must be 2 MB or smaller.');
      return;
    }
    setUploadingResume(true);
    setError('');
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await uploadCandidateResume({ fileName: file.name, mimeType: file.type, data: base64 });
      await refreshUser();
      await loadAll();
      notify(`Resume "${file.name}" uploaded securely.`);
    } catch (err) {
      setError(err?.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleAddExperience = () => {
    if (!newExp.company.trim() || !newExp.role.trim()) {
      setError('Company and role are required to add work experience.');
      return;
    }
    setWorkExperience((prev) => [...prev, { ...newExp }]);
    setNewExp({ company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: '' });
  };

  const handleApplyFree = async (job) => {
    setError('');
    try {
      await applyToJob({ jobId: job._id });
      notify(`Free application submitted for "${job.title}".`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to apply right now.');
    }
  };

  const handleReadAll = async () => {
    await markAllCandidateNotificationsRead();
    await loadAll();
    notify('All notifications marked read.');
  };

  const stats = overview.stats || {};
  const appliedJobIds = new Set(applications.map((a) => a.job?._id || a.jobId || a.job));

  return (
    <PortalLayout
      title="Candidate Portal"
      subtitle="100% Free — Apply to published jobs, upload your resume, and track interviews."
      tabs={TABS}
      activeTab={tab}
      onTabChange={setTab}
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-[0.83rem] font-semibold text-[#183B35]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Candidates never pay on MMCG. Registration, resume upload, and job applications are always 100% free.</span>
        </div>

        {toast && (
          <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-white px-4 py-3 text-sm font-semibold text-[#183B35]">
            <CheckCircle2 className="h-4 w-4 text-[#19A987]" />
            {toast}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">
            {error}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[
                { label: 'Profile Complete', value: `${stats.profileCompletion || 0}%` },
                { label: 'Applications', value: stats.applicationsCount || 0 },
                { label: 'Shortlisted+', value: stats.shortlistedCount || 0 },
                { label: 'Upcoming Interviews', value: stats.interviewsCount || 0 },
                { label: 'Verified Placements', value: stats.placementsCount || 0 },
              ].map((k) => (
                <div key={k.label} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                  <p className="text-[0.75rem] font-medium text-[#5D645F]">{k.label}</p>
                  <p className="mt-2 font-display text-[1.6rem] font-bold tabular-nums text-[#183B35]">{k.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[1.08rem] font-semibold text-[#183B35]">Recent Applications</h2>
                <Button variant="secondary" size="sm" onClick={() => setTab('jobs')}>Browse Open Jobs</Button>
              </div>
              {applications.length === 0 ? (
                <p className="mt-4 text-sm text-[#5D645F]">You have not applied to any positions yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-[#EFECE4]">
                  {applications.slice(0, 5).map((a) => (
                    <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <p className="font-semibold text-[#183B35]">{a.job?.title || a.roleInterest}</p>
                        <p className="text-[0.78rem] text-[#5D645F]">{a.job?.companyName} · {a.referenceId}</p>
                      </div>
                      <Badge tone={a.status === 'PLACED' || a.status === 'SELECTED' ? 'emerald' : a.status === 'REJECTED' ? 'pink' : 'gold'}>
                        {(a.status || '').replace(/_/g, ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Resume Upload (PDF, DOC, DOCX · max 2 MB)</h2>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#183B35] bg-[#183B35] px-4 py-2.5 text-[0.84rem] font-semibold text-white hover:bg-[#122e29]">
                  <Upload className="h-4 w-4" />
                  {uploadingResume ? 'Uploading...' : 'Upload Resume File'}
                  <input type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={handleResumeUpload} />
                </label>
                {user?.resumeFile?.fileName ? (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-[#C6E2DA] bg-[#E6F4F0] px-3 py-1.5 text-[0.82rem] font-semibold text-[#183B35]">
                    <CheckCircle2 className="h-4 w-4" />
                    {user.resumeFile.fileName}
                  </span>
                ) : (
                  <span className="text-[0.82rem] text-[#5D645F]">No resume file uploaded yet.</span>
                )}
              </div>
              <div className="mt-4 max-w-md">
                <InputField id="cand-res-url" label="Or External Resume Link (Optional)" type="url" value={profile.resumeUrl} onChange={(e) => setProfile((p) => ({ ...p, resumeUrl: e.target.value }))} />
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 space-y-4">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Personal &amp; Career Details</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <InputField id="cp-name" label="Full Name" required value={profile.fullName} onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))} />
                <InputField id="cp-phone" label="Phone" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
                <InputField id="cp-loc" label="Current Location" value={profile.location} onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))} />
                <InputField id="cp-head" label="Headline / Target Role" value={profile.headline} onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))} />
                <InputField id="cp-exp" label="Total Experience" value={profile.totalExperience} onChange={(e) => setProfile((p) => ({ ...p, totalExperience: e.target.value }))} />
                <InputField id="cp-notice" label="Notice Period" value={profile.noticePeriod} onChange={(e) => setProfile((p) => ({ ...p, noticePeriod: e.target.value }))} />
                <InputField id="cp-cctc" label="Current CTC" value={profile.currentCtc} onChange={(e) => setProfile((p) => ({ ...p, currentCtc: e.target.value }))} />
                <InputField id="cp-ectc" label="Expected CTC" value={profile.expectedCtc} onChange={(e) => setProfile((p) => ({ ...p, expectedCtc: e.target.value }))} />
                <InputField id="cp-skills" label="Skills (comma separated)" value={profile.skillsText} onChange={(e) => setProfile((p) => ({ ...p, skillsText: e.target.value }))} />
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 space-y-4">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Academic Details</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <InputField id="ac-inst" label="College / University" value={profile.institution} onChange={(e) => setProfile((p) => ({ ...p, institution: e.target.value }))} />
                <InputField id="ac-deg" label="Degree" value={profile.degree} onChange={(e) => setProfile((p) => ({ ...p, degree: e.target.value }))} />
                <InputField id="ac-br" label="Branch / Specialization" value={profile.branch} onChange={(e) => setProfile((p) => ({ ...p, branch: e.target.value }))} />
                <InputField id="ac-yr" label="Graduation Year" value={profile.graduationYear} onChange={(e) => setProfile((p) => ({ ...p, graduationYear: e.target.value }))} />
                <InputField id="ac-cgpa" label="CGPA / Percentage" value={profile.cgpaOrPercentage} onChange={(e) => setProfile((p) => ({ ...p, cgpaOrPercentage: e.target.value }))} />
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 space-y-4">
              <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Work Experience</h2>
              {workExperience.map((exp, idx) => (
                <div key={exp._id || idx} className="flex items-start justify-between gap-3 rounded-xl bg-[#F7F5EF] p-4">
                  <div>
                    <p className="font-semibold text-[#183B35]">{exp.role} — {exp.company}</p>
                    <p className="text-[0.78rem] text-[#5D645F]">{exp.startDate} – {exp.current ? 'Present' : exp.endDate}{exp.location ? ` · ${exp.location}` : ''}</p>
                    {exp.description && <p className="mt-1 text-[0.83rem] text-[#252925]">{exp.description}</p>}
                  </div>
                  <button type="button" onClick={() => setWorkExperience((p) => p.filter((_, i) => i !== idx))} className="rounded-lg p-1.5 text-[#5D645F] hover:text-[#b91c1c]" aria-label="Remove experience">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-1 gap-3 border-t border-[#EFECE4] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                <InputField id="we-comp" label="Company" value={newExp.company} onChange={(e) => setNewExp((p) => ({ ...p, company: e.target.value }))} />
                <InputField id="we-role" label="Role" value={newExp.role} onChange={(e) => setNewExp((p) => ({ ...p, role: e.target.value }))} />
                <InputField id="we-loc" label="Location" value={newExp.location} onChange={(e) => setNewExp((p) => ({ ...p, location: e.target.value }))} />
                <InputField id="we-st" label="Start Date" placeholder="2023-06" value={newExp.startDate} onChange={(e) => setNewExp((p) => ({ ...p, startDate: e.target.value }))} />
                <InputField id="we-en" label="End Date" placeholder="2025-01" disabled={newExp.current} value={newExp.endDate} onChange={(e) => setNewExp((p) => ({ ...p, endDate: e.target.value }))} />
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm text-[#183B35]">
                    <input type="checkbox" checked={newExp.current} onChange={(e) => setNewExp((p) => ({ ...p, current: e.target.checked }))} />
                    Currently working here
                  </label>
                </div>
              </div>
              <TextareaField id="we-desc" label="Responsibilities" rows={2} value={newExp.description} onChange={(e) => setNewExp((p) => ({ ...p, description: e.target.value }))} />
              <div className="flex flex-wrap justify-between gap-3">
                <Button type="button" variant="secondary" size="sm" onClick={handleAddExperience}>
                  <Plus className="h-4 w-4" />
                  Add Experience Entry
                </Button>
                <Button type="submit">Save Complete Profile</Button>
              </div>
            </div>
          </form>
        )}

        {tab === 'jobs' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {jobs.map((job) => {
              const already = appliedJobIds.has(job._id);
              return (
                <div key={job._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#183B35]">{job.title}</h3>
                      <p className="text-[0.84rem] text-[#5D645F]">{job.companyName} · {job.location} ({job.mode})</p>
                    </div>
                    <Badge tone="emerald">{(job.employmentType || job.type || 'FULL_TIME').replace(/_/g, ' ')}</Badge>
                  </div>
                  <p className="mt-2.5 text-[0.84rem] text-[#5D645F] line-clamp-2">{job.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-[0.76rem] text-[#183B35]">
                    {job.salaryRange && <span className="font-semibold">{job.salaryRange}</span>}
                    {job.experienceRequired && <span>· {job.experienceRequired}</span>}
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#EFECE4] flex justify-end">
                    <Button size="sm" variant={already ? 'secondary' : 'primary'} disabled={already} onClick={() => handleApplyFree(job)}>
                      {already ? 'Applied' : 'Apply Free'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'applications' && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">
                No job applications yet. Visit Find Jobs (Free) to apply.
              </div>
            ) : (
              applications.map((a) => (
                <div key={a._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#183B35]">{a.job?.title || a.roleInterest}</h3>
                      <p className="text-[0.82rem] text-[#5D645F]">{a.job?.companyName} · Ref: <span className="font-mono">{a.referenceId}</span></p>
                    </div>
                    <Badge tone={a.status === 'PLACED' || a.status === 'SELECTED' ? 'emerald' : a.status === 'REJECTED' ? 'pink' : 'gold'}>
                      {(a.status || '').replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  {a.statusHistory?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#EFECE4] pt-3">
                      {a.statusHistory.map((h, i) => (
                        <span key={i} className="rounded-md bg-[#F7F5EF] px-2.5 py-1 text-[0.72rem] text-[#5D645F]">
                          <strong className="text-[#183B35]">{(h.status || '').replace(/_/g, ' ')}</strong> · {new Date(h.changedAt).toLocaleDateString()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'interviews' && (
          <div className="space-y-3">
            {interviews.length === 0 ? (
              <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">
                No interviews scheduled yet. You will receive a notification as soon as an employer or founder schedules a round.
              </div>
            ) : (
              interviews.map((r) => (
                <div key={r._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#183B35]">{r.roundName} — {r.jobTitle}</h3>
                      <p className="text-[0.82rem] text-[#5D645F]">{r.companyName} · {r.mode} · {new Date(r.scheduledAt).toLocaleString()}</p>
                      {r.locationOrLink && <p className="mt-1 text-[0.82rem] text-[#183B35]">Link / Venue: {r.locationOrLink}</p>}
                      {r.feedback && <p className="mt-1 text-[0.8rem] text-[#5D645F]">Feedback: {r.feedback}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Badge tone="ivory">{r.status}</Badge>
                      <Badge tone={r.result === 'PASSED' ? 'emerald' : r.result === 'FAILED' ? 'pink' : 'gold'}>{r.result}</Badge>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'selections' && (
          <div className="space-y-6">
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#C6A96B]" />
                <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Selection &amp; Placement Status</h2>
              </div>
              {placements.length === 0 ? (
                <p className="mt-3 text-sm text-[#5D645F]">No selections or verified placements recorded yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {placements.map((p) => (
                    <div key={p.placementCode} className="rounded-xl bg-[#F7F5EF] p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#183B35]">{p.jobTitle} — {p.companyName}</p>
                        <p className="text-[0.8rem] text-[#5D645F]">
                          {p.placementCode}{p.joiningDate ? ` · Joining: ${new Date(p.joiningDate).toLocaleDateString()}` : ''}
                        </p>
                      </div>
                      <Badge tone={p.placementStatus === 'VERIFIED_PLACED' ? 'emerald' : 'gold'}>
                        {(p.placementStatus || '').replace(/_/g, ' ')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[1.1rem] font-semibold text-[#183B35]">Notifications</h2>
                {notifications.some((n) => !n.read) && (
                  <Button variant="secondary" size="sm" onClick={handleReadAll}>Mark All Read</Button>
                )}
              </div>
              <div className="mt-4 space-y-2.5">
                {notifications.length === 0 ? (
                  <p className="text-sm text-[#5D645F]">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n._id} className={`rounded-xl border p-3.5 text-[0.85rem] ${n.read ? 'border-[#E5E1D8] bg-white' : 'border-[#C6A96B] bg-[#F7F5EF]'}`}>
                      <p className="font-semibold text-[#183B35]">{n.title}</p>
                      <p className="mt-0.5 text-[#5D645F]">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
export default CandidatePortalPage;
