import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Trash2 } from 'lucide-react';
import {
  getFinanceSummary,
  listTransactions,
  createTransaction,
  deleteTransaction,
} from '../../services/adminService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const REVENUE_CATS = ['FIXED_FEE_RECRUITMENT', 'PERCENTAGE_FEE_RECRUITMENT', 'RETAINER_RECRUITMENT', 'PLACEMENT_SUCCESS_FEE'];
const EXPENSE_CATS = ['OPERATIONAL_EXPENSE', 'INFRASTRUCTURE_EXPENSE', 'MARKETING_EXPENSE', 'OTHER_EXPENSE'];
const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function AdminFinancePage() {
  const [summary, setSummary] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({
    type: 'REVENUE', category: 'FIXED_FEE_RECRUITMENT', clientOrVendorName: '', invoiceNumber: '',
    amount: '', paymentStatus: 'RECEIVED', paymentMethod: 'Bank Transfer (NEFT)', notes: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([getFinanceSummary(), listTransactions()]);
      setSummary(s || {});
      setTransactions(t || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createTransaction({ ...form, amount: Number(form.amount) });
    setModalOpen(false);
    setForm({ type: 'REVENUE', category: 'FIXED_FEE_RECRUITMENT', clientOrVendorName: '', invoiceNumber: '', amount: '', paymentStatus: 'RECEIVED', paymentMethod: 'Bank Transfer (NEFT)', notes: '' });
    setToast('Financial ledger entry recorded.');
    window.setTimeout(() => setToast(''), 3500);
    await load();
  };

  const handleDelete = async (id) => {
    await deleteTransaction(id);
    await load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Revenue &amp; Financial Ledger
          </h1>
          <p className="text-[0.86rem] text-[#5D645F]">
            Verified employer-paid recruitment revenue and business expenses. Enquiries are never counted as revenue.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Record Entry
        </Button>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Received Revenue', value: formatInr(summary.receivedRevenue) },
          { label: 'Pending Receivables', value: formatInr(summary.pendingReceivables) },
          { label: 'Total Expenses', value: formatInr(summary.totalExpenses) },
          { label: 'Net Profit', value: formatInr(summary.netProfit) },
        ].map((k) => (
          <div key={k.label} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
            <p className="text-[0.75rem] font-medium text-[#5D645F]">{k.label}</p>
            <p className="mt-2 font-display text-[1.55rem] font-bold tabular-nums text-[#183B35]">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        <DataTable
          label="Financial ledger table"
          loading={loading}
          rows={transactions}
          rowKey={(t) => t._id}
          emptyTitle="No verified financial transactions recorded yet"
          columns={[
            { label: 'Code / Invoice' },
            { label: 'Type & Category' },
            { label: 'Employer / Vendor' },
            { label: 'Amount' },
            { label: 'Status' },
            { label: '', className: 'text-right' },
          ]}
          renderRow={(t) => (
            <tr key={t._id}>
              <td className="px-4 py-3.5">
                <p className="font-mono text-[0.8rem] font-semibold text-[#183B35]">{t.transactionCode}</p>
                <p className="text-[0.72rem] text-[#5D645F]">{t.invoiceNumber || '—'}</p>
              </td>
              <td className="px-4 py-3.5">
                <Badge tone={t.type === 'REVENUE' ? 'emerald' : 'pink'}>{t.type}</Badge>
                <p className="mt-1 text-[0.74rem] text-[#5D645F]">{(t.category || '').replace(/_/g, ' ')}</p>
              </td>
              <td className="px-4 py-3.5 text-[0.84rem] text-[#252925]">{t.clientOrVendorName}</td>
              <td className="px-4 py-3.5 tabular-nums font-bold text-[#183B35]">{formatInr(t.amount)}</td>
              <td className="px-4 py-3.5"><Badge tone="gold">{t.paymentStatus}</Badge></td>
              <td className="px-4 py-3.5 text-right">
                <button type="button" onClick={() => handleDelete(t._id)} aria-label="Delete entry" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F] hover:text-[#b91c1c]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </td>
            </tr>
          )}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Verified Financial Entry">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              id="fn-ty"
              label="Type"
              options={['REVENUE', 'EXPENSE']}
              value={form.type}
              onChange={(e) => {
                const nextType = e.target.value;
                setForm((p) => ({ ...p, type: nextType, category: nextType === 'REVENUE' ? REVENUE_CATS[0] : EXPENSE_CATS[0] }));
              }}
            />
            <SelectField
              id="fn-cat"
              label="Category"
              options={form.type === 'REVENUE' ? REVENUE_CATS : EXPENSE_CATS}
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="fn-cl" label={form.type === 'REVENUE' ? 'Employer Company' : 'Vendor'} required value={form.clientOrVendorName} onChange={(e) => setForm((p) => ({ ...p, clientOrVendorName: e.target.value }))} />
            <InputField id="fn-inv" label="Invoice / Ref No" value={form.invoiceNumber} onChange={(e) => setForm((p) => ({ ...p, invoiceNumber: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="fn-amt" label="Amount (INR)" type="number" min="1" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
            <SelectField id="fn-st" label="Payment Status" options={['RECEIVED', 'PENDING', 'PARTIAL', 'PAID', 'OVERDUE']} value={form.paymentStatus} onChange={(e) => setForm((p) => ({ ...p, paymentStatus: e.target.value }))} />
          </div>
          <InputField id="fn-pm" label="Payment Method" value={form.paymentMethod} onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))} />
          <TextareaField id="fn-nt" label="Notes" rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Entry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminFinancePage;
