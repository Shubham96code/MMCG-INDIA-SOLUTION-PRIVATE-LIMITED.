import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Landmark,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  getAdminPaymentsOverview,
  listAdminPaymentOrders,
  listAdminInvoices,
  createAdminInvoice,
  recordAdminBankTransfer,
  recordAdminInvoiceAdjustment,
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

export function AdminPaymentsPage() {
  const [overview, setOverview] = useState({ gateway: { mode: 'TEST' }, stats: {} });
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('invoices');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [invModal, setInvModal] = useState(false);
  const [invForm, setInvForm] = useState({
    organizationName: '', payerName: '', payerEmail: '', category: 'RECRUITMENT_FEE', title: '', totalAmount: '', allowPartialPayment: true, description: '',
  });

  const [bankTarget, setBankTarget] = useState(null);
  const [bankForm, setBankForm] = useState({ amount: '', transferMode: 'NEFT', referenceNumber: '', bankName: '', transferDate: '', remarks: '' });

  const [adjTarget, setAdjTarget] = useState(null);
  const [adjForm, setAdjForm] = useState({ type: 'CREDIT_NOTE', amount: '', reason: '' });

  const [refundTarget, setRefundTarget] = useState(null);
  const [refundForm, setRefundForm] = useState({ amount: '', reason: '' });
  const [receipt, setReceipt] = useState(null);

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, ord, inv] = await Promise.all([
        getAdminPaymentsOverview(),
        listAdminPaymentOrders(),
        listAdminInvoices(),
      ]);
      setOverview(ov || { gateway: { mode: 'TEST' }, stats: {} });
      setOrders(ord || []);
      setInvoices(inv || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createAdminInvoice({ ...invForm, totalAmount: Number(invForm.totalAmount) });
      setInvModal(false);
      setInvForm({ organizationName: '', payerName: '', payerEmail: '', category: 'RECRUITMENT_FEE', title: '', totalAmount: '', allowPartialPayment: true, description: '' });
      notify('Company recruitment invoice issued.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to create invoice.');
    }
  };

  const handleBankTransfer = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await recordAdminBankTransfer(bankTarget._id, {
        ...bankForm,
        amount: Number(bankForm.amount),
      });
      setBankTarget(null);
      setBankForm({ amount: '', transferMode: 'NEFT', referenceNumber: '', bankName: '', transferDate: '', remarks: '' });
      notify('Verified bank transfer recorded and synced to ledger.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to record bank transfer.');
    }
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await recordAdminInvoiceAdjustment(adjTarget._id, {
        ...adjForm,
        amount: Number(adjForm.amount),
      });
      setAdjTarget(null);
      setAdjForm({ type: 'CREDIT_NOTE', amount: '', reason: '' });
      notify('Invoice adjustment recorded.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to record adjustment.');
    }
  };

  const handleRefund = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await initiateAdminRefund(refundTarget._id, {
        amount: refundForm.amount ? Number(refundForm.amount) : undefined,
        reason: refundForm.reason,
      });
      setRefundTarget(null);
      setRefundForm({ amount: '', reason: '' });
      notify('Refund processed.');
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to process refund.');
    }
  };

  const stats = overview.stats || {};
  const modeLabel = (overview.gateway?.mode || 'TEST').toUpperCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[1.45rem] font-semibold text-[#183B35]">
              Company Invoices &amp; Payments
            </h1>
            <Badge tone="gold">{modeLabel} MODE</Badge>
          </div>
          <p className="mt-1 text-[0.86rem] text-[#5D645F]">
            Employer-paid recruitment revenue only — Razorpay checkout &amp; manually verified bank transfers. Candidates never pay.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => exportPaymentsCsv()}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setInvModal(true)}>
            <Plus className="h-4 w-4" />
            Issue Company Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[
          { label: 'Collected Revenue', value: formatInr(stats.collectedRevenue) },
          { label: 'Razorpay Online', value: formatInr(stats.razorpayCollected) },
          { label: 'Bank Transfers', value: formatInr(stats.bankTransferCollected) },
          { label: 'Pending Invoices', value: formatInr(stats.pendingInvoicesAmount) },
          { label: 'Refunds & Adj.', value: formatInr((stats.totalRefunded || 0) + (stats.totalAdjustments || 0)) },
        ].map((k) => (
          <div key={k.label} className="min-w-0 rounded-[16px] border border-[#E5E1D8] bg-white p-4">
            <p className="text-[0.72rem] font-medium text-[#5D645F]">{k.label}</p>
            <p className="mt-1.5 font-display text-[1.4rem] font-bold leading-tight tabular-nums text-[#183B35] break-words">
              {k.value}
            </p>
          </div>
        ))}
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

      <div className="flex gap-2">
        {[
          ['invoices', `Company Invoices (${invoices.length})`],
          ['payments', `Payments & Transfers (${orders.length})`],
        ].map(([key, label]) => (
          <button key={key} type="button" onClick={() => setTab(key)} className={`min-h-[38px] rounded-full border px-4 text-[0.82rem] font-semibold ${tab === key ? 'border-[#183B35] bg-[#183B35] text-white' : 'border-[#E5E1D8] bg-white text-[#5D645F]'}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
        {tab === 'invoices' ? (
          <DataTable
            label="Company invoices table"
            loading={loading}
            rows={invoices}
            rowKey={(i) => i._id}
            emptyTitle="No company invoices yet"
            columns={[
              { label: 'Invoice / Company' },
              { label: 'Description' },
              { label: 'Paid / Total' },
              { label: 'Status' },
              { label: 'Actions', className: 'text-right' },
            ]}
            renderRow={(i) => {
              const rem = Math.max(0, Number(i.totalAmount) - Number(i.paidAmount || 0));
              return (
                <tr key={i._id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#183B35]">{i.organizationName}</p>
                    <p className="font-mono text-[0.72rem] text-[#7C6330]">{i.invoiceNumber}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[0.83rem] text-[#252925]">{i.title}</td>
                  <td className="px-4 py-3.5 tabular-nums text-[0.83rem]">
                    <span className="font-bold text-[#183B35]">{formatInr(i.paidAmount)}</span> / {formatInr(i.totalAmount)}
                  </td>
                  <td className="px-4 py-3.5"><Badge tone={i.status === 'PAID' ? 'emerald' : 'gold'}>{i.status}</Badge></td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {rem > 0 && (
                        <Button size="sm" variant="primary" onClick={() => { setBankTarget(i); setBankForm((p) => ({ ...p, amount: String(rem) })); }}>
                          <Landmark className="h-3.5 w-3.5" />
                          Record Bank Transfer
                        </Button>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => setAdjTarget(i)}>
                        Adjustment
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            }}
          />
        ) : (
          <DataTable
            label="Payment orders and transfers table"
            loading={loading}
            rows={orders}
            rowKey={(o) => o._id}
            emptyTitle="No verified payments recorded yet"
            columns={[
              { label: 'Receipt / Ref' },
              { label: 'Company & Method' },
              { label: 'Amount' },
              { label: 'Status' },
              { label: 'Actions', className: 'text-right' },
            ]}
            renderRow={(o) => (
              <tr key={o._id}>
                <td className="px-4 py-3.5">
                  <p className="font-mono font-semibold text-[#183B35]">{o.receiptNumber}</p>
                  <p className="text-[0.72rem] text-[#5D645F]">
                    {o.gateway === 'BANK_TRANSFER'
                      ? `UTR: ${o.bankTransferDetails?.referenceNumber}`
                      : o.razorpayPaymentId || o.razorpayOrderId}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-[0.83rem]">
                  <p className="font-medium text-[#252925]">{o.organizationName || o.payerName}</p>
                  <p className="text-[0.72rem] text-[#7C6330]">{o.gateway} ({o.gatewayMode})</p>
                </td>
                <td className="px-4 py-3.5 tabular-nums font-bold text-[#183B35]">{formatInr(o.amount)}</td>
                <td className="px-4 py-3.5"><Badge tone={o.status === 'CAPTURED' ? 'emerald' : o.status === 'FAILED' ? 'pink' : 'gold'}>{o.status}</Badge></td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex gap-1.5">
                    {['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.status) && (
                      <Button size="sm" variant="secondary" onClick={() => setReceipt(o)}>Receipt</Button>
                    )}
                    {['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED'].includes(o.status) && (
                      <Button size="sm" variant="ghost" onClick={() => { setRefundTarget(o); setRefundForm({ amount: String(o.amount - (o.refundedAmount || 0)), reason: '' }); }}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Refund
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </div>

      {/* Create Company Invoice Modal */}
      <Modal open={invModal} onClose={() => setInvModal(false)} title="Issue Company Recruitment Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="ci-org" label="Company Name" required value={invForm.organizationName} onChange={(e) => setInvForm((p) => ({ ...p, organizationName: e.target.value }))} />
            <SelectField id="ci-cat" label="Category" options={['RECRUITMENT_FEE', 'FIXED_FEE_PLACEMENT', 'PERCENTAGE_FEE_PLACEMENT', 'RETAINER_RECRUITMENT']} value={invForm.category} onChange={(e) => setInvForm((p) => ({ ...p, category: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InputField id="ci-nm" label="Billing Contact" required value={invForm.payerName} onChange={(e) => setInvForm((p) => ({ ...p, payerName: e.target.value }))} />
            <InputField id="ci-em" label="Billing Email" type="email" required value={invForm.payerEmail} onChange={(e) => setInvForm((p) => ({ ...p, payerEmail: e.target.value }))} />
          </div>
          <InputField id="ci-ti" label="Invoice Title" required value={invForm.title} onChange={(e) => setInvForm((p) => ({ ...p, title: e.target.value }))} />
          <InputField id="ci-amt" label="Amount (INR)" type="number" min="1" required value={invForm.totalAmount} onChange={(e) => setInvForm((p) => ({ ...p, totalAmount: e.target.value }))} />
          <TextareaField id="ci-desc" label="Notes / Placement Reference" rows={2} value={invForm.description} onChange={(e) => setInvForm((p) => ({ ...p, description: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setInvModal(false)}>Cancel</Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* Record Verified Bank Transfer Modal */}
      <Modal open={Boolean(bankTarget)} onClose={() => setBankTarget(null)} title={`Record Verified Bank Transfer — ${bankTarget?.invoiceNumber || ''}`}>
        <form onSubmit={handleBankTransfer} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <InputField id="bt-amt" label="Amount Received (INR)" type="number" min="1" required value={bankForm.amount} onChange={(e) => setBankForm((p) => ({ ...p, amount: e.target.value }))} />
            <SelectField id="bt-mode" label="Transfer Mode" options={['NEFT', 'RTGS', 'IMPS', 'WIRE', 'CHEQUE']} value={bankForm.transferMode} onChange={(e) => setBankForm((p) => ({ ...p, transferMode: e.target.value }))} />
          </div>
          <InputField id="bt-ref" label="UTR / Reference Number" required placeholder="Unique bank UTR reference" value={bankForm.referenceNumber} onChange={(e) => setBankForm((p) => ({ ...p, referenceNumber: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <InputField id="bt-bank" label="Bank Name" value={bankForm.bankName} onChange={(e) => setBankForm((p) => ({ ...p, bankName: e.target.value }))} />
            <InputField id="bt-date" label="Transfer Date" type="date" value={bankForm.transferDate} onChange={(e) => setBankForm((p) => ({ ...p, transferDate: e.target.value }))} />
          </div>
          <TextareaField id="bt-rem" label="Verification Remarks" rows={2} value={bankForm.remarks} onChange={(e) => setBankForm((p) => ({ ...p, remarks: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setBankTarget(null)}>Cancel</Button>
            <Button type="submit">Verify &amp; Record Payment</Button>
          </div>
        </form>
      </Modal>

      {/* Invoice Adjustment Modal */}
      <Modal open={Boolean(adjTarget)} onClose={() => setAdjTarget(null)} title={`Adjustment — ${adjTarget?.invoiceNumber || ''}`}>
        <form onSubmit={handleAdjustment} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <SelectField id="ad-ty" label="Type" options={['CREDIT_NOTE', 'FEE_ADJUSTMENT', 'REFUND']} value={adjForm.type} onChange={(e) => setAdjForm((p) => ({ ...p, type: e.target.value }))} />
            <InputField id="ad-am" label="Amount (INR)" type="number" min="1" required value={adjForm.amount} onChange={(e) => setAdjForm((p) => ({ ...p, amount: e.target.value }))} />
          </div>
          <TextareaField id="ad-rs" label="Reason" required rows={2} value={adjForm.reason} onChange={(e) => setAdjForm((p) => ({ ...p, reason: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setAdjTarget(null)}>Cancel</Button>
            <Button type="submit">Record Adjustment</Button>
          </div>
        </form>
      </Modal>

      {/* Refund Modal */}
      <Modal open={Boolean(refundTarget)} onClose={() => setRefundTarget(null)} title={`Refund — ${refundTarget?.receiptNumber || ''}`}>
        <form onSubmit={handleRefund} className="space-y-3.5">
          <InputField id="rf-am" label="Refund Amount (INR)" type="number" min="1" required value={refundForm.amount} onChange={(e) => setRefundForm((p) => ({ ...p, amount: e.target.value }))} />
          <TextareaField id="rf-rs" label="Reason" required rows={2} value={refundForm.reason} onChange={(e) => setRefundForm((p) => ({ ...p, reason: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setRefundTarget(null)}>Cancel</Button>
            <Button type="submit">Process Refund</Button>
          </div>
        </form>
      </Modal>

      <PaymentReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />
    </div>
  );
}
export default AdminPaymentsPage;
