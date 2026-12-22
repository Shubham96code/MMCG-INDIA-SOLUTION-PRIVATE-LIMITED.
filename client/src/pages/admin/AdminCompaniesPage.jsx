import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { listPartnerships, createPartnership, listAdminJobs } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

export function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    organizationName: '', contactPerson: '', officialEmail: '', phone: '', industry: '', location: '', partnershipScope: '', status: 'PROSPECT',
  });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cs, js] = await Promise.all([listPartnerships({ type: 'CORPORATE' }), listAdminJobs()]);
      setCompanies(cs || []);
      setJobs(js || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createPartnership({ ...form, type: 'CORPORATE' });
    setAddOpen(false);
    setForm({ organizationName: '', contactPerson: '', officialEmail: '', phone: '', industry: '', location: '', partnershipScope: '', status: 'PROSPECT' });
    notify('Corporate partner record added.');
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Company &amp; Employer Management
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Track corporate profiles, hiring mandates, recruitment statuses, and partnership records.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Corporate Partner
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
          label="Corporate partners table"
          loading={loading}
          rows={companies}
          rowKey={(c) => c._id}
          emptyTitle="No corporate partners recorded yet"
          columns={[{ label: 'Company' }, { label: 'Contact' }, { label: 'Industry' }, { label: 'Open Mandates' }, { label: 'Status' }]}
          renderRow={(c) => {
            const mandateCount = jobs.filter((j) => (j.companyName || '').toLowerCase() === (c.organizationName || '').toLowerCase() && j.status === 'OPEN').length;
            return (
              <tr key={c._id}>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-[#183B35]">{c.organizationName}</p>
                  <p className="text-[0.74rem] text-[#5D645F]">{c.partnershipScope}</p>
                </td>
                <td className="px-4 py-3.5 text-[0.83rem]">
                  <p className="text-[#252925]">{c.contactPerson}</p>
                  <p className="text-[0.74rem] text-[#5D645F]">{c.officialEmail}</p>
                </td>
                <td className="px-4 py-3.5 text-[#5D645F]">{c.industry || '—'}</td>
                <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">{mandateCount}</td>
                <td className="px-4 py-3.5"><Badge tone={c.status === 'ACTIVE' ? 'emerald' : 'gold'}>{c.status}</Badge></td>
              </tr>
            );
          }}
        />
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Corporate Partner">
        <form onSubmit={handleCreate} className="space-y-4">
          <InputField id="co-org" label="Company Name" required value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="co-cp" label="Contact Person" required value={form.contactPerson} onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))} />
            <InputField id="co-em" label="Official Email" type="email" required value={form.officialEmail} onChange={(e) => setForm((p) => ({ ...p, officialEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="co-ind" label="Industry" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} />
            <SelectField id="co-st" label="Status" options={['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED']} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
          </div>
          <TextareaField id="co-sc" label="Hiring / Partnership Scope" rows={3} value={form.partnershipScope} onChange={(e) => setForm((p) => ({ ...p, partnershipScope: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Save Company</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminCompaniesPage;
