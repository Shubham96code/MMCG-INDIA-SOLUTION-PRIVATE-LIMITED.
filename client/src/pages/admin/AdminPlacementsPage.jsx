import React, { useEffect, useState } from 'react';
import { Plus, Loader2, Search, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import {
  listAdminJobs,
  createAdminJob,
  updateAdminJob,
  deleteAdminJob,
  listAdminApplications,
  updateAdminApplicationStatus,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const APP_STAGES = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'];

export function AdminPlacementsPage() {
  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [candidateSearch, setCandidateSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [form, setForm] = useState({
    title: '',
    companyName: '',
    type: 'FULL_TIME',
    location: '',
    mode: 'On-site',
    stipendOrCtc: '',
    description: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [j, a] = await Promise.all([listAdminJobs(), listAdminApplications()]);
      setJobs(j || []);
      setApplications(a || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      if (editingJobId) {
        await updateAdminJob(editingJobId, { ...form });
      } else {
        await createAdminJob({ ...form });
      }
      setModalOpen(false);
      setEditingJobId(null);
      setForm({ title: '', companyName: '', type: 'FULL_TIME', location: '', mode: 'On-site', stipendOrCtc: '', description: '' });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save opportunity.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditJob = (job) => {
    setEditingJobId(job._id);
    setForm({
      title: job.title || '',
      companyName: job.companyName || '',
      type: job.type || 'FULL_TIME',
      location: job.location || '',
      mode: job.mode || 'On-site',
      stipendOrCtc: job.stipendOrCtc || '',
      description: job.description || '',
    });
    setModalOpen(true);
  };

  const handleDeleteJob = async (jobId) => {
    await deleteAdminJob(jobId);
    await load();
  };

  const handleStageChange = async (appId, status) => {
    const updated = await updateAdminApplicationStatus(appId, { status });
    setApplications((prev) => prev.map((a) => (a._id === appId ? { ...a, status: updated.status } : a)));
  };

  const filteredApplications = applications.filter((a) => {
    const matchesStage = stageFilter === 'ALL' || a.status === stageFilter;
    const q = candidateSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (a.fullName || '').toLowerCase().includes(q) ||
      (a.email || '').toLowerCase().includes(q) ||
      (a.referenceId || '').toLowerCase().includes(q) ||
      (a.job?.title || a.roleInterest || '').toLowerCase().includes(q);
    return matchesStage && matchesQuery;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
            Placements, Internships &amp; Applications
          </h1>
          <p className="text-[0.86rem] text-[#718096]">
            Publish active mandates and manage candidate hiring stages.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Post Opportunity
        </Button>
      </div>

      <div className="flex gap-2">
        {[
          ['jobs', `Opportunities (${jobs.length})`],
          ['applications', `Applications (${applications.length})`],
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
        {tab === 'jobs' ? (
          <DataTable
            label="Jobs and internships table"
            loading={loading}
            rows={jobs}
            rowKey={(j) => j._id}
            emptyTitle="No job or internship mandates yet"
            columns={[{ label: 'Role / Company' }, { label: 'Type' }, { label: 'Location' }, { label: 'Status' }, { label: 'Actions', className: 'text-right' }]}
            renderRow={(j) => (
              <tr key={j._id} className="hover:bg-[#F7F5EF]/70">
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#183B35]">{j.title}</p>
                  <p className="text-[0.78rem] text-[#5D645F]">{j.companyName}</p>
                </td>
                <td className="px-4 py-3.5"><Badge tone={j.type === 'INTERNSHIP' ? 'ivory' : 'gold'}>{j.type}</Badge></td>
                <td className="px-4 py-3.5 text-[#252925]">{j.location || j.mode}</td>
                <td className="px-4 py-3.5"><Badge tone={j.status === 'OPEN' ? 'emerald' : 'neutral'}>{j.status}</Badge></td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${j.title}`}
                      onClick={() => handleEditJob(j)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#183B35] hover:bg-[#F7F5EF]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${j.title}`}
                      onClick={() => handleDeleteJob(j._id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            )}
          />
        ) : (
          <div>
            <div className="flex flex-col gap-3 border-b border-[#E8EDF2] bg-[#F7FAF9]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  type="search"
                  value={candidateSearch}
                  onChange={(e) => setCandidateSearch(e.target.value)}
                  placeholder="Search candidates by name, email, ref, or role..."
                  aria-label="Search candidates"
                  className="h-9 w-full rounded-[9px] border border-[#E8EDF2] bg-white pl-9 pr-3 text-[0.84rem] text-[#293638] placeholder:text-[#94a3b8] focus:border-[#123B45] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter applications by stage"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="h-9 rounded-[9px] border border-[#E8EDF2] bg-white px-3 text-[0.82rem] font-medium text-[#123B45]"
              >
                <option value="ALL">All Stages ({applications.length})</option>
                {APP_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <DataTable
              label="Job applications table"
              loading={loading}
              rows={filteredApplications}
              rowKey={(a) => a._id}
              emptyTitle="No matching applications found"
              columns={[
                { label: 'Ref / Candidate' },
                { label: 'Role & Qualification' },
                { label: 'Type / Resume' },
                { label: 'Stage' },
              ]}
              renderRow={(a) => (
                <tr key={a._id} className="hover:bg-[#F7FAFC]/70">
                  <td className="px-4 py-3.5">
                    <p className="tabular-nums font-semibold text-[#123B45]">{a.referenceId}</p>
                    <p className="text-[0.78rem] text-[#718096]">
                      {a.fullName} &middot; {a.email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[#293638]">
                      {a.job?.title || a.roleInterest || 'General Profile'}
                    </p>
                    {a.qualification && (
                      <p className="text-[0.74rem] text-[#718096]">{a.qualification}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="blue">{a.type}</Badge>
                      {a.resumeUrl && (
                        <a
                          href={a.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[0.76rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
                        >
                          Resume
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Stage for ${a.referenceId}`}
                      value={a.status}
                      onChange={(e) => handleStageChange(a._id, e.target.value)}
                      className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold text-[#123B45]"
                    >
                      {APP_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              )}
            />
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Post Job / Internship">
        <form onSubmit={handleCreateJob} className="space-y-4">
          {error && <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#b91c1c]">{error}</div>}
          <InputField id="j-title" label="Role Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <InputField id="j-company" label="Company Name" value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SelectField id="j-type" label="Type" options={['FULL_TIME', 'INTERNSHIP', 'CAREER']} value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} />
            <SelectField id="j-mode" label="Work Mode" options={['On-site', 'Hybrid', 'Remote']} value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))} />
            <InputField id="j-loc" label="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
          </div>
          <InputField id="j-ctc" label="Stipend / CTC (optional)" value={form.stipendOrCtc} onChange={(e) => setForm((p) => ({ ...p, stipendOrCtc: e.target.value }))} />
          <TextareaField id="j-desc" label="Description" required rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish Mandate
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminPlacementsPage;
