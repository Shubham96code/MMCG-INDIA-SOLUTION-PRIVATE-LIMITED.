import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, FileText, Plus } from 'lucide-react';
import {
  listAdminPlacements,
  createAdminPlacement,
  updateAdminPlacement,
  generatePlacementInvoice,
  listAdminAgreements,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const STATUSES = ['OFFER_ACCEPTED', 'JOINING_CONFIRMED', 'VERIFIED_PLACED', 'JOINING_DELAYED', 'DROPPED_OUT'];

export function AdminPlacementsPage() {
  const [placements, setPlacements] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    candidateName: '',
    candidateEmail: '',
    companyName: '',
    jobTitle: '',
    agreement: '',
    offeredAnnualCtc: '',
    recruitmentFee: '',
    joiningDate: '',
    placementStatus: 'OFFER_ACCEPTED',
    notes: '',
  });

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([listAdminPlacements(), listAdminAgreements()]);
      setPlacements(p || []);
      setAgreements(a || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const verifiedCount = placements.filter((p) => p.placementStatus === 'VERIFIED_PLACED').length;
  const totalAgreedFees = placements.reduce((s, p) => s + Number(p.recruitmentFee || 0), 0);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createAdminPlacement({
        ...form,
        agreement: form.agreement || null,
        offeredAnnualCtc: form.offeredAnnualCtc ? Number(form.offeredAnnualCtc) : null,
        recruitmentFee: form.recruitmentFee ? Number(form.recruitmentFee) : 0,
        joiningDate: form.joiningDate || null,
      });
      setModalOpen(false);
      setForm({ candidateName: '', candidateEmail: '', companyName: '', jobTitle: '', agreement: '', offeredAnnualCtc: '', recruitmentFee: '', joiningDate: '', placementStatus: 'OFFER_ACCEPTED', notes: '' });
      notify('Placement record created.');
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save placement.');
    }
  };

  const handleStatusChange = async (id, placementStatus) => {
    await updateAdminPlacement(id, { placementStatus });
    notify(`Placement marked ${placementStatus.replace(/_/g, ' ')}.`);
    await load();
  };

  const handleInvoice = async (p) => {
    setError('');
    try {
      const res = await generatePlacementInvoice(p._id);
      notify(`Company invoice ${res.invoice.invoiceNumber} generated!`);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to generate invoice.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Placement Management
          </h1>
          <p className="text-[0.86rem] text-[#5D645F]">
            Only verified successful joinings (VERIFIED_PLACED) count as completed placements.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Record Placement
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
          <p className="text-[0.75rem] font-medium text-[#5D645F]">Completed Placements (Verified)</p>
          <p className="mt-2 font-display text-[1.7rem] font-bold tabular-nums text-[#183B35]">{verifiedCount}</p>
        </div>
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
          <p className="text-[0.75rem] font-medium text-[#5D645F]">Total Pipeline Offers</p>
          <p className="mt-2 font-display text-[1.7rem] font-bold tabular-nums text-[#183B35]">{placements.length}</p>
        </div>
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
          <p className="text-[0.75rem] font-medium text-[#5D645F]">Agreed Placement Fees</p>
          <p className="mt-2 font-display text-[1.7rem] font-bold tabular-nums text-[#183B35]">₹{totalAgreedFees.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Placements table"
          loading={loading}
          rows={placements}
          rowKey={(p) => p._id}
          emptyTitle="No verified placements yet"
          emptyDescription="Offers converted from Applications or recorded here start with zero fabricated entries."
          columns={[
            { label: 'Candidate / Code' },
            { label: 'Employer & Role' },
            { label: 'Joining Date' },
            { label: 'Recruitment Fee' },
            { label: 'Status' },
            { label: 'Billing', className: 'text-right' },
          ]}
          renderRow={(p) => (
            <tr key={p._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{p.candidateName}</p>
                <p className="font-mono text-[0.72rem] text-[#7C6330]">{p.placementCode}</p>
              </td>
              <td className="px-4 py-3.5 text-[0.83rem]">
                <p className="font-medium text-[#252925]">{p.companyName}</p>
                <p className="text-[0.74rem] text-[#5D645F]">{p.jobTitle}</p>
              </td>
              <td className="px-4 py-3.5 text-[0.82rem] text-[#5D645F]">
                {p.joiningDate ? new Date(p.joiningDate).toLocaleDateString() : 'TBD'}
              </td>
              <td className="px-4 py-3.5 tabular-nums font-semibold text-[#183B35]">
                ₹{Number(p.recruitmentFee || 0).toLocaleString('en-IN')}
                <span className="block text-[0.7rem] font-normal text-[#5D645F]">
                  {p.feeType}{p.feePercentage ? ` (${p.feePercentage}%)` : ''}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <select
                  value={p.placementStatus}
                  onChange={(e) => handleStatusChange(p._id, e.target.value)}
                  className="h-8 rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-2 text-xs font-semibold text-[#183B35]"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </td>
              <td className="px-4 py-3.5 text-right">
                {p.invoiceStatus === 'NOT_INVOICED' ? (
                  <Button size="sm" variant="secondary" onClick={() => handleInvoice(p)}>
                    <FileText className="h-3.5 w-3.5" />
                    Generate Invoice
                  </Button>
                ) : (
                  <div className="inline-flex flex-col items-end gap-1">
                    <Badge tone={p.paymentStatus === 'PAID' ? 'emerald' : 'gold'}>
                      {p.paymentStatus}
                    </Badge>
                    <span className="text-[0.68rem] text-[#5D645F]">Invoice: {p.invoiceStatus}</span>
                  </div>
                )}
              </td>
            </tr>
          )}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Placement">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="rp-cn" label="Candidate Name" required value={form.candidateName} onChange={(e) => setForm((p) => ({ ...p, candidateName: e.target.value }))} />
            <InputField id="rp-ce" label="Candidate Email" type="email" value={form.candidateEmail} onChange={(e) => setForm((p) => ({ ...p, candidateEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="rp-co" label="Employer Name" required value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
            <InputField id="rp-jt" label="Job Title" required value={form.jobTitle} onChange={(e) => setForm((p) => ({ ...p, jobTitle: e.target.value }))} />
          </div>
          <SelectField
            id="rp-ag"
            label="Recruitment Agreement (Optional)"
            options={[
              { value: '', label: 'Explicit custom fee' },
              ...agreements.map((a) => ({ value: a._id, label: `${a.companyName} — ${a.feeType === 'FIXED' ? `₹${a.fixedFeeAmount}` : `${a.percentageRate}%`}` })),
            ]}
            value={form.agreement}
            onChange={(e) => setForm((p) => ({ ...p, agreement: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="rp-ctc" label="Offered Annual CTC (INR)" type="number" min="0" value={form.offeredAnnualCtc} onChange={(e) => setForm((p) => ({ ...p, offeredAnnualCtc: e.target.value }))} />
            <InputField id="rp-fee" label="Agreed Fee (INR)" type="number" min="0" value={form.recruitmentFee} onChange={(e) => setForm((p) => ({ ...p, recruitmentFee: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="rp-jd" label="Joining Date" type="date" value={form.joiningDate} onChange={(e) => setForm((p) => ({ ...p, joiningDate: e.target.value }))} />
            <SelectField id="rp-st" label="Status" options={STATUSES} value={form.placementStatus} onChange={(e) => setForm((p) => ({ ...p, placementStatus: e.target.value }))} />
          </div>
          <TextareaField id="rp-nt" label="Notes" rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit"><Award className="h-4 w-4" />Save Placement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminPlacementsPage;
