import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Search,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  getAdminPaymentsOverview,
  listAdminPaymentOrders,
  listAdminInvoices,
  createAdminInvoice,
  initiateAdminRefund,
  exportPaymentsCsv,
} from '../../services/paymentService';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';
import { PaymentReceiptModal } from '../../components/payments/PaymentReceiptModal';

const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const STATUS_TONE = {
  CAPTURED: 'emerald',
  CREATED: 'ivory',
  ATTEMPTED: 'ivory',
  FAILED: 'pink',
  CANCELLED: 'neutral',
  REFUND_REQUESTED: 'gold',
  PARTIALLY_REFUNDED: 'gold',
  REFUNDED: 'neutral',
  PENDING: 'gold',
  PARTIALLY_PAID: 'ivory',
  PAID: 'emerald',
};

const INVOICE_CATEGORIES = [
  'COLLEGE_TRAINING_CONTRACT',
  'COLLEGE_WORKSHOP',
  'COLLEGE_INSTITUTIONAL_INVOICE',
  'CORPORATE_RECRUITMENT',
  'CORPORATE_TRAINING',
  'CORPORATE_PARTNERSHIP',
  'STUDENT_TRAINING',
  'COURSE_ENROLLMENT',
  'WORKSHOP',
  'CERTIFICATION',
];

export function AdminPaymentsPage() {
  const [tab, setTab] = useState('orders');
  const [overview, setOverview] = useState({ gateway: { mode: 'TEST' }, stats: {} });
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [receipt, setReceipt] = useState(null);
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invForm, setInvForm] = useState({
    payerType: 'COLLEGE',
    category: 'COLLEGE_TRAINING_CONTRACT',
    payerName: '',
    payerEmail: '',
    organizationName: '',
    title: '',
    description: '',
    totalAmount: '',
    allowPartialPayment: true,
    dueDate: '',
  });

  const [refundTarget, setRefundTarget] = useState(null);
  const [refundForm, setRefundForm] = useState({ amount: '', reason: '' });

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, os, invs] = await Promise.all([
        getAdminPaymentsOverview(),
        listAdminPaymentOrders({ status: statusFilter, search: search.trim() || undefined }),
        listAdminInvoices(),
      ]);
      setOverview(ov);
      setOrders(os || []);
      setInvoices(invs || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load payment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [statusFilter]);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createAdminInvoice({
        ...invForm,
        totalAmount: Number(invForm.totalAmount) || 0,
        dueDate: invForm.dueDate || null,
      });
      setInvModalOpen(false);
      setInvForm({
        payerType: 'COLLEGE', category: 'COLLEGE_TRAINING_CONTRACT', payerName: '', payerEmail: '',
        organizationName: '', title: '', description: '', totalAmount: '', allowPartialPayment: true, dueDate: '',
      });
      notify('Invoice issued successfully.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to create invoice.');
    }
  };

  const handleProcessRefund = async (e) => {
    e.preventDefault();
    if (!refundTarget) return;
    setError('');
    try {
      await initiateAdminRefund(refundTarget._id, {
        amount: Number(refundForm.amount) || undefined,
        reason: refundForm.reason,
      });
      setRefundTarget(null);
      setRefundForm({ amount: '', reason: '' });
      notify('Refund processed and logged to audit trail.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to process refund.');
    }
  };

  const stats = overview.stats || {};
  const refundOrders = orders.filter(
    (o) =>
      ['REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.status) ||
      (o.refunds || []).length > 0
  );

  const visibleOrders = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (o.receiptNumber || '').toLowerCase().includes(q) ||
      (o.razorpayPaymentId || '').toLowerCase().includes(q) ||
      (o.razorpayOrderId || '').toLowerCase().includes(q) ||
      (o.payerName || '').toLowerCase().includes(q) ||
      (o.itemTitle || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
              Razorpay Payments, Invoices &amp; Refunds
            </h1>
            <Badge tone="gold">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {overview.gateway?.mode || 'TEST'} MODE
            </Badge>
          </div>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Equal SUPER_ADMIN access for all four co-founders. Verified payments only — pending, failed, and cancelled attempts are never counted as revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportPaymentsCsv()}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setInvModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Issue Invoice
          </Button>
        </div>
      </div>

      {toast && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-4 py-3 text-sm font-semibold text-[#183B35]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div className="min-w-0 rounded-[16px] border border-[#183B35] bg-[#183B35] p-4 text-white">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#C6A96B]">Total Collected</p>
          <p className="tabular-nums mt-2 font-display text-[1.4rem] font-bold leading-tight break-words">{formatInr(stats.collectedRevenue)}</p>
          <p className="mt-1 text-[0.72rem] text-white/75">Net: {formatInr(stats.netCollectedRevenue)}</p>
        </div>
        <div className="min-w-0 rounded-[16px] border border-[#C6E2DA] bg-[#E6F4F0]/65 p-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#183B35]">Successful</p>
          <p className="tabular-nums mt-2 font-display text-[1.4rem] font-bold leading-tight text-[#183B35]">{stats.successfulCount ?? 0}</p>
        </div>
        <div className="min-w-0 rounded-[16px] border border-[#E4D3AA] bg-[#F6F0E2]/70 p-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#7C6330]">Pending Invoices</p>
          <p className="tabular-nums mt-2 font-display text-[1.4rem] font-bold leading-tight break-words text-[#183B35]">{formatInr(stats.pendingInvoicesAmount)}</p>
          <p className="mt-1 text-[0.72rem] text-[#5D645F]">{stats.pendingInvoicesCount ?? 0} unpaid/partial</p>
        </div>
        <div className="min-w-0 rounded-[16px] border border-[#E5E1D8] bg-white p-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#5D645F]">Failed / Cancelled</p>
          <p className="tabular-nums mt-2 font-display text-[1.4rem] font-bold leading-tight text-[#183B35]">
            {(stats.failedCount ?? 0) + (stats.cancelledCount ?? 0)}
          </p>
        </div>
        <div className="min-w-0 rounded-[16px] border border-[#E5E1D8] bg-white p-4">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#8B2E4D]">Refunds</p>
          <p className="tabular-nums mt-2 font-display text-[1.4rem] font-bold leading-tight break-words text-[#183B35]">{formatInr(stats.totalRefunded)}</p>
          <p className="mt-1 text-[0.72rem] text-[#7C6330]">{stats.refundRequestsCount ?? 0} pending request(s)</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E1D8] pb-3">
        {[
          { key: 'orders', label: `Payment History (${orders.length})`, icon: CreditCard },
          { key: 'invoices', label: `Invoices (${invoices.length})`, icon: FileText },
          { key: 'refunds', label: `Refund Management (${refundOrders.length})`, icon: RotateCcw },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-[10px] border px-4 text-[0.84rem] font-semibold transition-colors ${
                tab === t.key ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#5D645F] hover:border-[#C6A96B]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#5D645F]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search receipt, payment ID, customer..."
                className="h-9 w-full rounded-[9px] border border-[#E5E1D8] bg-white pl-9 pr-3 text-[0.84rem] focus:border-[#183B35] focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter payments by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-[9px] border border-[#E5E1D8] bg-white px-3 text-[0.82rem] font-semibold text-[#183B35]"
            >
              {['ALL', 'CAPTURED', 'CREATED', 'FAILED', 'CANCELLED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
            <DataTable
              label="Payment orders history"
              loading={loading}
              rows={visibleOrders}
              rowKey={(o) => o._id}
              emptyTitle="No payment transactions yet"
              emptyDescription="Verified Razorpay orders from Student, College, and Corporate portals appear here automatically."
              columns={[
                { label: 'Receipt / Razorpay ID' },
                { label: 'Customer' },
                { label: 'Program / Invoice' },
                { label: 'Amount' },
                { label: 'Status' },
                { label: 'Actions', className: 'text-right' },
              ]}
              renderRow={(o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3">
                    <p className="tabular-nums font-semibold text-[#183B35]">{o.receiptNumber}</p>
                    <p className="tabular-nums text-[0.72rem] text-[#5D645F]">{o.razorpayPaymentId || o.razorpayOrderId}</p>
                  </td>
                  <td className="px-4 py-3 text-[0.82rem]">
                    <p className="font-medium text-[#183B35]">{o.payerName}</p>
                    <p className="text-[0.72rem] text-[#5D645F]">{o.payerType} · {o.payerEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-[0.82rem] text-[#252925]">{o.itemTitle}</td>
                  <td className="px-4 py-3 tabular-nums font-bold text-[#183B35]">
                    {formatInr(o.amount)}
                    {o.refundedAmount > 0 && (
                      <p className="text-[0.7rem] font-normal text-[#8B2E4D]">Ref: -{formatInr(o.refundedAmount)}</p>
                    )}
                  </td>
                  <td className="px-4 py-3"><Badge tone={STATUS_TONE[o.status] || 'neutral'}>{o.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.status) && (
                        <Button size="sm" variant="secondary" onClick={() => setReceipt(o)}>
                          Receipt
                        </Button>
                      )}
                      {['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED'].includes(o.status) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            const maxRef = Math.max(0, o.amount - (o.refundedAmount || 0));
                            setRefundTarget(o);
                            setRefundForm({ amount: String(maxRef), reason: '' });
                          }}
                        >
                          Refund
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            />
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
          <DataTable
            label="Institutional and corporate invoices"
            loading={loading}
            rows={invoices}
            rowKey={(i) => i._id}
            emptyTitle="No invoices issued yet"
            columns={[
              { label: 'Invoice #' },
              { label: 'Payer / Org' },
              { label: 'Title' },
              { label: 'Paid / Total' },
              { label: 'Status' },
            ]}
            renderRow={(inv) => (
              <tr key={inv._id}>
                <td className="px-4 py-3 tabular-nums font-semibold text-[#183B35]">{inv.invoiceNumber}</td>
                <td className="px-4 py-3 text-[0.82rem]">
                  <p className="font-medium text-[#183B35]">{inv.organizationName || inv.payerName}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">{inv.payerType} · {inv.payerEmail}</p>
                </td>
                <td className="px-4 py-3 text-[0.84rem] text-[#252925]">{inv.title}</td>
                <td className="px-4 py-3 tabular-nums text-[0.84rem]">
                  <span className="font-bold text-[#183B35]">{formatInr(inv.paidAmount)}</span> / {formatInr(inv.totalAmount)}
                </td>
                <td className="px-4 py-3"><Badge tone={STATUS_TONE[inv.status] || 'neutral'}>{inv.status}</Badge></td>
              </tr>
            )}
          />
        </div>
      )}

      {tab === 'refunds' && (
        <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
          <DataTable
            label="Refund management table"
            loading={loading}
            rows={refundOrders}
            rowKey={(o) => o._id}
            emptyTitle="No refund requests or processed refunds"
            columns={[
              { label: 'Receipt / Payment' },
              { label: 'Customer' },
              { label: 'Refunded / Paid' },
              { label: 'Status' },
              { label: 'Action', className: 'text-right' },
            ]}
            renderRow={(o) => (
              <tr key={o._id}>
                <td className="px-4 py-3">
                  <p className="tabular-nums font-semibold text-[#183B35]">{o.receiptNumber}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">{o.refunds?.[0]?.reason || '—'}</p>
                </td>
                <td className="px-4 py-3 text-[0.82rem] text-[#252925]">{o.payerName}</td>
                <td className="px-4 py-3 tabular-nums text-[0.84rem]">
                  {formatInr(o.refundedAmount)} / {formatInr(o.amount)}
                </td>
                <td className="px-4 py-3"><Badge tone={STATUS_TONE[o.status] || 'neutral'}>{o.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  {o.status !== 'REFUNDED' && (
                    <Button
                      size="sm"
                      onClick={() => {
                        const maxRef = Math.max(0, o.amount - (o.refundedAmount || 0));
                        setRefundTarget(o);
                        setRefundForm({
                          amount: String(o.refunds?.find((r) => r.status === 'REQUESTED')?.amount || maxRef),
                          reason: o.refunds?.find((r) => r.status === 'REQUESTED')?.reason || 'Founder approved refund',
                        });
                      }}
                    >
                      Approve &amp; Refund
                    </Button>
                  )}
                </td>
              </tr>
            )}
          />
        </div>
      )}

      {/* Issue Invoice Modal */}
      <Modal open={invModalOpen} onClose={() => setInvModalOpen(false)} title="Issue Payment Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <SelectField id="iv-pt" label="Payer Type" options={['COLLEGE', 'CORPORATE', 'STUDENT']} value={invForm.payerType} onChange={(e) => setInvForm((p) => ({ ...p, payerType: e.target.value }))} />
            <SelectField id="iv-cat" label="Category" options={INVOICE_CATEGORIES} value={invForm.category} onChange={(e) => setInvForm((p) => ({ ...p, category: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField id="iv-name" label="Contact Name" required value={invForm.payerName} onChange={(e) => setInvForm((p) => ({ ...p, payerName: e.target.value }))} />
            <InputField id="iv-email" label="Portal Email" type="email" required value={invForm.payerEmail} onChange={(e) => setInvForm((p) => ({ ...p, payerEmail: e.target.value }))} />
          </div>
          <InputField id="iv-org" label="College / Company Name" value={invForm.organizationName} onChange={(e) => setInvForm((p) => ({ ...p, organizationName: e.target.value }))} />
          <InputField id="iv-title" label="Invoice Title" required value={invForm.title} onChange={(e) => setInvForm((p) => ({ ...p, title: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="iv-amt" label="Total Amount (INR)" type="number" required value={invForm.totalAmount} onChange={(e) => setInvForm((p) => ({ ...p, totalAmount: e.target.value }))} />
            <InputField id="iv-due" label="Due Date" type="date" value={invForm.dueDate} onChange={(e) => setInvForm((p) => ({ ...p, dueDate: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 text-[0.84rem] text-[#183B35]">
            <input
              type="checkbox"
              checked={invForm.allowPartialPayment}
              onChange={(e) => setInvForm((p) => ({ ...p, allowPartialPayment: e.target.checked }))}
            />
            Allow partial payments via Razorpay
          </label>
          <TextareaField id="iv-desc" label="Description" rows={2} value={invForm.description} onChange={(e) => setInvForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setInvModalOpen(false)}>Cancel</Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* Refund Modal */}
      <Modal open={Boolean(refundTarget)} onClose={() => setRefundTarget(null)} title={`Initiate Refund — ${refundTarget?.receiptNumber || ''}`}>
        {refundTarget && (
          <form onSubmit={handleProcessRefund} className="space-y-4">
            <p className="text-[0.84rem] text-[#5D645F]">
              Max refundable: <strong className="text-[#183B35]">{formatInr(refundTarget.amount - (refundTarget.refundedAmount || 0))}</strong>
            </p>
            <InputField id="rf-amt" label="Refund Amount (INR)" type="number" required value={refundForm.amount} onChange={(e) => setRefundForm((p) => ({ ...p, amount: e.target.value }))} />
            <TextareaField id="rf-rsn" label="Refund Reason" required rows={3} value={refundForm.reason} onChange={(e) => setRefundForm((p) => ({ ...p, reason: e.target.value }))} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setRefundTarget(null)}>Cancel</Button>
              <Button type="submit">Process Razorpay Refund</Button>
            </div>
          </form>
        )}
      </Modal>

      <PaymentReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}
export default AdminPaymentsPage;
