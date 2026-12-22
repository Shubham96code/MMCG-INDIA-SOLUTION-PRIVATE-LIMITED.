import React, { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { listCandidates, getCandidateResume } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';

export function AdminCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    listCandidates()
      .then((c) => setCandidates(c || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadResume = async (c) => {
    const res = await getCandidateResume(c._id);
    if (res.resumeFile?.data) {
      const a = document.createElement('a');
      a.href = `data:${res.resumeFile.mimeType};base64,${res.resumeFile.data}`;
      a.download = res.resumeFile.fileName || 'resume.pdf';
      a.click();
    } else if (res.resumeUrl) {
      window.open(res.resumeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const filtered = candidates.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${c.fullName} ${c.email} ${c.location} ${c.headline || ''} ${(c.skills || []).join(' ')}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Candidate Directory
        </h1>
        <p className="text-[0.86rem] text-[#5D645F]">
          Protected candidate profiles, skills, experience, applications, and resume downloads. Candidates never pay.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5D645F]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search candidate, skill, or city..." className="h-10 w-full rounded-[10px] border border-[#E5E1D8] bg-white pl-9 pr-3 text-sm focus:border-[#183B35] focus:outline-none" />
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Candidates directory"
          loading={loading}
          rows={filtered}
          rowKey={(c) => c._id}
          emptyTitle="No candidates registered yet"
          columns={[
            { label: 'Candidate' },
            { label: 'Experience & Skills' },
            { label: 'Applications' },
            { label: 'Placements' },
            { label: 'Resume', className: 'text-right' },
          ]}
          renderRow={(c) => (
            <tr key={c._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{c.fullName}</p>
                <p className="text-[0.74rem] text-[#5D645F]">{c.email} · {c.location || '—'}</p>
              </td>
              <td className="px-4 py-3.5 text-[0.82rem]">
                <p className="text-[#252925]">{c.totalExperience || '—'} {c.headline ? `· ${c.headline}` : ''}</p>
                <p className="text-[0.72rem] text-[#5D645F]">{(c.skills || []).slice(0, 5).join(', ') || 'No skills added'}</p>
              </td>
              <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{c.applications?.length || 0}</td>
              <td className="px-4 py-3.5">
                <Badge tone={(c.placements || []).some((p) => p.placementStatus === 'VERIFIED_PLACED') ? 'emerald' : 'ivory'}>
                  {(c.placements || []).filter((p) => p.placementStatus === 'VERIFIED_PLACED').length} Verified
                </Badge>
              </td>
              <td className="px-4 py-3.5 text-right">
                {c.resumeFile?.fileName || c.resumeUrl ? (
                  <Button size="sm" variant="secondary" onClick={() => handleDownloadResume(c)}>
                    <Download className="h-3.5 w-3.5" />
                    Resume
                  </Button>
                ) : (
                  <span className="text-xs text-[#5D645F]">None</span>
                )}
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
}
export default AdminCandidatesPage;
