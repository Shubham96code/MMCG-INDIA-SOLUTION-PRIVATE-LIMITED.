import React, { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import {
  listAdminCourses,
  createAdminCourse,
  listRegistrations,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

export function AdminTrainingPage() {
  const [tab, setTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Technical',
    programType: 'TRAINING_PROGRAM',
    feeAmount: '0',
    format: 'Campus / Cohort-Based',
    eligibility: '',
    summary: '',
    skillsText: '',
  });
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [c, r] = await Promise.all([listAdminCourses(), listRegistrations()]);
      setCourses(c || []);
      setRegistrations(r || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) {
      setError('Course title and summary are required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await createAdminCourse({
        title: form.title.trim(),
        category: form.category,
        programType: form.programType,
        feeAmount: Number(form.feeAmount) || 0,
        format: form.format.trim(),
        eligibility: form.eligibility.trim(),
        summary: form.summary.trim(),
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setModalOpen(false);
      setForm({ title: '', category: 'Technical', programType: 'TRAINING_PROGRAM', feeAmount: '0', format: 'Campus / Cohort-Based', eligibility: '', summary: '', skillsText: '' });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to create course.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
            Training Programs &amp; Registrations
          </h1>
          <p className="text-[0.86rem] text-[#718096]">
            Manage active training tracks and student enrollments.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Course
        </Button>
      </div>

      <div className="flex gap-2">
        {[
          ['courses', `Courses (${courses.length})`],
          ['registrations', `Registrations (${registrations.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[38px] rounded-full border px-4 text-[0.82rem] font-semibold transition-colors ${
              tab === key
                ? 'border-[#123B45] bg-[#123B45] text-white'
                : 'border-[#E8EDF2] bg-white text-[#718096] hover:text-[#123B45]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        {tab === 'courses' ? (
          <DataTable
            label="Training courses table"
            loading={loading}
            rows={courses}
            rowKey={(c) => c._id}
            emptyTitle="No training courses yet"
            columns={[{ label: 'Course' }, { label: 'Category / Type' }, { label: 'Fee (INR)' }, { label: 'Status' }]}
            renderRow={(c) => (
              <tr key={c._id} className="hover:bg-[#F7F5EF]/70">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#183B35]">{c.title}</p>
                  <p className="line-clamp-1 text-[0.78rem] text-[#5D645F]">{c.summary}</p>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="gold">{c.category}</Badge>
                    {c.programType && <Badge tone="ivory">{c.programType.replace(/_/g, ' ')}</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">
                  {c.feeAmount > 0 ? `₹${Number(c.feeAmount).toLocaleString('en-IN')}` : 'Free'}
                </td>
                <td className="px-4 py-3.5">
                  <Badge tone={c.isActive ? 'emerald' : 'neutral'}>
                    {c.isActive ? 'Active' : 'Archived'}
                  </Badge>
                </td>
              </tr>
            )}
          />
        ) : (
          <DataTable
            label="Student training registrations table"
            loading={loading}
            rows={registrations}
            rowKey={(r) => r._id}
            emptyTitle="No student registrations yet"
            columns={[{ label: 'Ref / Student' }, { label: 'Course' }, { label: 'College' }, { label: 'Status' }]}
            renderRow={(r) => (
              <tr key={r._id} className="hover:bg-[#F7FAFC]/70">
                <td className="px-4 py-3.5">
                  <p className="tabular-nums font-semibold text-[#123B45]">{r.referenceId}</p>
                  <p className="text-[0.78rem] text-[#718096]">{r.fullName} &middot; {r.email}</p>
                </td>
                <td className="px-4 py-3.5 font-medium text-[#293638]">{r.course?.title || '—'}</td>
                <td className="px-4 py-3.5 text-[#718096]">{r.collegeName || '—'}</td>
                <td className="px-4 py-3.5"><Badge tone="emerald">{r.status}</Badge></td>
              </tr>
            )}
          />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Training Course">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#b91c1c]">{error}</div>}
          <InputField id="c-title" label="Course Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField id="c-cat" label="Category" required options={['Technical', 'Aptitude', 'Communication', 'Custom']} value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
            <SelectField id="c-type" label="Program Type" options={['TRAINING_PROGRAM', 'COURSE_ENROLLMENT', 'WORKSHOP', 'CERTIFICATION']} value={form.programType} onChange={(e) => setForm((p) => ({ ...p, programType: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InputField id="c-fee" label="Fee Amount (INR, 0 = Free)" type="number" value={form.feeAmount} onChange={(e) => setForm((p) => ({ ...p, feeAmount: e.target.value }))} />
            <InputField id="c-fmt" label="Format" value={form.format} onChange={(e) => setForm((p) => ({ ...p, format: e.target.value }))} />
          </div>
          <InputField id="c-elig" label="Eligibility" value={form.eligibility} onChange={(e) => setForm((p) => ({ ...p, eligibility: e.target.value }))} />
          <InputField id="c-skills" label="Skills (comma-separated)" placeholder="React, Node.js, SQL" value={form.skillsText} onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))} />
          <TextareaField id="c-sum" label="Program Summary" required rows={3} value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Course
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminTrainingPage;
