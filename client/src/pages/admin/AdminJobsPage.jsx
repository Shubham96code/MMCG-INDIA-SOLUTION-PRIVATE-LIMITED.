import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, CheckCircle2, Globe, Archive } from 'lucide-react';
import {
  listAdminJobs,
  createAdminJob,
  updateAdminJob,
  deleteAdminJob,
  listPartnerships,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const EMPTY_JOB = {
  title: '',
  company: '',
  companyName: '',
  department: '',
  location: '',
  mode: 'On-site',
  employmentType: 'FULL_TIME',
  experienceRequired: '',
  qualification: '',
  skillsText: '',
  salaryRange: '',
  vacancies: 1,
  description: '',
  applicationDeadline: '',
  status: 'PUBLISHED',
};

export function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [j, c] = await Promise.all([listAdminJobs(), listPartnerships({ type: 'CORPORATE' })]);
      setJobs(j || []);
      setCompanies(c || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_JOB);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditingId(job._id);
    setForm({
      title: job.title || '',
      company: job.company?._id || job.company || '',
      companyName: job.companyName || '',
      department: job.department || '',
      location: job.location || '',
      mode: job.mode || 'On-site',
      employmentType: job.employmentType || job.type || 'FULL_TIME',
      experienceRequired: job.experienceRequired || '',
      qualification: job.qualification || job.eligibility || '',
      skillsText: (job.skills || []).join(', '),
      salaryRange: job.salaryRange || job.stipendOrCtc || '',
      vacancies: job.vacancies || 1,
      description: job.description || '',
      applicationDeadline: job.applicationDeadline ? String(job.applicationDeadline).slice(0, 10) : '',
      status: job.status === 'OPEN' ? 'PUBLISHED' : job.status || 'PUBLISHED',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.companyName.trim() || !form.description.trim()) {
      setError('Job title, company name, and description are required.');
      return;
    }
    const payload = {
      title: form.title.trim(),
      company: form.company || null,
      companyName: form.companyName.trim(),
      department: form.department.trim(),
      location: form.location.trim(),
      mode: form.mode,
      employmentType: form.employmentType,
      experienceRequired: form.experienceRequired.trim(),
      qualification: form.qualification.trim(),
      skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      salaryRange: form.salaryRange.trim(),
      vacancies: Number(form.vacancies) || 1,
      description: form.description.trim(),
      applicationDeadline: form.applicationDeadline || null,
      status: form.status,
    };
    try {
      if (editingId) {
        await updateAdminJob(editingId, payload);
        notify('Job listing updated.');
      } else {
        await createAdminJob(payload);
        notify(payload.status === 'PUBLISHED' ? 'Job published to Find Jobs!' : 'Job saved as draft.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save job listing.');
    }
  };

  const handleQuickStatus = async (job, status) => {
    await updateAdminJob(job._id, { status });
    notify(`Job "${job.title}" marked ${status}.`);
    await load();
  };

  const handleDelete = async (jobId) => {
    await deleteAdminJob(jobId);
    notify('Job deleted.');
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Job Management (14-Field Mandates)
          </h1>
          <p className="text-[0.86rem] text-[#5D645F]">
            Published jobs appear automatically on the public Find Jobs board.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create Job Listing
        </Button>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Job mandates table"
          loading={loading}
          rows={jobs}
          rowKey={(j) => j._id}
          emptyTitle="No job listings created yet"
          columns={[
            { label: 'Role / Company / Dept' },
            { label: 'Location & Mode' },
            { label: 'Type & Salary' },
            { label: 'Vacancies' },
            { label: 'Status' },
            { label: 'Actions', className: 'text-right' },
          ]}
          renderRow={(j) => {
            const isLive = j.status === 'PUBLISHED' || j.status === 'OPEN';
            return (
              <tr key={j._id} className="hover:bg-[#F7F5EF]/60">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#183B35]">{j.title}</p>
                  <p className="text-[0.76rem] text-[#5D645F]">{j.companyName}{j.department ? ` · ${j.department}` : ''}</p>
                </td>
                <td className="px-4 py-3.5 text-[0.83rem]">
                  <p className="text-[#252925]">{j.location || '—'}</p>
                  <p className="text-[0.74rem] text-[#5D645F]">{j.mode}</p>
                </td>
                <td className="px-4 py-3.5 text-[0.83rem]">
                  <p className="font-medium text-[#183B35]">{(j.employmentType || j.type || 'FULL_TIME').replace(/_/g, ' ')}</p>
                  <p className="text-[0.74rem] text-[#5D645F]">{j.salaryRange || j.stipendOrCtc || '—'}</p>
                </td>
                <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{j.vacancies || 1}</td>
                <td className="px-4 py-3.5">
                  <Badge tone={isLive ? 'emerald' : j.status === 'DRAFT' ? 'gold' : 'neutral'}>{j.status}</Badge>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {!isLive ? (
                      <Button size="sm" variant="secondary" onClick={() => handleQuickStatus(j, 'PUBLISHED')} title="Publish">
                        <Globe className="h-3.5 w-3.5" />
                        Publish
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => handleQuickStatus(j, 'CLOSED')} title="Close">
                        <Archive className="h-3.5 w-3.5" />
                        Close
                      </Button>
                    )}
                    <button type="button" onClick={() => openEdit(j)} aria-label={`Edit ${j.title}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#183B35] hover:bg-[#F7F5EF]">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDelete(j._id)} aria-label={`Delete ${j.title}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F] hover:text-[#b91c1c]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          }}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Job Listing' : 'Create 14-Field Job Listing'} maxWidth="max-w-3xl">
        <form onSubmit={handleSave} className="space-y-3.5">
          {error && <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">{error}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="aj-title" label="1. Job Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            <div>
              <InputField id="aj-compname" label="2. Company Name" required value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
              {companies.length > 0 && (
                <select
                  aria-label="Pick existing company"
                  value={form.company}
                  onChange={(e) => {
                    const comp = companies.find((c) => c._id === e.target.value);
                    setForm((p) => ({ ...p, company: e.target.value, companyName: comp ? comp.organizationName : p.companyName }));
                  }}
                  className="mt-1 h-8 w-full rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-2 text-xs"
                >
                  <option value="">Link to saved company (optional)...</option>
                  {companies.map((c) => <option key={c._id} value={c._id}>{c.organizationName}</option>)}
                </select>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InputField id="aj-dept" label="3. Department" value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
            <InputField id="aj-loc" label="4. Job Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
            <SelectField id="aj-mode" label="5. Work Mode" options={['On-site', 'Hybrid', 'Remote']} value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SelectField id="aj-emp" label="6. Employment Type" options={['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']} value={form.employmentType} onChange={(e) => setForm((p) => ({ ...p, employmentType: e.target.value }))} />
            <InputField id="aj-exp" label="7. Experience Required" placeholder="e.g., 2–4 years" value={form.experienceRequired} onChange={(e) => setForm((p) => ({ ...p, experienceRequired: e.target.value }))} />
            <InputField id="aj-qual" label="8. Qualification" placeholder="B.Tech / MBA / Any" value={form.qualification} onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InputField id="aj-sal" label="10. Salary Range" placeholder="₹8 – 14 LPA" value={form.salaryRange} onChange={(e) => setForm((p) => ({ ...p, salaryRange: e.target.value }))} />
            <InputField id="aj-vac" label="11. Vacancies" type="number" min="1" value={form.vacancies} onChange={(e) => setForm((p) => ({ ...p, vacancies: e.target.value }))} />
            <InputField id="aj-dead" label="13. Application Deadline" type="date" value={form.applicationDeadline} onChange={(e) => setForm((p) => ({ ...p, applicationDeadline: e.target.value }))} />
          </div>
          <InputField id="aj-sk" label="9. Skills (comma separated)" placeholder="React, Node.js, PostgreSQL" value={form.skillsText} onChange={(e) => setForm((p) => ({ ...p, skillsText: e.target.value }))} />
          <TextareaField id="aj-desc" label="12. Job Description" required rows={4} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-end">
            <SelectField id="aj-st" label="14. Job Status" options={['DRAFT', 'PUBLISHED', 'CLOSED']} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit">{editingId ? 'Save Changes' : 'Save Job Listing'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminJobsPage;
