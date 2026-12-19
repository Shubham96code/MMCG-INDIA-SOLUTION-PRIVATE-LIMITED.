import React, { useEffect, useState } from 'react';
import { listUsers, updatePortalUserStatus } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';

export function AdminUsersPage() {
  const [data, setData] = useState({ admins: [], portalUsers: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await listUsers();
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const togglePortalStatus = async (user) => {
    const next = user.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const updated = await updatePortalUserStatus(user._id, next);
    setData((prev) => ({
      ...prev,
      portalUsers: prev.portalUsers.map((u) => (u._id === user._id ? updated : u)),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
          Users &amp; Role Governance
        </h1>
        <p className="text-[0.86rem] text-[#718096]">
          Manage the four founder CRM accounts and registered Student, College, and Industry portal users.
        </p>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <div className="border-b border-[#E8EDF2] px-5 py-4">
          <h2 className="text-[1rem] font-semibold text-[#123B45]">Founder Admin Accounts</h2>
        </div>
        <DataTable
          label="Founder admin accounts table"
          loading={loading}
          rows={data.admins}
          rowKey={(a) => a._id}
          columns={[{ label: 'Name / Email' }, { label: 'Role' }, { label: 'Title' }, { label: 'Status' }]}
          renderRow={(a) => (
            <tr key={a._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#123B45]">{a.fullName}</p>
                <p className="text-[0.76rem] text-[#718096]">{a.email}</p>
              </td>
              <td className="px-4 py-3.5"><Badge tone="blue">{a.role}</Badge></td>
              <td className="px-4 py-3.5 text-[#293638]">{a.title}</td>
              <td className="px-4 py-3.5"><Badge tone={a.isActive ? 'emerald' : 'neutral'}>{a.isActive ? 'Active' : 'Inactive'}</Badge></td>
            </tr>
          )}
        />
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <div className="border-b border-[#E8EDF2] px-5 py-4">
          <h2 className="text-[1rem] font-semibold text-[#123B45]">
            Stakeholder Portal Accounts ({data.portalUsers.length})
          </h2>
        </div>
        <DataTable
          label="Portal accounts table"
          loading={loading}
          rows={data.portalUsers}
          rowKey={(u) => u._id}
          emptyTitle="No portal users registered yet"
          columns={[{ label: 'User' }, { label: 'Portal Role' }, { label: 'Organization' }, { label: 'Status' }, { label: 'Action', className: 'text-right' }]}
          renderRow={(u) => (
            <tr key={u._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#123B45]">{u.fullName}</p>
                <p className="text-[0.76rem] text-[#718096]">{u.email}</p>
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={u.role === 'STUDENT' ? 'blue' : u.role === 'COLLEGE' ? 'emerald' : 'pink'}>
                  {u.role}
                </Badge>
              </td>
              <td className="px-4 py-3.5 text-[#293638]">{u.organizationName || '—'}</td>
              <td className="px-4 py-3.5">
                <Badge tone={u.accountStatus === 'ACTIVE' ? 'emerald' : 'pink'}>{u.accountStatus}</Badge>
              </td>
              <td className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => togglePortalStatus(u)}
                  className="rounded-lg border border-[#E8EDF2] px-3 py-1.5 text-[0.78rem] font-semibold text-[#123B45] hover:bg-[#F7FAFC]"
                >
                  {u.accountStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                </button>
              </td>
            </tr>
          )}
        />
      </div>
    </div>
  );
}
export default AdminUsersPage;
