import React, { useEffect, useState } from 'react';
import { listActivityLogs } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';

export function AdminActivityPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listActivityLogs({ limit: 50 })
      .then((res) => setLogs(res.logs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
          Activity &amp; Audit Logs
        </h1>
        <p className="text-[0.86rem] text-[#718096]">
          Chronological record of enquiries, assignments, status changes, and portal actions.
        </p>
      </div>
      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <DataTable
          label="Activity logs table"
          loading={loading}
          rows={logs}
          rowKey={(l) => l._id}
          emptyTitle="No audit logs recorded yet"
          columns={[{ label: 'Action' }, { label: 'Summary' }, { label: 'Actor' }, { label: 'Timestamp' }]}
          renderRow={(l) => (
            <tr key={l._id}>
              <td className="px-4 py-3.5"><Badge tone="neutral">{l.action}</Badge></td>
              <td className="px-4 py-3.5 text-[#293638]">{l.summary}</td>
              <td className="px-4 py-3.5 text-[0.8rem] text-[#718096]">
                {l.actorName} ({l.actorRole})
              </td>
              <td className="px-4 py-3.5 tabular-nums text-[0.78rem] text-[#718096]">
                {new Date(l.createdAt).toLocaleString()}
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
}
export default AdminActivityPage;
