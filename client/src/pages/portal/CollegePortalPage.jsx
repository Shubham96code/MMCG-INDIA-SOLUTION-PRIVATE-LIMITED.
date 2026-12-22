import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Handshake,
  Users,
  GraduationCap,
  ClipboardCheck,
  FileText,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  Plus,
  CreditCard,
} from 'lucide-react';
import { PortalPaymentsPanel } from '../../components/payments/PortalPaymentsPanel';
import { usePortalAuth } from '../../context/PortalAuthContext';
import {
  getCollegeOverview,
  getCollegePartnerships,
  requestCollegePartnership,
  addCollegePartnershipRecord,
  getCollegeEnquiries,
  createCollegeEnquiry,
  getCollegePrograms,
  updatePortalProfile,
} from '../../services/portalService';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'students', label: 'Student Records', icon: Users },
  { key: 'batches', label: 'Training Batches', icon: GraduationCap },
  { key: 'reports', label: 'Placement Reports', icon: ClipboardCheck },
  { key: 'agreements', label: 'Agreements & Docs', icon: FileText },
  { key: 'partnerships', label: 'Partnerships', icon: Handshake },
  { key: 'programs', label: 'Catalog & Drives', icon: BookOpen },
  { key: 'payments', label: 'Invoices & Payments', icon: CreditCard },
  { key: 'enquiries', label: 'Requests & Profile', icon: MessageSquare },
];

export function CollegePortalPage() {
  const { user, setUser } = usePortalAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ stats: {} });
  const [partnerships, setPartnerships] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [programs, setPrograms] = useState({ courses: [], openDrives: [] });
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [partScope, setPartScope] = useState('');
  const [studentForm, setStudentForm] = useState({ studentName: '', email: '', branch: '', graduationYear: '2026', status: 'ENROLLED' });
  const [batchForm, setBatchForm] = useState({ batchName: '', courseTitle: '', startDate: '', endDate: '', studentCount: '', status: 'PLANNED' });
  const [reportForm, setReportForm] = useState({ cycleName: '', eligibleCount: '', shortlistedCount: '', placedCount: '', notes: '' });
  const [agreementForm, setAgreementForm] = useState({ title: '', documentType: 'MoU', status: 'DRAFT', signedDate: '', documentUrl: '' });
  const [enqForm, setEnqForm] = useState({
    partnershipInterest: 'Campus Training Program',
    institutionLocation: user?.location || '',
    message: '',
  });
  const [metaForm, setMetaForm] = useState({
    accreditation: user?.collegeMetadata?.accreditation || '',
    studentStrength: user?.collegeMetadata?.studentStrength || '',
    tpoName: user?.collegeMetadata?.tpoName || user?.fullName || '',
    website: user?.collegeMetadata?.website || '',
  });

  const primaryPartnership = partnerships[0] || null;

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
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

  const ensurePartnership = async () => {
    if (primaryPartnership) return primaryPartnership;
    const created = await requestCollegePartnership({
      organizationName: user?.organizationName || user?.fullName,
      contactPerson: user?.fullName,
      phone: user?.phone,
      location: user?.location,
      partnershipScope: 'Institutional campus training & placement collaboration.',
    });
    return created;
  };

  const handleAddRecord = async (e, recordType, payload, resetFn, msg) => {
    e.preventDefault();
    setError('');
    try {
      const p = await ensurePartnership();
      await addCollegePartnershipRecord(p._id, { recordType, ...payload });
      resetFn();
      notify(msg);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save record.');
    }
  };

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

  const handleSaveMeta = async (e) => {
    e.preventDefault();
    try {
      const updated = await updatePortalProfile({ collegeMetadata: metaForm });
      setUser(updated);
      notify('College profile updated.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update college profile.');
    }
  };

  const allStudents = partnerships.flatMap((p) => (p.studentRecords || []).map((r) => ({ ...r, org: p.organizationName })));
  const allBatches = partnerships.flatMap((p) => (p.trainingBatches || []).map((r) => ({ ...r, org: p.organizationName })));
  const allReports = partnerships.flatMap((p) => (p.placementReports || []).map((r) => ({ ...r, org: p.organizationName })));
  const allAgreements = partnerships.flatMap((p) => (p.agreements || []).map((r) => ({ ...r, org: p.organizationName })));

  return (
    <PortalLayout
      title={user?.organizationName || 'College Portal'}
      subtitle="Manage student cohort records, training batches, placement reports, agreements, and campus requests."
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
            <div className="rounded-[16px] border border-[#C6E2DA] bg-[#E6F4F0]/70 p-5">
              <p className="text-[0.82rem] font-medium text-[#183B35]">Student Records</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{allStudents.length}</p>
            </div>
            <div className="rounded-[16px] border border-[#E4D3AA] bg-[#F6F0E2]/70 p-5">
              <p className="text-[0.82rem] font-medium text-[#7C6330]">Training Batches</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{allBatches.length}</p>
            </div>
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#5D645F]">Placement Reports</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{allReports.length}</p>
            </div>
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
              <p className="text-[0.82rem] font-medium text-[#5D645F]">Agreements / MoUs</p>
              <p className="tabular-nums mt-3 font-display text-[2rem] font-bold text-[#183B35]">{allAgreements.length}</p>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[1.08rem] font-semibold text-[#183B35]">Partnership Status</h2>
                <p className="text-[0.84rem] text-[#5D645F]">
                  {primaryPartnership ? primaryPartnership.partnershipScope : 'No active partnership record yet.'}
                </p>
              </div>
              <Badge tone={primaryPartnership?.status === 'ACTIVE' ? 'emerald' : 'gold'}>
                {primaryPartnership?.status || 'NOT STARTED'}
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-[0.84rem] text-[#5D645F] sm:grid-cols-4">
              <div>Open Drives: <strong className="text-[#183B35]">{overview.stats?.openDrivesCount ?? 0}</strong></div>
              <div>Training Tracks: <strong className="text-[#183B35]">{overview.stats?.availableCoursesCount ?? 0}</strong></div>
              <div>Enquiries: <strong className="text-[#183B35]">{overview.stats?.enquiriesCount ?? 0}</strong></div>
              <div>Partnerships: <strong className="text-[#183B35]">{overview.stats?.partnershipsCount ?? 0}</strong></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) =>
              handleAddRecord(
                e,
                'STUDENT_RECORD',
                studentForm,
                () => setStudentForm({ studentName: '', email: '', branch: '', graduationYear: '2026', status: 'ENROLLED' }),
                'Student cohort record added.'
              )
            }
            className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-4"
          >
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Add Student Record</h2>
            <InputField id="cs-name" label="Student Name" required value={studentForm.studentName} onChange={(e) => setStudentForm((p) => ({ ...p, studentName: e.target.value }))} />
            <InputField id="cs-email" label="Email" type="email" value={studentForm.email} onChange={(e) => setStudentForm((p) => ({ ...p, email: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <InputField id="cs-branch" label="Branch" value={studentForm.branch} onChange={(e) => setStudentForm((p) => ({ ...p, branch: e.target.value }))} />
              <InputField id="cs-year" label="Grad Year" value={studentForm.graduationYear} onChange={(e) => setStudentForm((p) => ({ ...p, graduationYear: e.target.value }))} />
            </div>
            <SelectField id="cs-status" label="Readiness Status" options={['ENROLLED', 'TRAINING', 'READY', 'PLACED']} value={studentForm.status} onChange={(e) => setStudentForm((p) => ({ ...p, status: e.target.value }))} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4" />Add Student</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-8">
            <DataTable
              label="College student records"
              loading={loading}
              rows={allStudents}
              rowKey={(r) => r._id}
              emptyTitle="No student records yet"
              columns={[{ label: 'Student' }, { label: 'Branch' }, { label: 'Year' }, { label: 'Status' }]}
              renderRow={(r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-semibold text-[#183B35]">{r.studentName}<p className="text-[0.74rem] font-normal text-[#5D645F]">{r.email}</p></td>
                  <td className="px-4 py-3 text-[#252925]">{r.branch || '—'}</td>
                  <td className="px-4 py-3 tabular-nums text-[#5D645F]">{r.graduationYear || '—'}</td>
                  <td className="px-4 py-3"><Badge tone={r.status === 'PLACED' ? 'emerald' : 'ivory'}>{r.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'batches' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) =>
              handleAddRecord(
                e,
                'TRAINING_BATCH',
                { ...batchForm, studentCount: Number(batchForm.studentCount) || 0 },
                () => setBatchForm({ batchName: '', courseTitle: '', startDate: '', endDate: '', studentCount: '', status: 'PLANNED' }),
                'Training batch recorded.'
              )
            }
            className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-4"
          >
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Add Training Batch</h2>
            <InputField id="cb-name" label="Batch Name" required value={batchForm.batchName} onChange={(e) => setBatchForm((p) => ({ ...p, batchName: e.target.value }))} />
            <InputField id="cb-course" label="Course / Track" value={batchForm.courseTitle} onChange={(e) => setBatchForm((p) => ({ ...p, courseTitle: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <InputField id="cb-start" label="Start Date" type="date" value={batchForm.startDate} onChange={(e) => setBatchForm((p) => ({ ...p, startDate: e.target.value }))} />
              <InputField id="cb-count" label="Students" type="number" value={batchForm.studentCount} onChange={(e) => setBatchForm((p) => ({ ...p, studentCount: e.target.value }))} />
            </div>
            <SelectField id="cb-status" label="Status" options={['PLANNED', 'ONGOING', 'COMPLETED']} value={batchForm.status} onChange={(e) => setBatchForm((p) => ({ ...p, status: e.target.value }))} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4" />Save Batch</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-8">
            <DataTable
              label="Training batches"
              loading={loading}
              rows={allBatches}
              rowKey={(r) => r._id}
              emptyTitle="No training batches scheduled yet"
              columns={[{ label: 'Batch' }, { label: 'Course' }, { label: 'Students' }, { label: 'Status' }]}
              renderRow={(r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-semibold text-[#183B35]">{r.batchName}</td>
                  <td className="px-4 py-3 text-[#252925]">{r.courseTitle || '—'}</td>
                  <td className="px-4 py-3 tabular-nums text-[#5D645F]">{r.studentCount ?? 0}</td>
                  <td className="px-4 py-3"><Badge tone={r.status === 'COMPLETED' ? 'emerald' : 'gold'}>{r.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) =>
              handleAddRecord(
                e,
                'PLACEMENT_REPORT',
                {
                  ...reportForm,
                  eligibleCount: Number(reportForm.eligibleCount) || 0,
                  shortlistedCount: Number(reportForm.shortlistedCount) || 0,
                  placedCount: Number(reportForm.placedCount) || 0,
                },
                () => setReportForm({ cycleName: '', eligibleCount: '', shortlistedCount: '', placedCount: '', notes: '' }),
                'Placement report recorded.'
              )
            }
            className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-4"
          >
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Record Placement Report</h2>
            <InputField id="cr-cycle" label="Drive / Cycle Name" required value={reportForm.cycleName} onChange={(e) => setReportForm((p) => ({ ...p, cycleName: e.target.value }))} />
            <div className="grid grid-cols-3 gap-2">
              <InputField id="cr-elig" label="Eligible" type="number" value={reportForm.eligibleCount} onChange={(e) => setReportForm((p) => ({ ...p, eligibleCount: e.target.value }))} />
              <InputField id="cr-short" label="Shortlisted" type="number" value={reportForm.shortlistedCount} onChange={(e) => setReportForm((p) => ({ ...p, shortlistedCount: e.target.value }))} />
              <InputField id="cr-placed" label="Placed" type="number" value={reportForm.placedCount} onChange={(e) => setReportForm((p) => ({ ...p, placedCount: e.target.value }))} />
            </div>
            <TextareaField id="cr-notes" label="Notes" rows={2} value={reportForm.notes} onChange={(e) => setReportForm((p) => ({ ...p, notes: e.target.value }))} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4" />Save Report</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-8">
            <DataTable
              label="Placement reports"
              loading={loading}
              rows={allReports}
              rowKey={(r) => r._id}
              emptyTitle="No placement reports recorded yet"
              columns={[{ label: 'Cycle' }, { label: 'Eligible' }, { label: 'Shortlisted' }, { label: 'Placed' }]}
              renderRow={(r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-semibold text-[#183B35]">{r.cycleName}<p className="text-[0.74rem] font-normal text-[#5D645F]">{r.notes}</p></td>
                  <td className="px-4 py-3 tabular-nums text-[#252925]">{r.eligibleCount ?? 0}</td>
                  <td className="px-4 py-3 tabular-nums text-[#252925]">{r.shortlistedCount ?? 0}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold text-[#183B35]">{r.placedCount ?? 0}</td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'agreements' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) =>
              handleAddRecord(
                e,
                'AGREEMENT',
                agreementForm,
                () => setAgreementForm({ title: '', documentType: 'MoU', status: 'DRAFT', signedDate: '', documentUrl: '' }),
                'Agreement document added.'
              )
            }
            className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-4"
          >
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Add Agreement / MoU</h2>
            <InputField id="ca-title" label="Document Title" required value={agreementForm.title} onChange={(e) => setAgreementForm((p) => ({ ...p, title: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <SelectField id="ca-type" label="Type" options={['MoU', 'Training Agreement', 'Placement Mandate', 'NDA']} value={agreementForm.documentType} onChange={(e) => setAgreementForm((p) => ({ ...p, documentType: e.target.value }))} />
              <SelectField id="ca-status" label="Status" options={['DRAFT', 'SHARED', 'SIGNED', 'EXPIRED']} value={agreementForm.status} onChange={(e) => setAgreementForm((p) => ({ ...p, status: e.target.value }))} />
            </div>
            <InputField id="ca-date" label="Signed Date" type="date" value={agreementForm.signedDate} onChange={(e) => setAgreementForm((p) => ({ ...p, signedDate: e.target.value }))} />
            <InputField id="ca-url" label="Document Link (optional)" placeholder="https://..." value={agreementForm.documentUrl} onChange={(e) => setAgreementForm((p) => ({ ...p, documentUrl: e.target.value }))} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4" />Save Document</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-8">
            <DataTable
              label="Agreements and documents"
              loading={loading}
              rows={allAgreements}
              rowKey={(r) => r._id}
              emptyTitle="No agreements recorded yet"
              columns={[{ label: 'Title' }, { label: 'Type' }, { label: 'Status' }, { label: 'Date' }]}
              renderRow={(r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-semibold text-[#183B35]">
                    {r.documentUrl ? (
                      <a href={r.documentUrl} target="_blank" rel="noopener noreferrer" className="underline">{r.title}</a>
                    ) : r.title}
                  </td>
                  <td className="px-4 py-3 text-[#252925]">{r.documentType}</td>
                  <td className="px-4 py-3"><Badge tone={r.status === 'SIGNED' ? 'emerald' : 'gold'}>{r.status}</Badge></td>
                  <td className="px-4 py-3 text-[#5D645F]">{r.signedDate || '—'}</td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'partnerships' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleRequestPartnership} className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Request Institutional Partnership</h2>
            <TextareaField id="col-scope" label="Proposed Scope & Cohort Details" required rows={4} value={partScope} onChange={(e) => setPartScope(e.target.value)} placeholder="Describe training batches, placement cell collaboration, or MoU goals..." />
            <Button type="submit" className="w-full">Submit Partnership Request</Button>
          </form>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-7">
            <DataTable
              label="College partnerships table"
              loading={loading}
              rows={partnerships}
              rowKey={(p) => p._id}
              emptyTitle="No partnerships submitted yet"
              columns={[{ label: 'Institution' }, { label: 'Scope' }, { label: 'Status' }]}
              renderRow={(p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3.5 font-semibold text-[#183B35]">{p.organizationName}</td>
                  <td className="px-4 py-3.5 text-[#252925]">{p.partnershipScope}</td>
                  <td className="px-4 py-3.5"><Badge tone="emerald">{p.status}</Badge></td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'programs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Available Campus Training Programs</h2>
            <div className="mt-4 space-y-3">
              {programs.courses.map((c) => (
                <div key={c._id} className="rounded-xl border border-[#E5E1D8] bg-[#F7F5EF]/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-[#183B35]">{c.title}</h3>
                    <Badge tone="gold">{c.category}</Badge>
                  </div>
                  <p className="mt-1 text-[0.83rem] text-[#5D645F]">{c.summary}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
            <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Active Placement &amp; Internship Drives</h2>
            <div className="mt-4 space-y-3">
              {programs.openDrives.length === 0 ? (
                <p className="py-6 text-sm text-[#5D645F]">No open drives currently listed.</p>
              ) : (
                programs.openDrives.map((d) => (
                  <div key={d._id} className="rounded-xl border border-[#E5E1D8] bg-[#F7F5EF]/60 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-[#183B35]">{d.title}</h3>
                      <Badge tone="emerald">{d.type}</Badge>
                    </div>
                    <p className="mt-0.5 text-[0.82rem] text-[#7C6330]">{d.companyName}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'payments' && <PortalPaymentsPanel mode="COLLEGE" onPaymentVerified={loadAll} />}

      {tab === 'enquiries' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <form onSubmit={handleCampusEnquiry} className="space-y-4 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="text-[1.05rem] font-semibold text-[#183B35]">Submit Campus Drive / Training Request</h2>
              <SelectField id="ce-int" label="Partnership Interest" options={['Campus Training Program', 'Placement Drive Coordination', 'Internship Tie-Up', 'Industry Connect & Guest Sessions']} value={enqForm.partnershipInterest} onChange={(e) => setEnqForm((p) => ({ ...p, partnershipInterest: e.target.value }))} />
              <InputField id="ce-loc" label="Location" value={enqForm.institutionLocation} onChange={(e) => setEnqForm((p) => ({ ...p, institutionLocation: e.target.value }))} />
              <TextareaField id="ce-msg" label="Request Details" required rows={3} value={enqForm.message} onChange={(e) => setEnqForm((p) => ({ ...p, message: e.target.value }))} />
              <Button type="submit" className="w-full">Send to MMCG Co-Founders</Button>
            </form>

            <form onSubmit={handleSaveMeta} className="space-y-3 rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <h2 className="text-[1.05rem] font-semibold text-[#183B35]">College Profile</h2>
              <InputField id="cm-acc" label="Accreditation / Affiliation" value={metaForm.accreditation} onChange={(e) => setMetaForm((p) => ({ ...p, accreditation: e.target.value }))} />
              <InputField id="cm-str" label="Student Strength" value={metaForm.studentStrength} onChange={(e) => setMetaForm((p) => ({ ...p, studentStrength: e.target.value }))} />
              <InputField id="cm-tpo" label="TPO / Coordinator Name" value={metaForm.tpoName} onChange={(e) => setMetaForm((p) => ({ ...p, tpoName: e.target.value }))} />
              <Button type="submit" variant="secondary" className="w-full">Save Profile</Button>
            </form>
          </div>
          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white lg:col-span-7">
            <DataTable
              label="College enquiries table"
              loading={loading}
              rows={enquiries}
              rowKey={(e) => e._id}
              emptyTitle="No campus requests submitted yet"
              columns={[{ label: 'Reference ID' }, { label: 'Interest' }, { label: 'Status' }]}
              renderRow={(e) => (
                <tr key={e._id}>
                  <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{e.referenceId}</td>
                  <td className="px-4 py-3.5 text-[#252925]">{e.partnershipInterest}</td>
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
