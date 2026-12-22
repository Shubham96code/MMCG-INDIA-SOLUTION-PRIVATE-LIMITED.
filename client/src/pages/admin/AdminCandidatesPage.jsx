import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, ExternalLink, Search } from 'lucide-react';
import { listCandidates, issueCandidateCertificate, listAdminCourses } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField } from '../../components/ui/FormFields';

export function AdminCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState(null);
  const [certTitle, setCertTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cs, crs] = await Promise.all([listCandidates(), listAdminCourses()]);
      setCandidates(cs || []);
      setCourses(crs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!target || !certTitle.trim()) return;
    await issueCandidateCertificate(target._id, { title: certTitle.trim(), courseId: courseId || null });
    setTarget(null);
    setCertTitle('');
    setCourseId('');
    notify(`Certificate issued to ${target.fullName}.`);
    await loadAll();
  };

  const filtered = candidates.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.fullName || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.organizationName || '').toLowerCase().includes(q) ||
      (c.skills || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Candidate Management
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            View candidate profiles, academic details, training enrollments, job applications, and issue verified certificates.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5D645F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, college, skill..."
            className="h-10 w-full rounded-[10px] border border-[#E5E1D8] bg-white pl-9 pr-3 text-[0.86rem] text-[#252925] focus:border-[#183B35] focus:outline-none"
          />
        </div>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Candidates directory"
          loading={loading}
          rows={filtered}
          rowKey={(c) => c._id}
          emptyTitle="No registered candidates yet"
          columns={[
            { label: 'Candidate' },
            { label: 'Academics' },
            { label: 'Enrollments / Apps' },
            { label: 'Certificates' },
            { label: 'Actions', className: 'text-right' },
          ]}
          renderRow={(c) => (
            <tr key={c._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{c.fullName}</p>
                <p className="text-[0.75rem] text-[#5D645F]">{c.email}</p>
                {c.organizationName && <p className="text-[0.74rem] text-[#7C6330]">{c.organizationName}</p>}
              </td>
              <td className="px-4 py-3.5 text-[0.82rem] text-[#252925]">
                <p>{c.academicInfo?.degree || c.qualification || '—'} {c.academicInfo?.branch ? `· ${c.academicInfo.branch}` : ''}</p>
                <p className="text-[0.74rem] text-[#5D645F]">
                  {c.academicInfo?.graduationYear ? `Class of ${c.academicInfo.graduationYear}` : ''}
                  {c.academicInfo?.cgpaOrPercentage ? ` · ${c.academicInfo.cgpaOrPercentage}` : ''}
                </p>
              </td>
              <td className="px-4 py-3.5 text-[0.82rem]">
                <span className="font-semibold text-[#183B35]">{(c.registrations || []).length}</span> courses &middot;{' '}
                <span className="font-semibold text-[#183B35]">{(c.applications || []).length}</span> apps
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={(c.certificates || []).length > 0 ? 'gold' : 'neutral'}>
                  {(c.certificates || []).length} Issued
                </Badge>
              </td>
              <td className="px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-2">
                  {c.resumeUrl && (
                    <a
                      href={c.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E1D8] px-2.5 text-[0.74rem] font-semibold text-[#183B35] hover:bg-[#F7F5EF]"
                    >
                      Resume <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setTarget(c);
                      setCertTitle(courses[0]?.title || 'MMCG Career Readiness Certificate');
                      setCourseId(courses[0]?._id || '');
                    }}
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Issue Cert
                  </Button>
                </div>
              </td>
            </tr>
          )}
        />
      </div>

      <Modal open={Boolean(target)} onClose={() => setTarget(null)} title={`Issue Certificate — ${target?.fullName || ''}`}>
        <form onSubmit={handleIssue} className="space-y-4">
          {courses.length > 0 && (
            <SelectField
              id="ic-course"
              label="Linked Training Program (optional)"
              options={[{ label: 'Custom Certificate', value: '' }, ...courses.map((c) => ({ label: c.title, value: c._id }))]}
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                const found = courses.find((c) => c._id === e.target.value);
                if (found) setCertTitle(found.title);
              }}
            />
          )}
          <InputField id="ic-title" label="Certificate Title" required value={certTitle} onChange={(e) => setCertTitle(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setTarget(null)}>Cancel</Button>
            <Button type="submit">Issue Verified Certificate</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminCandidatesPage;
