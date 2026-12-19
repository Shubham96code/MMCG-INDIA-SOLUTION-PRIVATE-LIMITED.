import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Badge } from '../../components/ui/Badge';

const PERMISSION_MATRIX = [
  ['SUPER_ADMIN', 'Full CRM, users, enquiries, training, placements, partnerships, analytics, activity logs'],
  ['TRAINING_MANAGER', 'Training programs, course registrations, student & assigned enquiries, analytics'],
  ['PLACEMENT_MANAGER', 'Job & internship mandates, candidate applications, student/corporate/assigned enquiries'],
  ['OPERATIONS_MANAGER', 'College & corporate partnerships, enquiry assignment, general/college/corporate enquiries'],
];

export function AdminSettingsPage() {
  const { admin } = useAdminAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
          Settings &amp; Permissions
        </h1>
        <p className="text-[0.86rem] text-[#718096]">
          Backend-enforced RBAC configuration for MMCG founder accounts.
        </p>
      </div>

      <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#123B45]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[1.05rem] font-semibold text-[#123B45]">{admin?.fullName}</h2>
            <p className="text-[0.82rem] text-[#718096]">{admin?.email}</p>
          </div>
          <Badge tone="emerald" className="ml-auto">{admin?.role}</Badge>
        </div>
      </div>

      <div className="rounded-[16px] border border-[#E8EDF2] bg-white p-6">
        <h2 className="text-[1rem] font-semibold text-[#123B45]">Role-Based Access Matrix</h2>
        <div className="mt-4 divide-y divide-[#F1F5F9]">
          {PERMISSION_MATRIX.map(([role, scope]) => (
            <div key={role} className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:gap-6">
              <Badge tone={admin?.role === role ? 'emeraldSolid' : 'neutral'} className="w-fit shrink-0">
                {role}
              </Badge>
              <p className="text-[0.86rem] text-[#293638]">{scope}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export default AdminSettingsPage;
