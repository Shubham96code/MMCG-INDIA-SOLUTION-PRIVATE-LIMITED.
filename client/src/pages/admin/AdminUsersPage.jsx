import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { listUsers, updatePortalUserStatus } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { DataTable } from '../../components/ui/DataTable';

export function AdminUsersPage() {
  const [data, setData] = useState({ admins: [], portalUsers: [] });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');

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

  const normalizePortalRole = (role) => {
    if (role === 'STUDENT' || role === 'CANDIDATE') return 'CANDIDATE';
    if (role === 'INDUSTRY' || role === 'EMPLOYER' || role === 'COLLEGE') return 'EMPLOYER';
    return role;
  };

  const filteredPortalUsers = data.portalUsers.filter((u) => {
    const normalizedRole = normalizePortalRole(u.role);
    const matchesRole = roleFilter === 'ALL' || normalizedRole === roleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.organizationName || '').toLowerCase().includes(q) ||
      (u.qualification || '').toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
          Users &amp; Role Governance
        </h1>
        <p className="text-[0.86rem] text-[#5D645F]">
          Manage the four equal founder SUPER_ADMIN accounts and registered Candidate and Employer portal users.
        </p>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <div className="border-b border-[#E5E1D8] px-5 py-4">
          <h2 className="text-[1rem] font-semibold text-[#183B35]">
            Four Founder Accounts (Equal SUPER_ADMIN Permissions)
          </h2>
          <p className="text-[0.78rem] text-[#5D645F]">
            Zero hierarchy — every founder holds identical full platform authority with independent login sessions and individual audit attribution.
          </p>
        </div>
        <DataTable
          label="Founder admin accounts table"
          loading={loading}
          rows={data.admins}
          rowKey={(a) => a._id}
          columns={[{ label: 'Name / Email' }, { label: 'Role' }, { label: 'Authority' }, { label: 'Status' }]}
          renderRow={(a) => (
            <tr key={a._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{a.fullName}</p>
                <p className="text-[0.76rem] text-[#5D645F]">{a.email}</p>
              </td>
              <td className="px-4 py-3.5"><Badge tone="gold">{a.role}</Badge></td>
              <td className="px-4 py-3.5 text-[#252925]">{a.title || 'Co-Founder & Super Admin'} · Equal Full Access</td>
              <td className="px-4 py-3.5"><Badge tone={a.isActive ? 'emerald' : 'neutral'}>{a.isActive ? 'Active' : 'Inactive'}</Badge></td>
            </tr>
          )}
        />
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <div className="flex flex-col gap-3 border-b border-[#E8EDF2] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-[1rem] font-semibold text-[#123B45]">
            Stakeholder Portal Accounts ({filteredPortalUsers.length} / {data.portalUsers.length})
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94a3b8]" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users or org..."
                aria-label="Search portal accounts"
                className="h-9 w-full rounded-[9px] border border-[#E8EDF2] bg-[#F7FAF9] pl-8 pr-3 text-[0.82rem] text-[#293638] placeholder:text-[#94a3b8] focus:border-[#123B45] focus:bg-white focus:outline-none sm:w-56"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'CANDIDATE', 'EMPLOYER'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`min-h-[34px] rounded-full border px-3 text-[0.74rem] font-semibold transition-colors ${
                    roleFilter === role
                      ? 'border-[#183B35] bg-[#183B35] text-white'
                      : 'border-[#E5E1D8] bg-white text-[#5D645F] hover:text-[#183B35]'
                  }`}
                >
                  {role === 'ALL' ? 'All' : role}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DataTable
          label="Portal accounts table"
          loading={loading}
          rows={filteredPortalUsers}
          rowKey={(u) => u._id}
          emptyTitle="No matching portal users found"
          columns={[
            { label: 'User' },
            { label: 'Portal Role' },
            { label: 'Organization & Profile' },
            { label: 'Status' },
            { label: 'Action', className: 'text-right' },
          ]}
          renderRow={(u) => (
            <tr key={u._id} className="hover:bg-[#F7FAFC]/70">
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#123B45]">{u.fullName}</p>
                <p className="text-[0.76rem] text-[#718096]">{u.email}</p>
              </td>
              <td className="px-4 py-3.5">
                {(() => {
                  const normalized = normalizePortalRole(u.role);
                  return (
                    <Badge tone={normalized === 'CANDIDATE' ? 'emerald' : 'gold'}>
                      {normalized}
                    </Badge>
                  );
                })()}
              </td>
              <td className="px-4 py-3.5 text-[#293638]">
                <p>{u.organizationName || '—'}</p>
                {(u.qualification || (Array.isArray(u.skills) && u.skills.length > 0)) && (
                  <p className="text-[0.74rem] text-[#718096]">
                    {u.qualification ? u.qualification : ''}
                    {u.qualification && Array.isArray(u.skills) && u.skills.length > 0 ? ' · ' : ''}
                    {Array.isArray(u.skills) && u.skills.length > 0
                      ? `${u.skills.length} skill${u.skills.length === 1 ? '' : 's'}`
                      : ''}
                  </p>
                )}
              </td>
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
