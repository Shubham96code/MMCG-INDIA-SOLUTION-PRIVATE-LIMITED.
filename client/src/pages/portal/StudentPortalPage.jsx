import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  MessageSquare,
  User,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getStudentOverview,
  getStudentRegistrations,
  enrollCourse,
  getStudentApplications,
  applyToJob,
  getStudentEnquiries,
  createStudentEnquiry,
  getPublicCourses,
  getPublicJobs,
  updatePortalProfile,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'courses', label: 'Training Courses', icon: BookOpen },
  { key: 'jobs', label: 'Jobs & Internships', icon: Briefcase },
  { key: 'enquiries', label: 'My Enquiries', icon: MessageSquare },
  { key: 'profile', label: 'Profile', icon: User },
];

export function StudentPortalPage() {
  const { user, setUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {}, recentRegistrations: [], recentApplications: [] });
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const [enqForm, setEnqForm] = useState({
    interestedService: 'Student Training',
    interestedCourse: '',
    message: '',
  });
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    organizationName: user?.organizationName || '',
    qualification: user?.qualification || '',
    resumeUrl: user?.resumeUrl || '',
  });

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, cs, regs, js, apps, enqs] = await Promise.all([
        getStudentOverview(),
        getPublicCourses(),
        getStudentRegistrations(),
        getPublicJobs(),
        getStudentApplications(),
        getStudentEnquiries(),
      ]);
      setOverview(ov);
      setCourses(cs || []);
      setRegistrations(regs || []);
      setJobs(js || []);
      setApplications(apps || []);
      setEnquiries(enqs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleEnroll = async (courseId) => {
    setBusyId(courseId);
    setError('');
    try {
      await enrollCourse({ courseId });
      notify('Successfully registered for the training program.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to enroll in course.');
    } finally {
      setBusyId('');
    }
  };

  const handleApply = async (jobId) => {
    setBusyId(jobId);
    setError('');
    try {
      await applyToJob({ jobId });
      notify('Application submitted! Track its stage under Jobs & Internships.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to apply to this opportunity.');
    } finally {
      setBusyId('');
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await createStudentEnquiry({
        fullName: user.fullName,
        email: user.email,
        mobile: user.phone || '+910000000000',
        collegeName: user.organizationName || 'Student Applicant',
        qualification: user.qualification || 'Undergraduate',
        interestedService: enqForm.interestedService,
        interestedCourse: enqForm.interestedCourse || 'General Readiness',
        message: enqForm.message,
        privacyConsent: true,
      });
      setEnqForm({ interestedService: 'Student Training', interestedCourse: '', message: '' });
      notify(`Enquiry submitted (${res.referenceId}).`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit enquiry.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const updated = await updatePortalProfile(profileForm);
      setUser(updated);
      notify('Profile updated.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update profile.');
    }
  };

  const enrolledIds = new Set(registrations.map((r) => String(r.course?._id || r.course)));
  const appliedIds = new Set(applications.map((a) => String(a.job?._id || a.job)));

  return (
    <PortalLayout
      title={`Hello, ${user?.fullName || 'Student'}`}
      subtitle="Enroll in training tracks, apply to verified jobs & internships, and track every update."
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[16px] border border-[#d6e6ff] bg-[#EAF3FF] p-5">
              <p className="text-[0.82rem] font-medium text-[#123B45]">Enrolled Courses</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {overview.stats?.enrollmentsCount ?? 0}
              </p>
            </div>
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#718096]">Job Applications</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {overview.stats?.applicationsCount ?? 0}
              </p>
            </div>
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#718096]">My Enquiries</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {overview.stats?.enquiriesCount ?? 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <h2 className="text-[1rem] font-semibold text-[#123B45]">My Recent Enrollments</h2>
              <div className="mt-3 divide-y divide-[#F1F5F9]">
                {registrations.length === 0 ? (
                  <p className="py-6 text-sm text-[#718096]">No course enrollments yet. Browse Training Courses to enroll.</p>
                ) : (
                  registrations.slice(0, 4).map((r) => (
                    <div key={r._id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-[0.88rem] font-semibold text-[#123B45]">{r.course?.title}</p>
                        <p className="tabular-nums text-[0.74rem] text-[#718096]">{r.referenceId}</p>
                      </div>
                      <Badge tone="emerald">{r.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <h2 className="text-[1rem] font-semibold text-[#123B45]">Recent Job Applications</h2>
              <div className="mt-3 divide-y divide-[#F1F5F9]">
                {applications.length === 0 ? (
                  <p className="py-6 text-sm text-[#718096]">No job applications yet. Check Jobs &amp; Internships.</p>
                ) : (
                  applications.slice(0, 4).map((a) => (
                    <div key={a._id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-[0.88rem] font-semibold text-[#123B45]">{a.job?.title || a.type}</p>
                        <p className="tabular-nums text-[0.74rem] text-[#718096]">{a.referenceId}</p>
                      </div>
                      <Badge tone="blue">{a.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {courses.map((c) => {
            const isEnrolled = enrolledIds.has(String(c._id));
            return (
              <div key={c._id} className="flex flex-col justify-between rounded-[16px] border border-[#E8EDF2] bg-white p-6">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{c.category}</Badge>
                    <Badge tone="neutral">{c.format}</Badge>
                  </div>
                  <h2 className="mt-3 text-[1.15rem] font-semibold text-[#123B45]">{c.title}</h2>
                  <p className="mt-2 text-[0.88rem] text-[#718096]">{c.summary}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
                  {isEnrolled ? (
                    <Badge tone="emeraldSolid">Enrolled</Badge>
                  ) : (
                    <Button size="sm" onClick={() => handleEnroll(c._id)} disabled={busyId === c._id}>
                      {busyId === c._id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Enroll Now
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {jobs.length === 0 ? (
              <div className="col-span-full rounded-[16px] border border-dashed border-[#cbd5e1] bg-white p-10 text-center text-sm text-[#718096]">
                No open job or internship mandates right now.
              </div>
            ) : (
              jobs.map((j) => {
                const applied = appliedIds.has(String(j._id));
                return (
                  <div key={j._id} className="flex flex-col justify-between rounded-[16px] border border-[#E8EDF2] bg-white p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={j.type === 'INTERNSHIP' ? 'blue' : 'pink'}>{j.type}</Badge>
                        <span className="text-[0.76rem] text-[#718096]">{j.location || j.mode}</span>
                      </div>
                      <h2 className="mt-3 text-[1.15rem] font-semibold text-[#123B45]">{j.title}</h2>
                      <p className="text-[0.84rem] font-medium text-[#0F766E]">{j.companyName}</p>
                      <p className="mt-2 text-[0.86rem] text-[#718096]">{j.description}</p>
                    </div>
                    <div className="mt-5 border-t border-[#F1F5F9] pt-4">
                      {applied ? (
                        <Badge tone="emeraldSolid">Applied</Badge>
                      ) : (
                        <Button size="sm" onClick={() => handleApply(j._id)} disabled={busyId === j._id}>
                          {busyId === j._id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          Apply Now
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white">
            <div className="border-b border-[#E8EDF2] px-5 py-4">
              <h2 className="text-[1rem] font-semibold text-[#123B45]">My Application Tracker</h2>
            </div>
            <DataTable
              label="My job applications"
              loading={loading}
              rows={applications}
              rowKey={(a) => a._id}
              emptyTitle="No applications submitted yet"
              columns={[{ label: 'Reference ID' }, { label: 'Opportunity' }, { label: 'Stage' }, { label: 'Applied' }]}
              renderRow={(a) => (
                <tr key={a._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#123B45]">{a.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#293638]">{a.job?.title || 'General Drive'}</td>
                  <td className="px-4 py-3.5"><Badge tone="emerald">{a.status}</Badge></td>
                  <td className="px-4 py-3.5 text-[0.8rem] text-[#718096]">{new Date(a.createdAt).toLocaleDateString()}</td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleEnquirySubmit} className="space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Submit New Enquiry</h2>
            <SelectField id="stu-srv" label="Interested Service" options={['Student Training', 'Placement Services', 'Internship Opportunities']} value={enqForm.interestedService} onChange={(e) => setEnqForm((p) => ({ ...p, interestedService: e.target.value }))} />
            <InputField id="stu-course" label="Course / Role Interest" value={enqForm.interestedCourse} onChange={(e) => setEnqForm((p) => ({ ...p, interestedCourse: e.target.value }))} />
            <TextareaField id="stu-msg" label="Message" required rows={3} value={enqForm.message} onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))} />
            <Button type="submit" className="w-full">Send Enquiry</Button>
          </form>

          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white lg:col-span-7">
            <DataTable
              label="Student enquiries"
              loading={loading}
              rows={enquiries}
              rowKey={(e) => e._id}
              emptyTitle="No enquiries submitted yet"
              columns={[{ label: 'Ref ID' }, { label: 'Service' }, { label: 'Status' }]}
              renderRow={(e) => (
                <tr key={e._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#123B45]">{e.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#293638]">{e.interestedService || e.category}</td>
                  <td className="px-4 py-3.5"><Badge tone="blue">{e.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-xl space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6">
          <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Student Profile</h2>
          <InputField id="sp-name" label="Full Name" value={profileForm.fullName} onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))} />
          <InputField id="sp-phone" label="Phone" value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))} />
          <InputField id="sp-college" label="College Name" value={profileForm.organizationName} onChange={(e) => setProfileForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <InputField id="sp-qual" label="Qualification" value={profileForm.qualification} onChange={(e) => setProfileForm((p) => ({ ...p, qualification: e.target.value }))} />
          <InputField id="sp-res" label="Resume Link (optional)" type="url" placeholder="https://..." value={profileForm.resumeUrl} onChange={(e) => setProfileForm((p) => ({ ...p, resumeUrl: e.target.value }))} />
          <Button type="submit">Save Profile</Button>
        </form>
      )}
    </PortalLayout>
  );
}
export default StudentPortalPage;
