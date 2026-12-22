import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { listAdminAgreements, createAdminAgreement, listPartnerships } from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

export function AdminAgreementsPage() {
  const [agreements, setAgreements] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    company: '',
    companyName: '',
    title: '',
    feeType: 'PERCENTAGE',
    fixedFeeAmount: '',
    percentageRate: '',
    replacementGuaranteeDays: 90,
    paymentTermsDays: 30,
    effectiveDate: '',
    expiryDate: '',
    termsSummary: '',
    status: 'ACTIVE',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [a, c] = await Promise.all([listAdminAgreements(), listPartnerships({ type: 'CORPORATE' })]);
      setAgreements(a || []);
      setCompanies(c || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createAdminAgreement({
        company: form.company || null,
        companyName: form.companyName.trim(),
        title: form.title.trim(),
        feeType: form.feeType,
        fixedFeeAmount: form.feeType === 'FIXED' ? Number(form.fixedFeeAmount) : null,
        percentageRate: form.feeType === 'PERCENTAGE' ? Number(form.percentageRate) : null,
        replacementGuaranteeDays: Number(form.replacementGuaranteeDays) || 60,
        paymentTermsDays: Number(form.paymentTermsDays) || 30,
        effectiveDate: form.effectiveDate || null,
        expiryDate: form.expiryDate || null,
        termsSummary: form.termsSummary.trim(),
        status: form.status,
      });
      setModalOpen(false);
      setToast('Recruitment agreement saved.');
      window.setTimeout(() => setToast(''), 3500);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save agreement.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Recruitment Fee Agreements
          </h1>
          <p className="text-[0.86rem] text-[#5D645F]">
            Configure explicit fixed-fee or percentage-based client terms. Fees are never auto-assumed.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Agreement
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
          label="Recruitment agreements table"
          loading={loading}
          rows={agreements}
          rowKey={(a) => a._id}
          emptyTitle="No recruitment agreements created yet"
          columns={[
            { label: 'Code / Title' },
            { label: 'Company' },
            { label: 'Fee Terms' },
            { label: 'Guarantee / Terms' },
            { label: 'Status' },
          ]}
          renderRow={(a) => (
            <tr key={a._id}>
              <td className="px-4 py-3.5">
                <p className="font-semibold text-[#183B35]">{a.title}</p>
                <p className="font-mono text-[0.72rem] text-[#7C6330]">{a.agreementCode}</p>
              </td>
              <td className="px-4 py-3.5 font-medium text-[#252925]">{a.companyName}</td>
              <td className="px-4 py-3.5">
                <Badge tone="gold">
                  {a.feeType === 'FIXED'
                    ? `Fixed ₹${Number(a.fixedFeeAmount || 0).toLocaleString('en-IN')}`
                    : `${a.percentageRate}% of Annual CTC`}
                </Badge>
              </td>
              <td className="px-4 py-3.5 text-[0.82rem] text-[#5D645F]">
                {a.replacementGuaranteeDays}d replacement · Net {a.paymentTermsDays}d
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={a.status === 'ACTIVE' ? 'emerald' : 'neutral'}>{a.status}</Badge>
              </td>
            </tr>
          )}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Recruitment Agreement">
        <form onSubmit={handleSave} className="space-y-3.5">
          {error && <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">{error}</p>}
          <InputField id="ag-cn" label="Company Name" required value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
          {companies.length > 0 && (
            <select
              value={form.company}
              onChange={(e) => {
                const c = companies.find((x) => x._id === e.target.value);
                setForm((p) => ({ ...p, company: e.target.value, companyName: c ? c.organizationName : p.companyName }));
              }}
              className="h-9 w-full rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] px-2.5 text-xs"
            >
              <option value="">Link saved company (optional)...</option>
              {companies.map((c) => <option key={c._id} value={c._id}>{c.organizationName}</option>)}
            </select>
          )}
          <InputField id="ag-t" label="Agreement Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <SelectField id="ag-ft" label="Fee Model" options={['FIXED', 'PERCENTAGE']} value={form.feeType} onChange={(e) => setForm((p) => ({ ...p, feeType: e.target.value }))} />
            {form.feeType === 'FIXED' ? (
              <InputField id="ag-ff" label="Fixed Fee (INR)" type="number" required min="1" value={form.fixedFeeAmount} onChange={(e) => setForm((p) => ({ ...p, fixedFeeAmount: e.target.value }))} />
            ) : (
              <InputField id="ag-pr" label="Percentage Rate (%)" type="number" step="0.01" required min="0.1" max="100" value={form.percentageRate} onChange={(e) => setForm((p) => ({ ...p, percentageRate: e.target.value }))} />
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="ag-gd" label="Replacement Guarantee (days)" type="number" min="0" value={form.replacementGuaranteeDays} onChange={(e) => setForm((p) => ({ ...p, replacementGuaranteeDays: e.target.value }))} />
            <InputField id="ag-pt" label="Payment Terms (days)" type="number" min="0" value={form.paymentTermsDays} onChange={(e) => setForm((p) => ({ ...p, paymentTermsDays: e.target.value }))} />
          </div>
          <TextareaField id="ag-sum" label="Terms Summary" rows={2} value={form.termsSummary} onChange={(e) => setForm((p) => ({ ...p, termsSummary: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Agreement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminAgreementsPage;
