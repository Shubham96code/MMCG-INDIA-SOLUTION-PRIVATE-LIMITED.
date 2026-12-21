import React, { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import {
  listPartnerships,
  createPartnership,
  updatePartnership,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const P_STATUSES = ['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED'];

export function AdminPartnershipsPage() {
  const [partnerships, setPartnerships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: 'COLLEGE',
    organizationName: '',
    contactPerson: '',
    officialEmail: '',
    phone: '',
    location: '',
    partnershipScope: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const list = await listPartnerships();
      setPartnerships(list || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.organizationName.trim() || !form.contactPerson.trim() || !form.officialEmail.trim()) {
      setError('Organization name, contact person, and email are required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await createPartnership(form);
      setModalOpen(false);
      setForm({ type: 'COLLEGE', organizationName: '', contactPerson: '', officialEmail: '', phone: '', location: '', partnershipScope: '' });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to add partnership.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    const updated = await updatePartnership(id, { status });
    setPartnerships((list) => list.map((p) => (p._id === id ? updated : p)));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#123B45]">
            College &amp; Corporate Partnerships
          </h1>
          <p className="text-[0.86rem] text-[#718096]">
            Maintain institutional and corporate partner relationships.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Partnership
        </Button>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E8EDF2] bg-white shadow-[0_1px_2px_rgba(18,59,69,0.03)]">
        <DataTable
          label="Partnerships table"
          loading={loading}
          rows={partnerships}
          rowKey={(p) => p._id}
          emptyTitle="No partnerships recorded yet"
          columns={[{ label: 'Organization' }, { label: 'Type' }, { label: 'Contact' }, { label: 'Status' }]}
          renderRow={(p) => (
            <tr key={p._id} className="hover:bg-[#F7FAFC]/70">
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#123B45]">{p.organizationName}</p>
                <p className="text-[0.76rem] text-[#718096]">{p.location || p.industry || '—'}</p>
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={p.type === 'COLLEGE' ? 'emerald' : 'pink'}>{p.type}</Badge>
              </td>
              <td className="px-4 py-3.5">
                <p className="text-[#293638]">{p.contactPerson}</p>
                <p className="text-[0.75rem] text-[#718096]">{p.officialEmail}</p>
              </td>
              <td className="px-4 py-3.5">
                <select
                  aria-label={`Status for ${p.organizationName}`}
                  value={p.status}
                  onChange={(e) => handleStatusChange(p._id, e.target.value)}
                  className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold text-[#123B45]"
                >
                  {P_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          )}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Partnership Record">
        <form onSubmit={handleCreate} className="space-y-4">
          {error && <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#b91c1c]">{error}</div>}
          <SelectField id="p-type" label="Partner Type" required options={['COLLEGE', 'CORPORATE']} value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} />
          <InputField id="p-org" label="Organization Name" required value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InputField id="p-person" label="Contact Person" required value={form.contactPerson} onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))} />
            <InputField id="p-email" label="Official Email" type="email" required value={form.officialEmail} onChange={(e) => setForm((p) => ({ ...p, officialEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InputField id="p-phone" label="Phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            <InputField id="p-loc" label="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
          </div>
          <TextareaField id="p-scope" label="Partnership Scope" rows={3} value={form.partnershipScope} onChange={(e) => setForm((p) => ({ ...p, partnershipScope: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Partnership
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminPartnershipsPage;
