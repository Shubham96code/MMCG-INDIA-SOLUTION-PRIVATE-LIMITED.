import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  getFinanceSummary,
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  listDeals,
  exportReportCsv,
} from '../../services/adminService';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const REVENUE_CATEGORIES = [
  'TRAINING_REVENUE',
  'CORPORATE_CONTRACT',
  'COLLEGE_CONTRACT',
  'RECRUITMENT_REVENUE',
  'INTERNSHIP_REVENUE',
];

const EXPENSE_CATEGORIES = [
  'OPERATIONAL_EXPENSE',
  'TRAINER_PAYOUT',
  'INFRASTRUCTURE_EXPENSE',
  'MARKETING_EXPENSE',
  'OTHER_EXPENSE',
];

const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function AdminFinancePage() {
  const [summary, setSummary] = useState({
    receivedRevenue: 0,
    pendingReceivables: 0,
    totalExpenses: 0,
    netProfit: 0,
    revenueByCategory: {},
    monthlySeries: [],
  });
  const [transactions, setTransactions] = useState([]);
  const [deals, setDeals] = useState([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    type: 'REVENUE',
    category: 'TRAINING_REVENUE',
    invoiceNumber: '',
    clientOrVendorName: '',
    amount: '',
    paidAmount: '',
    paymentStatus: 'RECEIVED',
    transactionDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    linkedDeal: '',
    paymentMethod: 'Bank Transfer / NEFT',
    notes: '',
  });

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sum, txs, ds] = await Promise.all([
        getFinanceSummary(),
        listTransactions(),
        listDeals(),
      ]);
      if (sum) setSummary(sum);
      setTransactions(txs || []);
      setDeals(ds || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createTransaction({
      ...form,
      amount: Number(form.amount) || 0,
      paidAmount: Number(form.paidAmount) || 0,
      linkedDeal: form.linkedDeal || null,
      dueDate: form.dueDate || null,
    });
    setModalOpen(false);
    setForm({
      type: 'REVENUE', category: 'TRAINING_REVENUE', invoiceNumber: '', clientOrVendorName: '',
      amount: '', paidAmount: '', paymentStatus: 'RECEIVED',
      transactionDate: new Date().toISOString().slice(0, 10), dueDate: '', linkedDeal: '',
      paymentMethod: 'Bank Transfer / NEFT', notes: '',
    });
    notify('Verified financial transaction recorded.');
    await loadAll();
  };

  const visibleTx = typeFilter === 'ALL' ? transactions : transactions.filter((t) => t.type === typeFilter);
  const categories = form.type === 'REVENUE' ? REVENUE_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
            Business Revenue, Payments &amp; Profitability
          </h1>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Verified transaction ledger accessible equally to all four SUPER_ADMIN founders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportReportCsv('finance')}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Ledger CSV
          </Button>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record Transaction
          </Button>
        </div>
      </div>

      {/* Accounting Integrity Banner */}
      <div className="flex items-start gap-3 rounded-[14px] border border-[#E4D3AA] bg-[#F6F0E2]/70 px-4 py-3 text-[0.83rem] text-[#183B35]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6330]" aria-hidden="true" />
        <p>
          <strong>Verified Accounting Rule:</strong> Enquiries and proposed contracts/deals are{' '}
          <strong>never</strong> automatically counted as revenue. Totals below reflect strictly
          verified transactions recorded explicitly by a founder.
        </p>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[16px] border border-[#C6E2DA] bg-[#E6F4F0]/65 p-5">
          <p className="text-[0.8rem] font-semibold text-[#183B35]">Verified Received Revenue</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            {formatInr(summary.receivedRevenue)}
          </p>
        </div>
        <div className="rounded-[16px] border border-[#E4D3AA] bg-[#F6F0E2]/75 p-5">
          <p className="text-[0.8rem] font-semibold text-[#7C6330]">Pending Receivables</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            {formatInr(summary.pendingReceivables)}
          </p>
        </div>
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
          <p className="text-[0.8rem] font-semibold text-[#5D645F]">Verified Expenses</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-[#183B35]">
            {formatInr(summary.totalExpenses)}
          </p>
        </div>
        <div className="rounded-[16px] border border-[#183B35] bg-[#183B35] p-5 text-white">
          <p className="text-[0.8rem] font-semibold text-[#C6A96B]">Net Business Profitability</p>
          <p className="tabular-nums mt-2 font-display text-[1.9rem] font-bold text-white">
            {formatInr(summary.netProfit)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-7">
          <h2 className="text-[1rem] font-semibold text-[#183B35]">Monthly Revenue vs Expenses</h2>
          <div className="mt-4 h-[230px]">
            {(summary.monthlySeries || []).length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#E5E1D8] bg-[#F7F5EF]/50 text-sm text-[#5D645F]">
                No verified transactions recorded yet — totals begin cleanly at ₹0.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.monthlySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D8" />
                  <XAxis dataKey="label" tick={{ fill: '#5D645F', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#5D645F', fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatInr(val)} />
                  <Bar dataKey="revenue" name="Received Revenue" fill="#183B35" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#C6A96B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
          <h2 className="text-[1rem] font-semibold text-[#183B35]">Revenue by Stream</h2>
          <div className="mt-4 space-y-3">
            {REVENUE_CATEGORIES.map((cat) => (
              <div key={cat} className="flex items-center justify-between border-b border-[#F0EDE5] pb-2.5 text-[0.86rem]">
                <span className="font-medium text-[#252925]">{cat.replace(/_/g, ' ')}</span>
                <span className="tabular-nums font-semibold text-[#183B35]">
                  {formatInr(summary.revenueByCategory?.[cat] || 0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'REVENUE', 'EXPENSE'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full border px-3.5 py-1.5 text-[0.78rem] font-semibold transition-colors ${
                typeFilter === t ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#5D645F] hover:text-[#183B35]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
          <DataTable
            label="Financial transactions ledger"
            loading={loading}
            rows={visibleTx}
            rowKey={(t) => t._id}
            emptyTitle="No verified financial transactions recorded yet"
            emptyDescription="Click 'Record Transaction' to add verified revenue invoices or business expenses."
            columns={[
              { label: 'Code / Invoice' },
              { label: 'Client / Vendor' },
              { label: 'Category' },
              { label: 'Amount' },
              { label: 'Status' },
              { label: 'Action', className: 'text-right' },
            ]}
            renderRow={(tx) => (
              <tr key={tx._id}>
                <td className="px-4 py-3">
                  <p className="tabular-nums font-semibold text-[#183B35]">{tx.transactionCode}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">{tx.invoiceNumber || 'No invoice #'}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#252925]">{tx.clientOrVendorName}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">By {tx.recordedByName || 'Founder'}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={tx.type === 'REVENUE' ? 'emerald' : 'gold'}>
                    {tx.type} · {tx.category.replace(/_/g, ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-3 tabular-nums">
                  <p className="font-bold text-[#183B35]">{formatInr(tx.amount)}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">Paid: {formatInr(tx.paidAmount)}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Payment status for ${tx.transactionCode}`}
                    value={tx.paymentStatus}
                    onChange={async (e) => {
                      await updateTransaction(tx._id, { paymentStatus: e.target.value });
                      notify(`Updated ${tx.transactionCode} to ${e.target.value}.`);
                      await loadAll();
                    }}
                    className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-1.5 text-[0.75rem] font-semibold text-[#183B35]"
                  >
                    {['PENDING', 'PARTIAL', 'RECEIVED', 'PAID', 'OVERDUE'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    aria-label={`Delete ${tx.transactionCode}`}
                    onClick={async () => {
                      await deleteTransaction(tx._id);
                      notify('Transaction removed.');
                      await loadAll();
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E1D8] text-[#5D645F] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            )}
          />
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Verified Financial Transaction">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              id="tx-type"
              label="Transaction Type"
              options={['REVENUE', 'EXPENSE']}
              value={form.type}
              onChange={(e) => {
                const nextType = e.target.value;
                setForm((p) => ({
                  ...p,
                  type: nextType,
                  category: nextType === 'REVENUE' ? 'TRAINING_REVENUE' : 'OPERATIONAL_EXPENSE',
                  paymentStatus: nextType === 'REVENUE' ? 'RECEIVED' : 'PAID',
                }));
              }}
            />
            <SelectField
              id="tx-cat"
              label="Category"
              options={categories}
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="tx-org" label="Client / Vendor Name" required value={form.clientOrVendorName} onChange={(e) => setForm((p) => ({ ...p, clientOrVendorName: e.target.value }))} />
            <InputField id="tx-inv" label="Invoice Number" placeholder="e.g., INV-2026-001" value={form.invoiceNumber} onChange={(e) => setForm((p) => ({ ...p, invoiceNumber: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <InputField id="tx-amt" label="Amount (INR)" type="number" required value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} />
            <SelectField id="tx-stat" label="Status" options={['PENDING', 'PARTIAL', 'RECEIVED', 'PAID', 'OVERDUE']} value={form.paymentStatus} onChange={(e) => setForm((p) => ({ ...p, paymentStatus: e.target.value }))} />
            <InputField id="tx-paid" label="Paid (if Partial)" type="number" value={form.paidAmount} onChange={(e) => setForm((p) => ({ ...p, paidAmount: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="tx-date" label="Transaction Date" type="date" value={form.transactionDate} onChange={(e) => setForm((p) => ({ ...p, transactionDate: e.target.value }))} />
            <InputField id="tx-method" label="Payment Method" value={form.paymentMethod} onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))} />
          </div>
          {deals.length > 0 && (
            <SelectField
              id="tx-deal"
              label="Link to Workflow Deal (optional)"
              options={[{ label: 'None', value: '' }, ...deals.map((d) => ({ label: `${d.referenceId} — ${d.title}`, value: d._id }))]}
              value={form.linkedDeal}
              onChange={(e) => setForm((p) => ({ ...p, linkedDeal: e.target.value }))}
            />
          )}
          <TextareaField id="tx-notes" label="Notes" rows={2} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Record Verified Entry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default AdminFinancePage;
