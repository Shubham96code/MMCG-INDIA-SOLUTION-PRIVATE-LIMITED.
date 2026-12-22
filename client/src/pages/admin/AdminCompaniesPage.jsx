import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Eye, UserPlus } from 'lucide-react';
import {
  listPartnerships,
  createPartnership,
  getCompanySummary,
  addCompanyContact,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

export function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailTab, setDetailTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', designation: '', email: '', phone: '' });
  const [form, setForm] = useState({
    organizationName: '', contactPerson: '', officialEmail: '', phone: '', industry: '', location: '', website: '', companySize: '', partnershipScope: '', status: 'ACTIVE',
  });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const cs = await listPartnerships({ type: 'CORPORATE' });
      setCompanies(cs || []);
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
    setForm({ organizationName: '', contactPerson: '', officialEmail: '', phone: '', industry: '', location: '', website: '', companySize: '', partnershipScope: '', status: 'ACTIVE' });
    notify('Company profile added.');
    await loadAll();
  };

  const openDetail = async (id) => {
    const summary = await getCompanySummary(id);
    setDetail(summary);
    setDetailTab('overview');
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!detail?.company?._id || !contactForm.name.trim()) return;
    await addCompanyContact(detail.company._id, contactForm);
    setContactForm({ name: '', designation: '', email: '', phone: '' });
    const updated = await getCompanySummary(detail.company._id);
    setDetail(updated);
    notify('Contact added.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Company &amp; Employer Management
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Company profiles, HR contacts, recruitment agreements, job mandates, hiring history, invoices, and payment history.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Company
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
          label="Companies table"
          loading={loading}
          rows={companies}
          rowKey={(c) => c._id}
          emptyTitle="No companies added yet"
          columns={[
            { label: 'Company' },
            { label: 'Primary Contact' },
            { label: 'Industry' },
            { label: 'Location' },
            { label: 'Status' },
            { label: 'Profile', className: 'text-right' },
          ]}
          renderRow={(c) => (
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
              <td className="px-4 py-3.5 text-[#5D645F]">{c.location || '—'}</td>
              <td className="px-4 py-3.5"><Badge tone={c.status === 'ACTIVE' ? 'emerald' : 'gold'}>{c.status}</Badge></td>
              <td className="px-4 py-3.5 text-right">
                <Button size="sm" variant="secondary" onClick={() => openDetail(c._id)}>
                  <Eye className="h-3.5 w-3.5" />
                  360° View
                </Button>
              </td>
            </tr>
          )}
        />
      </div>

      {/* Add Company Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Hiring Company">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <InputField id="co-org" label="Company Name" required value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="co-cp" label="Primary Contact" required value={form.contactPerson} onChange={(e) => setForm((p) => ({ ...p, contactPerson: e.target.value }))} />
            <InputField id="co-em" label="Official Email" type="email" required value={form.officialEmail} onChange={(e) => setForm((p) => ({ ...p, officialEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="co-ph" label="Phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            <InputField id="co-ind" label="Industry" value={form.industry} onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="co-loc" label="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
            <SelectField id="co-st" label="Status" options={['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED']} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} />
          </div>
          <TextareaField id="co-sc" label="Hiring Scope / Notes" rows={2} value={form.partnershipScope} onChange={(e) => setForm((p) => ({ ...p, partnershipScope: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Save Company</Button>
          </div>
        </form>
      </Modal>

      {/* Company 360 Detail Modal */}
      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.company?.organizationName || 'Company Profile'} maxWidth="max-w-3xl">
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['overview', 'contacts', 'jobs', 'agreements', 'placements', 'billing'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDetailTab(t)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${detailTab === t ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#5D645F]'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F5EF] p-4 text-sm sm:grid-cols-3">
                <div><p className="text-xs text-[#5D645F]">Jobs</p><p className="font-bold text-[#183B35]">{detail.jobs?.length || 0}</p></div>
                <div><p className="text-xs text-[#5D645F]">Agreements</p><p className="font-bold text-[#183B35]">{detail.agreements?.length || 0}</p></div>
                <div><p className="text-xs text-[#5D645F]">Placements</p><p className="font-bold text-[#183B35]">{detail.placements?.length || 0}</p></div>
                <div><p className="text-xs text-[#5D645F]">Invoices</p><p className="font-bold text-[#183B35]">{detail.invoices?.length || 0}</p></div>
                <div><p className="text-xs text-[#5D645F]">Payments</p><p className="font-bold text-[#183B35]">{detail.payments?.length || 0}</p></div>
                <div><p className="text-xs text-[#5D645F]">Enquiries</p><p className="font-bold text-[#183B35]">{detail.enquiries?.length || 0}</p></div>
              </div>
            )}

            {detailTab === 'contacts' && (
              <div className="space-y-3">
                {(detail.company.contacts || []).map((cnt, i) => (
                  <div key={cnt._id || i} className="rounded-xl bg-[#F7F5EF] p-3 text-sm">
                    <p className="font-semibold text-[#183B35]">{cnt.name} {cnt.designation ? `— ${cnt.designation}` : ''}</p>
                    <p className="text-xs text-[#5D645F]">{cnt.email} {cnt.phone ? `· ${cnt.phone}` : ''}</p>
                  </div>
                ))}
                <form onSubmit={handleAddContact} className="grid grid-cols-2 gap-2 border-t border-[#EFECE4] pt-3">
                  <InputField id="cc-n" label="Name" required value={contactForm.name} onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))} />
                  <InputField id="cc-d" label="Designation" value={contactForm.designation} onChange={(e) => setContactForm((p) => ({ ...p, designation: e.target.value }))} />
                  <InputField id="cc-e" label="Email" type="email" value={contactForm.email} onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))} />
                  <InputField id="cc-p" label="Phone" value={contactForm.phone} onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))} />
                  <div className="col-span-2 flex justify-end"><Button size="sm" type="submit"><UserPlus className="h-3.5 w-3.5" />Add Contact</Button></div>
                </form>
              </div>
            )}

            {detailTab === 'jobs' && (
              <div className="space-y-2">{(detail.jobs || []).length === 0 ? <p className="text-sm text-[#5D645F]">No job mandates yet.</p> : detail.jobs.map((j) => <div key={j._id} className="flex justify-between rounded-xl bg-[#F7F5EF] p-3 text-sm"><span className="font-medium text-[#183B35]">{j.title}</span><Badge tone="emerald">{j.status}</Badge></div>)}</div>
            )}

            {detailTab === 'agreements' && (
              <div className="space-y-2">{(detail.agreements || []).length === 0 ? <p className="text-sm text-[#5D645F]">No agreements yet.</p> : detail.agreements.map((a) => <div key={a._id} className="flex justify-between rounded-xl bg-[#F7F5EF] p-3 text-sm"><span><strong className="text-[#183B35]">{a.title}</strong> ({a.feeType === 'FIXED' ? `₹${a.fixedFeeAmount}` : `${a.percentageRate}%`})</span><Badge tone="gold">{a.status}</Badge></div>)}</div>
            )}

            {detailTab === 'placements' && (
              <div className="space-y-2">{(detail.placements || []).length === 0 ? <p className="text-sm text-[#5D645F]">No hiring history recorded yet.</p> : detail.placements.map((p) => <div key={p._id} className="flex justify-between rounded-xl bg-[#F7F5EF] p-3 text-sm"><span><strong className="text-[#183B35]">{p.candidateName}</strong> — {p.jobTitle}</span><Badge tone="emerald">{p.placementStatus}</Badge></div>)}</div>
            )}

            {detailTab === 'billing' && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase text-[#7C6330]">Invoices</p>
                {(detail.invoices || []).length === 0 ? <p className="text-sm text-[#5D645F]">No invoices issued.</p> : detail.invoices.map((i) => <div key={i._id} className="flex justify-between rounded-xl bg-[#F7F5EF] p-3 text-sm"><span>{i.invoiceNumber} — ₹{Number(i.paidAmount || 0).toLocaleString('en-IN')} / ₹{Number(i.totalAmount).toLocaleString('en-IN')}</span><Badge tone={i.status === 'PAID' ? 'emerald' : 'gold'}>{i.status}</Badge></div>)}
                <p className="text-xs font-bold uppercase text-[#7C6330] pt-2">Payments</p>
                {(detail.payments || []).length === 0 ? <p className="text-sm text-[#5D645F]">No payments received.</p> : detail.payments.map((o) => <div key={o._id} className="flex justify-between rounded-xl border border-[#E5E1D8] p-3 text-sm"><span>{o.receiptNumber} ({o.gateway})</span><span className="font-bold text-[#183B35]">₹{Number(o.amount).toLocaleString('en-IN')}</span></div>)}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
export default AdminCompaniesPage;
