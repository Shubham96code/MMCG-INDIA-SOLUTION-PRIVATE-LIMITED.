import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { listPartnerships, createPartnership, addPartnershipRecord } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

export function AdminCollegesPage() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [recordTarget, setRecordTarget] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    organizationName: '', contactPerson: '', officialEmail: '', phone: '', location: '', partnershipScope: '', status: 'PROSPECT',
  });
  const [recForm, setRecForm] = useState({
    recordType: 'TRAINING_BATCH',
    batchName: '', courseTitle: '', studentCount: '', status: 'PLANNED',
    studentName: '', branch: '', graduationYear: '2026',
    cycleName: '', eligibleCount: '', shortlistedCount: '', placedCount: '',
    title: '', documentType: 'MoU', signedDate: '', documentUrl: '',
  });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const list = await listPartnerships({ type: 'COLLEGE' });
      setColleges(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createPartnership({ ...form, type: 'COLLEGE' });
    setAddOpen(false);
    setForm({ organizationName: '', contactPerson: '', officialEmail: '', phone: '', location: '', partnershipScope: '', status: 'PROSPECT' });
    notify('College partnership created.');
    await loadAll();
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    if (!recordTarget) return;
    let payload = { recordType: recForm.recordType };
    if (recForm.recordType === 'STUDENT_RECORD') {
      payload = { ...payload, studentName: recForm.studentName, branch: recForm.branch, graduationYear: recForm.graduationYear, status: 'ENROLLED' };
    } else if (recForm.recordType === 'TRAINING_BATCH') {
      payload = { ...payload, batchName: recForm.batchName, courseTitle: recForm.courseTitle, studentCount: Number(recForm.studentCount) || 0, status: recForm.status };
    } else if (recForm.recordType === 'PLACEMENT_REPORT') {
      payload = { ...payload, cycleName: recForm.cycleName, eligibleCount: Number(recForm.eligibleCount) || 0, shortlistedCount: Number(recForm.shortlistedCount) || 0, placedCount: Number(recForm.placedCount) || 0 };
    } else {
      payload = { ...payload, title: recForm.title, documentType: recForm.documentType, status: 'SIGNED', signedDate: recForm.signedDate, documentUrl: recForm.documentUrl };
    }
    await addPartnershipRecord(recordTarget._id, payload);
    setRecordTarget(null);
    notify('Institutional record added.');
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            College Management
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Manage college profiles, student records, training batches, placement reports, and agreements/MoUs.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add College Partner
        </Button>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {loading ? (
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">Loading college records...</div>
      ) : colleges.length === 0 ? (
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-10 text-center text-sm text-[#5D645F]">No college partnerships yet.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {colleges.map((c) => (
            <div key={c._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[1.12rem] font-semibold text-[#183B35]">{c.organizationName}</h2>
                    <Badge tone={c.status === 'ACTIVE' ? 'emerald' : 'gold'}>{c.status}</Badge>
                  </div>
                  <p className="mt-1 text-[0.83rem] text-[#5D645F]">
                    {c.contactPerson} · {c.officialEmail} {c.location ? `· ${c.location}` : ''}
                  </p>
                  {c.partnershipScope && <p className="mt-1.5 text-[0.85rem] text-[#252925]">{c.partnershipScope}</p>}
                </div>
                <Button variant="secondary" size="sm" onClick={() => setRecordTarget(c)}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Record / Batch / MoU
                </Button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Student Records', (c.studentRecords || []).length],
                  ['Training Batches', (c.trainingBatches || []).length],
                  ['Placement Reports', (c.placementReports || []).length],
                  ['Agreements / MoUs', (c.agreements || []).length],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl border border-[#E5E1D8] bg-[#F7F5EF] p-3">
                    <p className="text-[0.72rem] font-medium text-[#5D645F]">{label}</p>
                    <p className="tabular-nums mt-1 font-display text-[1.35rem] font-bold text-[#183B35]">{val}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add College Partnership">
        <form onSubmit={handleCreate} className="space-y-4">
          <InputField id="ac-org" label="Institution Name" required value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="ac-cp" label="Contact Person" required value={form.contactPerson} onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))} />
            <InputField id="ac-em" label="Official Email" type="email" required value={form.officialEmail} onChange={(e) => setForm((p) => ({ ...p, officialEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="ac-loc" label="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
            <SelectField id="ac-st" label="Status" options={['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED']} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
          </div>
          <TextareaField id="ac-sc" label="Partnership Scope" rows={3} value={form.partnershipScope} onChange={(e) => setForm((p) => ({ ...p, partnershipScope: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Save College</Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(recordTarget)} onClose={() => setRecordTarget(null)} title={`Add Institutional Record — ${recordTarget?.organizationName || ''}`}>
        <form onSubmit={handleAddRecord} className="space-y-4">
          <SelectField
            id="ar-type"
            label="Record Type"
            options={['TRAINING_BATCH', 'STUDENT_RECORD', 'PLACEMENT_REPORT', 'AGREEMENT']}
            value={recForm.recordType}
            onChange={(e) => setRecForm((p) => ({ ...p, recordType: e.target.value }))}
          />
          {recForm.recordType === 'TRAINING_BATCH' && (
            <>
              <InputField id="ar-bn" label="Batch Name" required value={recForm.batchName} onChange={(e) => setRecForm((p) => ({ ...p, batchName: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <InputField id="ar-bc" label="Course Title" value={recForm.courseTitle} onChange={(e) => setRecForm((p) => ({ ...p, courseTitle: e.target.value }))} />
                <InputField id="ar-bs" label="Student Count" type="number" value={recForm.studentCount} onChange={(e) => setRecForm((p) => ({ ...p, studentCount: e.target.value }))} />
              </div>
            </>
          )}
          {recForm.recordType === 'STUDENT_RECORD' && (
            <>
              <InputField id="ar-sn" label="Student Name" required value={recForm.studentName} onChange={(e) => setRecForm((p) => ({ ...p, studentName: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <InputField id="ar-sb" label="Branch" value={recForm.branch} onChange={(e) => setRecForm((p) => ({ ...p, branch: e.target.value }))} />
                <InputField id="ar-sy" label="Graduation Year" value={recForm.graduationYear} onChange={(e) => setRecForm((p) => ({ ...p, graduationYear: e.target.value }))} />
              </div>
            </>
          )}
          {recForm.recordType === 'PLACEMENT_REPORT' && (
            <>
              <InputField id="ar-cn" label="Drive Cycle Name" required value={recForm.cycleName} onChange={(e) => setRecForm((p) => ({ ...p, cycleName: e.target.value }))} />
              <div className="grid grid-cols-3 gap-2">
                <InputField id="ar-el" label="Eligible" type="number" value={recForm.eligibleCount} onChange={(e) => setRecForm((p) => ({ ...p, eligibleCount: e.target.value }))} />
                <InputField id="ar-sh" label="Shortlisted" type="number" value={recForm.shortlistedCount} onChange={(e) => setRecForm((p) => ({ ...p, shortlistedCount: e.target.value }))} />
                <InputField id="ar-pl" label="Placed" type="number" value={recForm.placedCount} onChange={(e) => setRecForm((p) => ({ ...p, placedCount: e.target.value }))} />
              </div>
            </>
          )}
          {recForm.recordType === 'AGREEMENT' && (
            <>
              <InputField id="ar-at" label="Agreement / MoU Title" required value={recForm.title} onChange={(e) => setRecForm((p) => ({ ...p, title: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <InputField id="ar-ad" label="Signed Date" type="date" value={recForm.signedDate} onChange={(e) => setRecForm((p) => ({ ...p, signedDate: e.target.value }))} />
                <InputField id="ar-au" label="Document Link" placeholder="https://..." value={recForm.documentUrl} onChange={(e) => setRecForm((p) => ({ ...p, documentUrl: e.target.value }))} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRecordTarget(null)}>Cancel</Button>
            <Button type="submit">Save Record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminCollegesPage;
