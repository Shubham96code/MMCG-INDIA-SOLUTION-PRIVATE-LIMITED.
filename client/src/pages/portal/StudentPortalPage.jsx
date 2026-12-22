import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  CalendarClock,
  Bell,
  MessageSquare,
  User,
  CheckCircle2,
  Circle,
  Loader2,
  Search,
  ExternalLink,
  FileText,
  Video,
  MapPin,
  Plus,
  X,
  ArrowRight,
  CheckCheck,
  Award,
  Printer,
  CreditCard,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { PortalPaymentsPanel } from '../../components/payments/PortalPaymentsPanel';
import { RazorpayCheckoutModal } from '../../components/payments/RazorpayCheckoutModal';
import { PaymentReceiptModal } from '../../components/payments/PaymentReceiptModal';
import {
  createPaymentOrder,
  verifyPaymentOrder,
  markPaymentCancelled,
  markPaymentFailed,
  loadRazorpayScript,
} from '../../services/paymentService';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getStudentOverview,
  getStudentRegistrations,
  enrollCourse,
  getCourseProgressMap,
  toggleStudentModuleProgress,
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

const READ_NOTIFS_KEY = 'mmcg_student_read_notifs';
const APP_FLOW_STAGES = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'SELECTED'];

const NOTIF_BADGE_TONE = {
  TRAINING: 'blue',
  APPLICATION: 'emerald',
  INTERVIEW: 'pink',
  ENQUIRY: 'neutral',
};

const PREP_CHECKLIST = [
  'Review job description, role expectations, and key required skills',
  'Verify updated resume link is accessible and formatted cleanly',
  'Prepare concise walkthrough of academic projects and hands-on work',
  'Test microphone, camera, and quiet lighting 15 minutes early',
];

function loadReadNotifIds() {
  try {
    const raw = window.localStorage.getItem(READ_NOTIFS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function isValidHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function StudentPortalPage() {
  const { user, setUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {}, recentRegistrations: [], recentApplications: [] });
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [progressMap, setProgressMap] = useState(() => getCourseProgressMap());
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  // Filters
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [jobSearch, setJobSearch] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('ALL');

  // Notifications popover & read state
  const [notifOpen, setNotifOpen] = useState(false);
  const [readNotifIds, setReadNotifIds] = useState(() => loadReadNotifIds());

  // Enquiry form
  const [enqForm, setEnqForm] = useState({
    interestedService: 'Student Training',
    interestedCourse: '',
    message: '',
  });

  // Profile & Resume + Academic Info + Skills editor
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    organizationName: user?.organizationName || '',
    qualification: user?.qualification || '',
    resumeUrl: user?.resumeUrl || '',
    academicInfo: {
      degree: user?.academicInfo?.degree || '',
      branch: user?.academicInfo?.branch || '',
      graduationYear: user?.academicInfo?.graduationYear || '',
      cgpaOrPercentage: user?.academicInfo?.cgpaOrPercentage || '',
    },
  });
  const [selectedCert, setSelectedCert] = useState(null);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);
  const [skills, setSkills] = useState(() => (Array.isArray(user?.skills) ? user.skills : []));
  const [skillDraft, setSkillDraft] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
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
      setProgressMap(getCourseProgressMap());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        organizationName: user.organizationName || '',
        qualification: user.qualification || '',
        resumeUrl: user.resumeUrl || '',
        academicInfo: {
          degree: user.academicInfo?.degree || '',
          branch: user.academicInfo?.branch || '',
          graduationYear: user.academicInfo?.graduationYear || '',
          cgpaOrPercentage: user.academicInfo?.cgpaOrPercentage || '',
        },
      });
      if (Array.isArray(user.skills)) {
        setSkills(user.skills);
      }
    }
  }, [user]);

  const handleEnroll = async (course) => {
    const courseId = typeof course === 'string' ? course : course._id;
    const fee = typeof course === 'object' ? Number(course.feeAmount || 0) : 0;

    if (fee > 0) {
      setBusyId(courseId);
      setError('');
      try {
        const res = await createPaymentOrder({
          purpose: 'COURSE',
          courseId,
          idempotencyKey: `course-${courseId}-${user?._id || 'stu'}-${Date.now()}`,
        });
        if (res.razorpay?.configured && res.razorpay?.keyId) {
          const loaded = await loadRazorpayScript();
          if (loaded && window.Razorpay) {
            const rzp = new window.Razorpay({
              key: res.razorpay.keyId,
              amount: res.order.amountPaise,
              currency: 'INR',
              name: 'MMCG India Solution Private Limited',
              description: res.order.itemTitle,
              order_id: res.order.razorpayOrderId,
              prefill: { name: res.order.payerName, email: res.order.payerEmail },
              handler: async (resp) => {
                const verified = await verifyPaymentOrder({
                  razorpayOrderId: resp.razorpay_order_id,
                  razorpayPaymentId: resp.razorpay_payment_id,
                  razorpaySignature: resp.razorpay_signature,
                });
                setReceiptModal(verified.order);
                notify('Payment verified! You are automatically enrolled.');
                await loadAll();
              },
              modal: {
                ondismiss: async () => {
                  await markPaymentCancelled(res.order._id);
                  notify('Checkout cancelled. You were not enrolled.');
                },
              },
              theme: { color: '#183B35' },
            });
            rzp.on('payment.failed', async (resp) => {
              await markPaymentFailed(res.order._id, resp?.error?.description || 'Payment failed');
              setError(resp?.error?.description || 'Payment failed. Not enrolled.');
            });
            rzp.open();
            return;
          }
        }
        setCheckoutOrder(res.order);
      } catch (err) {
        setError(err?.response?.data?.message || err.message || 'Unable to start payment.');
      } finally {
        setBusyId('');
      }
      return;
    }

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

  const handleToggleModule = (registration, moduleIndex) => {
    const fallback = Array.isArray(registration.completedModules)
      ? registration.completedModules
      : [];
    const updated = toggleStudentModuleProgress(registration._id, moduleIndex, fallback);
    setProgressMap((prev) => ({ ...prev, [registration._id]: updated }));
    setRegistrations((prev) =>
      prev.map((r) => (r._id === registration._id ? { ...r, completedModules: updated } : r))
    );
  };

  const handleApply = async (jobId) => {
    setBusyId(jobId);
    setError('');
    try {
      await applyToJob({ jobId });
      notify('Application submitted! Track its stage under Jobs & Applications.');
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

  const handleAddSkill = () => {
    const cleaned = skillDraft.trim();
    if (!cleaned) return;
    if (skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkillDraft('');
      return;
    }
    setSkills((prev) => [...prev, cleaned]);
    setSkillDraft('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.resumeUrl && !isValidHttpUrl(profileForm.resumeUrl)) {
      setError('Please enter a valid http:// or https:// resume URL.');
      return;
    }
    setError('');
    setSavingProfile(true);
    try {
      const updated = await updatePortalProfile({ ...profileForm, skills });
      setUser(updated);
      notify('Profile & resume saved.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Helper to resolve completed modules for a registration
  const getCompletedModules = (reg) => {
    if (Array.isArray(progressMap[reg._id])) return progressMap[reg._id];
    if (Array.isArray(reg.completedModules)) return reg.completedModules;
    return [];
  };

  const getCourseModules = (reg) => {
    if (Array.isArray(reg.course?.modules) && reg.course.modules.length > 0) {
      return reg.course.modules;
    }
    const found = courses.find((c) => String(c._id) === String(reg.course?._id || reg.course));
    if (Array.isArray(found?.modules) && found.modules.length > 0) {
      return found.modules;
    }
    return [
      'Program Onboarding & Diagnostic',
      'Core Concept Delivery',
      'Practical Assignment & Review',
      'Readiness Assessment',
    ];
  };

  // Derived upcoming interviews
  const interviews = useMemo(() => {
    return applications
      .filter(
        (a) =>
          Boolean(a.interviewSchedule) ||
          ['SHORTLISTED', 'INTERVIEW'].includes(a.status)
      )
      .map((a) => ({
        _id: a._id,
        referenceId: a.referenceId,
        status: a.status,
        roleTitle: a.job?.title || a.roleInterest || 'Placement Opportunity',
        companyName: a.job?.companyName || 'MMCG Hiring Partner',
        round: a.interviewSchedule?.round || (a.status === 'INTERVIEW' ? 'Interview Round' : 'Screening Preparation'),
        scheduledAt: a.interviewSchedule?.scheduledAt || null,
        mode: a.interviewSchedule?.mode || 'Schedule Pending Confirmation',
        locationOrLink: a.interviewSchedule?.locationOrLink || 'Updates will be shared by Placement Desk',
        notes:
          a.interviewSchedule?.notes ||
          'Keep your resume updated and review role fundamentals ahead of scheduling confirmation.',
      }));
  }, [applications]);

  // Derived notifications feed
  const notifications = useMemo(() => {
    const items = [];

    interviews.forEach((iv) => {
      items.push({
        id: `iv-${iv._id}`,
        category: 'INTERVIEW',
        title: `${iv.round} — ${iv.roleTitle}`,
        detail: iv.scheduledAt
          ? `Scheduled for ${new Date(iv.scheduledAt).toLocaleString()} (${iv.mode})`
          : `Application ${iv.referenceId} is shortlisted. Awaiting interview slot confirmation.`,
        createdAt: iv.scheduledAt || new Date().toISOString(),
        targetTab: 'interviews',
      });
    });

    applications.forEach((a) => {
      items.push({
        id: `app-${a._id}-${a.status}`,
        category: 'APPLICATION',
        title: `Application ${a.status}: ${a.job?.title || 'Opportunity'}`,
        detail: `Ref ${a.referenceId} · ${a.job?.companyName || 'MMCG Placement Desk'}`,
        createdAt: a.updatedAt || a.createdAt || new Date().toISOString(),
        targetTab: 'jobs',
      });
    });

    registrations.forEach((r) => {
      items.push({
        id: `reg-${r._id}`,
        category: 'TRAINING',
        title: `Enrolled: ${r.course?.title || 'Training Track'}`,
        detail: `Ref ${r.referenceId} · Track your modules under Training & Progress.`,
        createdAt: r.createdAt || new Date().toISOString(),
        targetTab: 'courses',
      });
    });

    enquiries.forEach((e) => {
      items.push({
        id: `enq-${e._id}-${e.status}`,
        category: 'ENQUIRY',
        title: `Enquiry ${e.status}: ${e.interestedService || e.category}`,
        detail: `Ref ${e.referenceId}`,
        createdAt: e.updatedAt || e.createdAt || new Date().toISOString(),
        targetTab: 'enquiries',
      });
    });

    return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [interviews, applications, registrations, enquiries]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [notifications, readNotifIds]
  );

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds(allIds);
    try {
      window.localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(allIds));
    } catch {
      // ignore
    }
  };

  const markSingleRead = (id, targetTab) => {
    if (!readNotifIds.includes(id)) {
      const next = [...readNotifIds, id];
      setReadNotifIds(next);
      try {
        window.localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
    setNotifOpen(false);
    if (targetTab) setTab(targetTab);
  };

  // Profile completeness calculation
  const completenessChecks = [
    { label: 'Full Name', done: Boolean(profileForm.fullName.trim()) },
    { label: 'Phone Number', done: Boolean(profileForm.phone.trim()) },
    { label: 'College Name', done: Boolean(profileForm.organizationName.trim()) },
    { label: 'Qualification', done: Boolean(profileForm.qualification.trim()) },
    { label: 'Skills (at least 1)', done: skills.length > 0 },
    { label: 'Resume Link', done: isValidHttpUrl(profileForm.resumeUrl) },
  ];
  const completenessPct = Math.round(
    (completenessChecks.filter((c) => c.done).length / completenessChecks.length) * 100
  );

  const enrolledIds = new Set(registrations.map((r) => String(r.course?._id || r.course)));
  const appliedIds = new Set(applications.map((a) => String(a.job?._id || a.job)));

  const filteredCourses = courses.filter((c) =>
    courseFilter === 'ALL' ? true : c.category === courseFilter
  );

  const filteredJobs = jobs.filter((j) => {
    const matchesType = jobTypeFilter === 'ALL' || j.type === jobTypeFilter;
    const q = jobSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (j.title || '').toLowerCase().includes(q) ||
      (j.companyName || '').toLowerCase().includes(q) ||
      (j.location || '').toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  // Earned certificates: admin-issued + courses completed at 100%
  const earnedCertificates = useMemo(() => {
    const issued = Array.isArray(user?.certificates) ? user.certificates : [];
    const completed = registrations
      .map((r) => {
        const totalMods = (r.course?.modules || []).length || 1;
        const done = (progressMap[r._id] || r.completedModules || []).length;
        if (totalMods > 0 && done >= totalMods) {
          return {
            _id: `prog-${r._id}`,
            title: r.course?.title || 'Training Program',
            certificateCode: r.referenceId || `MMCG-COMP-${String(r._id).slice(-4).toUpperCase()}`,
            issuedAt: r.updatedAt || r.createdAt || new Date().toISOString(),
            issuedByName: 'MMCG Training Track (100% Modules Completed)',
            kind: 'COMPLETED',
          };
        }
        return null;
      })
      .filter(Boolean);
    return [...issued.map((c) => ({ ...c, kind: 'ISSUED' })), ...completed];
  }, [user, registrations, progressMap]);

  const tabs = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'courses', label: 'Training & Progress', icon: BookOpen },
    { key: 'payments', label: 'Payments & Receipts', icon: CreditCard },
    { key: 'certificates', label: 'Certificates', icon: Award, badge: earnedCertificates.length },
    { key: 'jobs', label: 'Jobs & Applications', icon: Briefcase },
    { key: 'interviews', label: 'Interviews', icon: CalendarClock, badge: interviews.length },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { key: 'enquiries', label: 'My Enquiries', icon: MessageSquare },
    { key: 'profile', label: 'Profile & Resume', icon: User },
  ];

  const notifBell = (
    <div className="relative">
      <button
        type="button"
        onClick={() => setNotifOpen((o) => !o)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={notifOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-[9px] border border-[#E8EDF2] bg-white text-[#123B45] transition-colors hover:bg-[#F7FAF9]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#db2777]" />
        )}
      </button>
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-x-4 top-[76px] z-40 rounded-[14px] border border-[#E8EDF2] bg-white p-3 shadow-[0_14px_36px_rgba(18,59,69,0.12)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[310px]"
          >
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
              <p className="text-[0.82rem] font-semibold text-[#123B45]">Notifications</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[0.72rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="mt-2 max-h-[260px] space-y-1.5 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="py-4 text-center text-[0.78rem] text-[#718096]">
                  No notifications yet.
                </p>
              ) : (
                notifications.slice(0, 5).map((n) => {
                  const isUnread = !readNotifIds.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markSingleRead(n.id, n.targetTab)}
                      className={`w-full rounded-lg px-2.5 py-2 text-left transition-colors ${
                        isUnread ? 'bg-[#EAF3FF]/65 hover:bg-[#EAF3FF]' : 'bg-[#F7FAF9] hover:bg-[#edf2f7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={NOTIF_BADGE_TONE[n.category] || 'neutral'}>
                          {n.category}
                        </Badge>
                        {isUnread && <span className="h-1.5 w-1.5 rounded-full bg-[#db2777]" />}
                      </div>
                      <p className="mt-1 text-[0.78rem] font-semibold leading-snug text-[#123B45]">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-[0.7rem] text-[#718096]">{n.detail}</p>
                    </button>
                  );
                })
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false);
                setTab('notifications');
              }}
              className="mt-2 block w-full rounded-lg border border-[#E8EDF2] py-1.5 text-center text-[0.76rem] font-semibold text-[#123B45] hover:bg-[#F7FAF9]"
            >
              View All Notifications
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <PortalLayout
      title={`Hello, ${user?.fullName || 'Student'}`}
      subtitle="Manage your profile, resume, training progress, job applications, interviews, and alerts in one workspace."
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      headerExtra={notifBell}
    >
      {toast && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl border border-[#c8eee2] bg-[#E6F7F2] px-4 py-3 text-sm font-semibold text-[#0F766E]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {toast}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
        >
          {error}
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setTab('courses')}
              className="rounded-[16px] border border-[#d6e6ff] bg-[#EAF3FF] p-5 text-left transition-shadow hover:shadow-sm"
            >
              <p className="text-[0.82rem] font-medium text-[#123B45]">Enrolled Courses</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {registrations.length || overview.stats?.enrollmentsCount || 0}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setTab('jobs')}
              className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 text-left transition-shadow hover:shadow-sm"
            >
              <p className="text-[0.82rem] font-medium text-[#718096]">Job Applications</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {applications.length || overview.stats?.applicationsCount || 0}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setTab('interviews')}
              className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 text-left transition-shadow hover:shadow-sm"
            >
              <p className="text-[0.82rem] font-medium text-[#718096]">Upcoming Interviews</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#123B45]">
                {interviews.length}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className="rounded-[16px] border border-[#E8EDF2] bg-white p-5 text-left transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-[0.82rem] font-medium text-[#718096]">Profile Readiness</p>
                <Badge tone={completenessPct === 100 ? 'emeraldSolid' : 'emerald'}>
                  {completenessPct}%
                </Badge>
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                <div
                  className="h-full rounded-full bg-[#19A987] transition-all duration-500"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
            </button>
          </div>

          {/* Upcoming Interview Spotlight */}
          {interviews.length > 0 && (
            <div className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#f9d0e6] bg-[#FCE7F3]/55 p-5 sm:flex-row sm:items-center">
              <div>
                <Badge tone="pink">Next Interview</Badge>
                <h2 className="mt-2 text-[1.08rem] font-semibold text-[#123B45]">
                  {interviews[0].round} — {interviews[0].roleTitle}
                </h2>
                <p className="mt-0.5 text-[0.84rem] text-[#293638]">
                  {interviews[0].companyName} &middot;{' '}
                  {interviews[0].scheduledAt
                    ? new Date(interviews[0].scheduledAt).toLocaleString()
                    : interviews[0].mode}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setTab('interviews')}>
                Open Interview Prep
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[1rem] font-semibold text-[#123B45]">My Training Progress</h2>
                <button
                  type="button"
                  onClick={() => setTab('courses')}
                  className="text-[0.78rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
                >
                  Open Tracker
                </button>
              </div>
              <div className="mt-3 divide-y divide-[#F1F5F9]">
                {registrations.length === 0 ? (
                  <p className="py-6 text-sm text-[#718096]">
                    No course enrollments yet. Browse Training &amp; Progress to enroll.
                  </p>
                ) : (
                  registrations.slice(0, 4).map((r) => {
                    const mods = getCourseModules(r);
                    const done = getCompletedModules(r).filter((i) => i < mods.length).length;
                    const pct = mods.length > 0 ? Math.round((done / mods.length) * 100) : 0;
                    return (
                      <div key={r._id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[0.88rem] font-semibold text-[#123B45]">
                              {r.course?.title}
                            </p>
                            <p className="tabular-nums text-[0.72rem] text-[#718096]">
                              {r.referenceId} &middot; {done}/{mods.length} modules
                            </p>
                          </div>
                          <Badge tone={pct === 100 ? 'emeraldSolid' : 'emerald'}>{pct}%</Badge>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                          <div
                            className="h-full rounded-full bg-[#19A987] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[1rem] font-semibold text-[#123B45]">Recent Job Applications</h2>
                <button
                  type="button"
                  onClick={() => setTab('jobs')}
                  className="text-[0.78rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
                >
                  View All
                </button>
              </div>
              <div className="mt-3 divide-y divide-[#F1F5F9]">
                {applications.length === 0 ? (
                  <p className="py-6 text-sm text-[#718096]">
                    No job applications yet. Check Jobs &amp; Applications.
                  </p>
                ) : (
                  applications.slice(0, 4).map((a) => (
                    <div key={a._id} className="flex items-center justify-between py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[0.88rem] font-semibold text-[#123B45]">
                          {a.job?.title || a.type}
                        </p>
                        <p className="tabular-nums text-[0.74rem] text-[#718096]">
                          {a.referenceId}
                        </p>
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

      {/* 2. TRAINING & PROGRESS TAB */}
      {tab === 'courses' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[1.15rem] font-semibold text-[#123B45]">
                My Active Training Progress ({registrations.length})
              </h2>
              <p className="text-[0.8rem] text-[#718096]">
                Check off completed modules to update your readiness progress.
              </p>
            </div>

            {registrations.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-[#cbd5e1] bg-white p-8 text-center text-sm text-[#718096]">
                Enroll in a training program below to start tracking module progress.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {registrations.map((r) => {
                  const mods = getCourseModules(r);
                  const completed = getCompletedModules(r);
                  const doneCount = completed.filter((i) => i < mods.length).length;
                  const pct = mods.length > 0 ? Math.round((doneCount / mods.length) * 100) : 0;
                  return (
                    <div
                      key={r._id}
                      className="rounded-[16px] border border-[#E8EDF2] bg-white p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge tone={pct === 100 ? 'emeraldSolid' : 'emerald'}>
                              {pct === 100 ? 'Completed' : r.status}
                            </Badge>
                            <span className="tabular-nums text-[0.74rem] text-[#718096]">
                              {r.referenceId}
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-[1.08rem] font-semibold text-[#123B45]">
                            {r.course?.title || 'Training Program'}
                          </h3>
                        </div>
                        <span className="tabular-nums font-display text-[1.35rem] font-bold text-[#123B45]">
                          {pct}%
                        </span>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                        <div
                          className="h-full rounded-full bg-[#19A987] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[0.75rem] text-[#718096]">
                        {doneCount} of {mods.length} modules completed
                      </p>

                      <ul className="mt-4 divide-y divide-[#F1F5F9] rounded-xl border border-[#E8EDF2] bg-[#F7FAF9]/50">
                        {mods.map((modTitle, idx) => {
                          const checked = completed.includes(idx);
                          return (
                            <li key={modTitle}>
                              <button
                                type="button"
                                onClick={() => handleToggleModule(r, idx)}
                                aria-pressed={checked}
                                className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-[0.84rem] transition-colors hover:bg-white"
                              >
                                {checked ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[#19A987]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="h-4 w-4 shrink-0 text-[#94a3b8]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={
                                    checked
                                      ? 'font-medium text-[#0F766E] line-through'
                                      : 'font-medium text-[#293638]'
                                  }
                                >
                                  {modTitle}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-[1.15rem] font-semibold text-[#123B45]">
                Training Program Catalog
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['ALL', 'Technical', 'Aptitude', 'Communication'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCourseFilter(cat)}
                    className={`min-h-[34px] rounded-full border px-3.5 text-[0.78rem] font-semibold transition-colors ${
                      courseFilter === cat
                        ? 'border-[#123B45] bg-[#123B45] text-white'
                        : 'border-[#E8EDF2] bg-white text-[#718096] hover:text-[#123B45]'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Programs' : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredCourses.map((c) => {
                const isEnrolled = enrolledIds.has(String(c._id));
                return (
                  <div
                    key={c._id}
                    className="flex flex-col justify-between rounded-[16px] border border-[#E8EDF2] bg-white p-6"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="blue">{c.category}</Badge>
                        <Badge tone="neutral">{c.format}</Badge>
                      </div>
                      <h3 className="mt-3 text-[1.12rem] font-semibold text-[#123B45]">
                        {c.title}
                      </h3>
                      <p className="mt-2 text-[0.87rem] text-[#718096]">{c.summary}</p>
                      {Array.isArray(c.skills) && c.skills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {c.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-[#E8EDF2] bg-[#F7FAF9] px-2 py-0.5 text-[0.72rem] font-medium text-[#293638]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E5E1D8] pt-4">
                      <div>
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.05em] text-[#7C6330]">
                          {c.programType ? c.programType.replace(/_/g, ' ') : 'Training Fee'}
                        </p>
                        <p className="tabular-nums font-display text-[1.15rem] font-bold text-[#183B35]">
                          {c.feeAmount > 0 ? `₹${Number(c.feeAmount).toLocaleString('en-IN')}` : 'Free'}
                        </p>
                      </div>
                      {isEnrolled ? (
                        <Badge tone="emeraldSolid">Enrolled</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleEnroll(c)}
                          disabled={busyId === c._id}
                        >
                          {busyId === c._id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          {c.feeAmount > 0
                            ? `Pay Now (₹${Number(c.feeAmount).toLocaleString('en-IN')})`
                            : 'Enroll Free'}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. JOBS & APPLICATIONS TAB */}
      {tab === 'jobs' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0]/60 px-4 py-2.5 text-[0.83rem] font-medium text-[#183B35]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#183B35]" aria-hidden="true" />
            <span>
              <strong>100% Free to Apply:</strong> Candidates are never charged to apply for jobs or
              internships. Training fees are kept strictly separate from placement services.
            </span>
          </div>
          <div className="flex flex-col gap-3 rounded-[14px] border border-[#E8EDF2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
              <input
                type="search"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Search opportunities by role, company, or location..."
                aria-label="Search opportunities"
                className="h-10 w-full rounded-[9px] border border-[#E8EDF2] bg-[#F7FAF9] pl-9 pr-3 text-[0.86rem] text-[#293638] placeholder:text-[#94a3b8] focus:border-[#123B45] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                ['ALL', 'All Types'],
                ['FULL_TIME', 'Full-Time'],
                ['INTERNSHIP', 'Internships'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setJobTypeFilter(key)}
                  className={`min-h-[36px] rounded-full border px-3.5 text-[0.78rem] font-semibold transition-colors ${
                    jobTypeFilter === key
                      ? 'border-[#123B45] bg-[#123B45] text-white'
                      : 'border-[#E8EDF2] bg-white text-[#718096] hover:text-[#123B45]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredJobs.length === 0 ? (
              <div className="col-span-full rounded-[16px] border border-dashed border-[#cbd5e1] bg-white p-10 text-center text-sm text-[#718096]">
                No matching job or internship mandates found.
              </div>
            ) : (
              filteredJobs.map((j) => {
                const applied = appliedIds.has(String(j._id));
                return (
                  <div
                    key={j._id}
                    className="flex flex-col justify-between rounded-[16px] border border-[#E8EDF2] bg-white p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone={j.type === 'INTERNSHIP' ? 'blue' : 'pink'}>{j.type}</Badge>
                        <span className="text-[0.76rem] text-[#718096]">{j.location || j.mode}</span>
                      </div>
                      <h2 className="mt-3 text-[1.12rem] font-semibold text-[#123B45]">{j.title}</h2>
                      <p className="text-[0.84rem] font-medium text-[#0F766E]">{j.companyName}</p>
                      <p className="mt-2 text-[0.86rem] text-[#718096]">{j.description}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
                      {applied ? (
                        <Badge tone="emeraldSolid">Applied</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleApply(j._id)}
                          disabled={busyId === j._id}
                        >
                          {busyId === j._id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          Apply Now
                        </Button>
                      )}
                      {j.stipendOrCtc && (
                        <span className="text-[0.75rem] font-medium text-[#718096]">
                          {j.stipendOrCtc}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Visual Application Status Tracker */}
          <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white">
            <div className="border-b border-[#E8EDF2] px-5 py-4">
              <h2 className="text-[1rem] font-semibold text-[#123B45]">
                My Application Status Tracker ({applications.length})
              </h2>
            </div>
            {applications.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-[#718096]">
                No applications submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                {applications.map((a) => {
                  const isRejected = a.status === 'REJECTED';
                  const activeIdx = APP_FLOW_STAGES.indexOf(a.status);
                  return (
                    <div key={a._id} className="p-5">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[0.95rem] font-semibold text-[#123B45]">
                              {a.job?.title || 'Placement Opportunity'}
                            </p>
                            <Badge tone={isRejected ? 'pink' : 'emerald'}>{a.status}</Badge>
                          </div>
                          <p className="mt-0.5 text-[0.78rem] text-[#718096]">
                            <span className="tabular-nums font-medium text-[#293638]">
                              {a.referenceId}
                            </span>{' '}
                            &middot; {a.job?.companyName || 'MMCG Partner'} &middot; Applied{' '}
                            {new Date(a.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {!isRejected ? (
                        <div className="mt-4 overflow-x-auto pb-1">
                          <ol
                            aria-label={`Progress for ${a.referenceId}`}
                            className="flex min-w-[460px] items-center justify-between gap-2"
                          >
                            {APP_FLOW_STAGES.map((stage, idx) => {
                              const reached = activeIdx >= idx;
                              const isCurrent = activeIdx === idx;
                              return (
                                <li key={stage} className="flex flex-1 items-center gap-2">
                                  <div className="flex flex-col items-center">
                                    <span
                                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[0.68rem] font-bold ${
                                        isCurrent
                                          ? 'border-[#123B45] bg-[#123B45] text-white'
                                          : reached
                                          ? 'border-[#19A987] bg-[#E6F7F2] text-[#0F766E]'
                                          : 'border-[#E8EDF2] bg-white text-[#94a3b8]'
                                      }`}
                                    >
                                      {idx + 1}
                                    </span>
                                    <span
                                      className={`mt-1 whitespace-nowrap text-[0.66rem] font-semibold uppercase tracking-wide ${
                                        reached ? 'text-[#123B45]' : 'text-[#94a3b8]'
                                      }`}
                                    >
                                      {stage}
                                    </span>
                                  </div>
                                  {idx < APP_FLOW_STAGES.length - 1 && (
                                    <div
                                      className={`mb-4 h-0.5 flex-1 rounded-full ${
                                        activeIdx > idx ? 'bg-[#19A987]' : 'bg-[#E8EDF2]'
                                      }`}
                                    />
                                  )}
                                </li>
                              );
                            })}
                          </ol>
                        </div>
                      ) : (
                        <p className="mt-3 rounded-lg bg-[#fef2f2] px-3 py-2 text-[0.8rem] text-[#9d174d]">
                          This application did not progress further. Continue exploring open opportunities above.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. INTERVIEWS TAB */}
      {tab === 'interviews' && (
        <div className="space-y-6">
          {interviews.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[#cbd5e1] bg-white p-10 text-center">
              <CalendarClock className="mx-auto h-8 w-8 text-[#94a3b8]" aria-hidden="true" />
              <h2 className="mt-3 text-[1.05rem] font-semibold text-[#123B45]">
                No interviews scheduled yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-[0.86rem] text-[#718096]">
                Once your application is shortlisted or moved to the interview stage, schedule details and preparation notes appear here.
              </p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setTab('jobs')}>
                Browse Jobs &amp; Applications
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                {interviews.map((iv) => (
                  <div
                    key={iv._id}
                    className="rounded-[16px] border border-[#E8EDF2] bg-white p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="pink">{iv.round}</Badge>
                      <span className="tabular-nums text-[0.76rem] font-semibold text-[#718096]">
                        {iv.referenceId}
                      </span>
                    </div>
                    <h2 className="mt-3 text-[1.18rem] font-semibold text-[#123B45]">
                      {iv.roleTitle}
                    </h2>
                    <p className="text-[0.88rem] font-medium text-[#0F766E]">{iv.companyName}</p>

                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#E8EDF2] bg-[#F7FAF9] p-4 text-[0.84rem] sm:grid-cols-2">
                      <div className="flex items-start gap-2.5">
                        <CalendarClock
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#123B45]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-[#718096]">
                            Date &amp; Time
                          </p>
                          <p className="font-semibold text-[#123B45]">
                            {iv.scheduledAt
                              ? new Date(iv.scheduledAt).toLocaleString()
                              : 'Pending Confirmation'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        {iv.mode.toLowerCase().includes('online') ? (
                          <Video
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]"
                            aria-hidden="true"
                          />
                        ) : (
                          <MapPin
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]"
                            aria-hidden="true"
                          />
                        )}
                        <div>
                          <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-[#718096]">
                            Mode / Desk
                          </p>
                          <p className="font-semibold text-[#123B45]">{iv.mode}</p>
                          <p className="text-[0.74rem] text-[#718096]">{iv.locationOrLink}</p>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-[0.84rem] leading-relaxed text-[#293638]">
                      <strong className="text-[#123B45]">Preparation Notes:</strong> {iv.notes}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-4 h-fit">
                <h3 className="text-[0.98rem] font-semibold text-[#123B45]">
                  Interview Readiness Checklist
                </h3>
                <ul className="mt-4 space-y-3">
                  {PREP_CHECKLIST.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[0.84rem] text-[#293638]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#19A987]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. NOTIFICATIONS TAB */}
      {tab === 'notifications' && (
        <div className="rounded-[16px] border border-[#E8EDF2] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EDF2] px-5 py-4">
            <div>
              <h2 className="text-[1.05rem] font-semibold text-[#123B45]">
                Notifications &amp; Updates
              </h2>
              <p className="text-[0.78rem] text-[#718096]">
                {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} across training, applications, and interviews
              </p>
            </div>
            {unreadCount > 0 && (
              <Button variant="secondary" size="sm" onClick={markAllRead}>
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                Mark all as read
              </Button>
            )}
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {notifications.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-[#718096]">
                No notifications yet. Activity updates from enrollments, applications, and enquiries appear here.
              </p>
            ) : (
              notifications.map((n) => {
                const isUnread = !readNotifIds.includes(n.id);
                return (
                  <div
                    key={n.id}
                    className={`flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center ${
                      isUnread ? 'bg-[#EAF3FF]/35' : 'bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge tone={NOTIF_BADGE_TONE[n.category] || 'neutral'}>
                          {n.category}
                        </Badge>
                        {isUnread && (
                          <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[#db2777]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#db2777]" />
                            Unread
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[0.9rem] font-semibold text-[#123B45]">{n.title}</p>
                      <p className="mt-0.5 text-[0.8rem] text-[#718096]">{n.detail}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-[0.74rem] text-[#718096]">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => markSingleRead(n.id, n.targetTab)}
                        className="rounded-lg border border-[#E8EDF2] bg-white px-3 py-1.5 text-[0.76rem] font-semibold text-[#123B45] hover:bg-[#F7FAF9]"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 6. MY ENQUIRIES TAB */}
      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleEnquirySubmit}
            className="space-y-4 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">Submit New Enquiry</h2>
            <SelectField
              id="stu-srv"
              label="Interested Service"
              options={['Student Training', 'Placement Services', 'Internship Opportunities']}
              value={enqForm.interestedService}
              onChange={(e) => setEnqForm((p) => ({ ...p, interestedService: e.target.value }))}
            />
            <InputField
              id="stu-course"
              label="Course / Role Interest"
              value={enqForm.interestedCourse}
              onChange={(e) => setEnqForm((p) => ({ ...p, interestedCourse: e.target.value }))}
            />
            <TextareaField
              id="stu-msg"
              label="Message"
              required
              rows={3}
              value={enqForm.message}
              onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))}
            />
            <Button type="submit" className="w-full">
              Send Enquiry
            </Button>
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
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#123B45]">
                    {e.referenceId}
                  </td>
                  <td className="px-4 py-3.5 text-[#293638]">
                    {e.interestedService || e.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="blue">{e.status}</Badge>
                  </td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {/* 7. PROFILE & RESUME TAB */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-[16px] border border-[#E8EDF2] bg-white p-6 lg:col-span-7"
          >
            <div>
              <h2 className="text-[1.08rem] font-semibold text-[#123B45]">
                Personal Profile &amp; Skills
              </h2>
              <p className="text-[0.8rem] text-[#718096]">
                Keep your candidate profile up to date for training cohorts and placement drives.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="sp-name"
                label="Full Name"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
              />
              <InputField
                id="sp-phone"
                label="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="sp-college"
                label="College Name"
                value={profileForm.organizationName}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, organizationName: e.target.value }))
                }
              />
              <InputField
                id="sp-qual"
                label="Qualification"
                value={profileForm.qualification}
                onChange={(e) => setProfileForm((p) => ({ ...p, qualification: e.target.value }))}
              />
            </div>

            <div className="rounded-[12px] border border-[#E5E1D8] bg-[#F7F5EF]/60 p-4">
              <p className="text-[0.8rem] font-semibold uppercase tracking-[0.06em] text-[#7C6330]">
                Academic Information
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputField
                  id="sp-degree"
                  label="Degree"
                  placeholder="e.g., B.Tech / BCA / MBA"
                  value={profileForm.academicInfo.degree}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, academicInfo: { ...p.academicInfo, degree: e.target.value } }))
                  }
                />
                <InputField
                  id="sp-branch"
                  label="Branch / Specialization"
                  placeholder="e.g., Computer Science"
                  value={profileForm.academicInfo.branch}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, academicInfo: { ...p.academicInfo, branch: e.target.value } }))
                  }
                />
                <InputField
                  id="sp-gradyear"
                  label="Graduation Year"
                  placeholder="e.g., 2026"
                  value={profileForm.academicInfo.graduationYear}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, academicInfo: { ...p.academicInfo, graduationYear: e.target.value } }))
                  }
                />
                <InputField
                  id="sp-cgpa"
                  label="CGPA / Percentage"
                  placeholder="e.g., 8.2 CGPA or 78%"
                  value={profileForm.academicInfo.cgpaOrPercentage}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, academicInfo: { ...p.academicInfo, cgpaOrPercentage: e.target.value } }))
                  }
                />
              </div>
            </div>

            {/* Skills Tag Editor */}
            <div>
              <label
                htmlFor="sp-skill-input"
                className="block text-[0.84rem] font-medium text-[#123B45]"
              >
                Skills
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="sp-skill-input"
                  type="text"
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g., Python, React, Communication)"
                  className="h-10 flex-1 rounded-[9px] border border-[#E8EDF2] bg-white px-3 text-[0.88rem] text-[#293638] focus:border-[#123B45] focus:outline-none"
                />
                <Button type="button" variant="secondary" size="sm" onClick={handleAddSkill}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add
                </Button>
              </div>
              {skills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e6ff] bg-[#EAF3FF] px-3 py-1 text-[0.76rem] font-semibold text-[#123B45]"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove skill ${skill}`}
                        className="rounded-full p-0.5 text-[#123B45]/70 hover:bg-white hover:text-[#b91c1c]"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[#F1F5F9] pt-5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sp-res"
                  className="block text-[0.84rem] font-semibold text-[#123B45]"
                >
                  Resume Link
                </label>
                <Badge tone={isValidHttpUrl(profileForm.resumeUrl) ? 'emeraldSolid' : 'neutral'}>
                  {isValidHttpUrl(profileForm.resumeUrl) ? 'Resume Linked' : 'Not Added'}
                </Badge>
              </div>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="sp-res"
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={profileForm.resumeUrl}
                  onChange={(e) => setProfileForm((p) => ({ ...p, resumeUrl: e.target.value }))}
                  className="h-10 flex-1 rounded-[9px] border border-[#E8EDF2] bg-white px-3 text-[0.88rem] text-[#293638] focus:border-[#123B45] focus:outline-none"
                />
                {isValidHttpUrl(profileForm.resumeUrl) && (
                  <a
                    href={profileForm.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[9px] border border-[#E8EDF2] bg-[#F7FAF9] px-3.5 text-[0.82rem] font-semibold text-[#123B45] hover:bg-[#EAF3FF]"
                  >
                    Open Resume
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
              <p className="mt-1.5 text-[0.74rem] text-[#718096]">
                Share a publicly viewable Google Drive, Dropbox, or portfolio PDF link.
              </p>
            </div>

            <Button type="submit" disabled={savingProfile}>
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Profile &amp; Resume
            </Button>
          </form>

          {/* Right Column: Completeness & Resume Readiness */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-[16px] border border-[#d6e6ff] bg-[#EAF3FF]/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[0.98rem] font-semibold text-[#123B45]">
                  Profile Completeness
                </h3>
                <span className="tabular-nums font-display text-[1.45rem] font-bold text-[#123B45]">
                  {completenessPct}%
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-[#19A987] transition-all duration-500"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
              <ul className="mt-4 space-y-2">
                {completenessChecks.map((check) => (
                  <li
                    key={check.label}
                    className="flex items-center gap-2 text-[0.84rem] text-[#293638]"
                  >
                    {check.done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#19A987]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#94a3b8]" aria-hidden="true" />
                    )}
                    <span className={check.done ? 'font-medium text-[#123B45]' : 'text-[#718096]'}>
                      {check.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#123B45]" aria-hidden="true" />
                <h3 className="text-[0.98rem] font-semibold text-[#123B45]">
                  Resume Readiness Checklist
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-[0.82rem] text-[#718096]">
                <li>• Keep layout to 1 concise page for fresher / early-career drives.</li>
                <li>• List academic projects with clear tech stack and outcomes.</li>
                <li>• Double-check email, phone number, and link permissions.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENTS & RECEIPTS TAB */}
      {tab === 'payments' && (
        <PortalPaymentsPanel mode="STUDENT" onPaymentVerified={loadAll} />
      )}

      {/* CERTIFICATES TAB */}
      {tab === 'certificates' && (
        <div className="space-y-5">
          <div className="rounded-[16px] border border-[#E5E1D8] bg-[#F7F5EF]/70 p-5">
            <h2 className="text-[1.08rem] font-semibold text-[#183B35]">
              Training &amp; Completion Certificates
            </h2>
            <p className="mt-1 text-[0.84rem] text-[#5D645F]">
              Certificates issued by MMCG co-founders or unlocked upon completing 100% of modules
              inside an enrolled training program appear here.
            </p>
          </div>

          {earnedCertificates.length === 0 ? (
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-10 text-center">
              <Award className="mx-auto h-10 w-10 text-[#C6A96B]" aria-hidden="true" />
              <p className="mt-3 text-[1rem] font-semibold text-[#183B35]">
                No certificates earned yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-[0.86rem] text-[#5D645F]">
                Complete all modules in an enrolled course under Training &amp; Progress, or wait for
                leadership issuance after batch assessment.
              </p>
              <Button className="mt-5" variant="secondary" onClick={() => setTab('courses')}>
                Go to Training &amp; Progress
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {earnedCertificates.map((cert) => (
                <div
                  key={cert._id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#E4D3AA] bg-white p-6 shadow-[0_1px_2px_rgba(24,59,53,0.04)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={cert.kind === 'ISSUED' ? 'emerald' : 'gold'}>
                        {cert.kind === 'ISSUED' ? 'Verified Issued' : 'Track Completed'}
                      </Badge>
                      <span className="tabular-nums text-[0.72rem] font-semibold text-[#7C6330]">
                        {cert.certificateCode}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[1.15rem] font-semibold text-[#183B35]">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-[0.82rem] text-[#5D645F]">
                      Awarded to <span className="font-semibold text-[#183B35]">{user?.fullName}</span>
                    </p>
                    <p className="mt-1 text-[0.78rem] text-[#5D645F]">
                      Issued by {cert.issuedByName} &middot;{' '}
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Button variant="primary" size="sm" onClick={() => setSelectedCert(cert)}>
                      <Award className="h-4 w-4" aria-hidden="true" />
                      Preview / Print Certificate
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title="MMCG Completion Certificate"
        maxWidth="max-w-2xl"
      >
        {selectedCert && (
          <div className="space-y-4">
            <div className="rounded-[14px] border-2 border-[#C6A96B] bg-[#F7F5EF] p-8 text-center">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#7C6330]">
                MMCG India Solution Private Limited
              </p>
              <h3 className="mt-3 font-display text-[1.7rem] font-bold text-[#183B35]">
                Certificate of Completion
              </h3>
              <p className="mt-4 text-[0.88rem] text-[#5D645F]">This certifies that</p>
              <p className="mt-1 font-display text-[1.5rem] font-semibold text-[#183B35]">
                {user?.fullName}
              </p>
              <p className="mt-3 text-[0.88rem] text-[#5D645F]">
                has successfully completed the program
              </p>
              <p className="mt-1 text-[1.15rem] font-semibold text-[#183B35]">
                {selectedCert.title}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E1D8] pt-4 text-[0.78rem] text-[#5D645F]">
                <span>Code: <strong className="text-[#183B35]">{selectedCert.certificateCode}</strong></span>
                <span>Issued: <strong className="text-[#183B35]">{new Date(selectedCert.issuedAt).toLocaleDateString()}</strong></span>
                <span>Issuer: <strong className="text-[#183B35]">{selectedCert.issuedByName}</strong></span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelectedCert(null)}>Close</Button>
              <Button onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
      <RazorpayCheckoutModal
        open={Boolean(checkoutOrder)}
        order={checkoutOrder}
        onSuccess={async (verifiedOrder) => {
          setCheckoutOrder(null);
          setReceiptModal(verifiedOrder);
          notify('Payment verified! You have been automatically enrolled.');
          await loadAll();
        }}
        onFailure={(msg) => {
          setCheckoutOrder(null);
          setError(msg || 'Payment failed. You were not enrolled.');
        }}
        onCancel={() => {
          setCheckoutOrder(null);
          setError('');
          setToast('Checkout cancelled. No charge was recorded and no enrollment occurred.');
          window.setTimeout(() => setToast(''), 5500);
        }}
      />

      <PaymentReceiptModal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        receipt={receiptModal}
      />
    </PortalLayout>
  );
}
export default StudentPortalPage;
