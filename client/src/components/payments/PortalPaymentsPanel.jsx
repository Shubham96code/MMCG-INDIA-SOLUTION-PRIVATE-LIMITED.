import React, { useEffect, useState } from 'react';
import { CreditCard, CheckCircle2, FileText, RotateCcw } from 'lucide-react';
import {
  getMyPaymentHistory,
  createPaymentOrder,
  requestPaymentRefund,
  verifyPaymentOrder,
  markPaymentCancelled,
  markPaymentFailed,
  loadRazorpayScript,
} from '../../services/paymentService';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { Modal } from '../ui/Modal';
import { InputField, TextareaField } from '../ui/FormFields';
import { PaymentReceiptModal } from './PaymentReceiptModal';
import { RazorpayCheckoutModal } from './RazorpayCheckoutModal';

const formatInr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const STATUS_TONE = {
  CAPTURED: 'emerald',
  CREATED: 'ivory',
  FAILED: 'pink',
  CANCELLED: 'neutral',
  REFUND_REQUESTED: 'gold',
  PARTIALLY_REFUNDED: 'gold',
  REFUNDED: 'neutral',
  PENDING: 'gold',
  PARTIALLY_PAID: 'ivory',
  PAID: 'emerald',
};

export function PortalPaymentsPanel({ mode = 'STUDENT', onPaymentVerified }) {
  const [orders, setOrders] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [partialInputs, setPartialInputs] = useState({});

  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundReason, setRefundReason] = useState('');

  const notify = (msg) => {
    setError('');
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await getMyPaymentHistory();
      setOrders(res.orders || []);
      setInvoices(res.invoices || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handlePayInvoice = async (invoice, customAmount) => {
    setError('');
    try {
      const payload = {
        purpose: 'INVOICE',
        invoiceId: invoice._id,
        idempotencyKey: `inv-${invoice._id}-${Date.now()}`,
      };
      if (customAmount && Number(customAmount) > 0) {
        payload.amount = Number(customAmount);
      }
      const res = await createPaymentOrder(payload);

      if (res.razorpay?.configured && res.razorpay?.keyId) {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: res.razorpay.keyId,
            amount: res.order.amountPaise,
            currency: 'INR',
            name: 'MMCG India Solution Private Limited',
            description: res.order.itemTitle,
            order_id: res.order.razorpayOrderId,
            prefill: { name: res.order.payerName, email: res.order.payerEmail },
            handler: async (resp) => {
              const verified = await verifyPaymentOrder({
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
              });
              setReceipt(verified.order);
              notify('Payment verified and invoice updated!');
              await loadHistory();
              onPaymentVerified?.();
            },
            modal: {
              ondismiss: async () => {
                await markPaymentCancelled(res.order._id);
                await loadHistory();
              },
            },
            theme: { color: '#183B35' },
          });
          rzp.on('payment.failed', async (resp) => {
            await markPaymentFailed(res.order._id, resp?.error?.description || 'Payment failed');
            setError(resp?.error?.description || 'Payment failed.');
            await loadHistory();
          });
          rzp.open();
          return;
        }
      }

      setCheckoutOrder(res.order);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Unable to start payment.');
    }
  };

  const handleRequestRefund = async (e) => {
    e.preventDefault();
    if (!refundTarget || !refundReason.trim()) return;
    try {
      await requestPaymentRefund(refundTarget._id, { reason: refundReason.trim() });
      setRefundTarget(null);
      setRefundReason('');
      notify('Refund request submitted to MMCG co-founders.');
      await loadHistory();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit refund request.');
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Invoices Section */}
      {(mode !== 'STUDENT' || invoices.length > 0) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#7C6330]" aria-hidden="true" />
            <h2 className="text-[1.08rem] font-semibold text-[#183B35]">
              {mode === 'COLLEGE'
                ? 'Institutional Invoices & Contracts'
                : mode === 'CORPORATE'
                ? 'Recruitment, Training & Partnership Invoices'
                : 'Assigned Invoices'}
            </h2>
          </div>

          {invoices.length === 0 ? (
            <div className="rounded-[16px] border border-[#E5E1D8] bg-white p-8 text-center text-sm text-[#5D645F]">
              No pending invoices issued yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {invoices.map((inv) => {
                const remaining = Math.max(0, Number(inv.totalAmount) - Number(inv.paidAmount || 0));
                const pct = inv.totalAmount > 0 ? Math.min(100, Math.round(((inv.paidAmount || 0) / inv.totalAmount) * 100)) : 0;
                const val = partialInputs[inv._id] ?? '';
                return (
                  <div key={inv._id} className="rounded-[16px] border border-[#E5E1D8] bg-white p-5">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums text-[0.76rem] font-bold text-[#7C6330]">{inv.invoiceNumber}</span>
                          <Badge tone={STATUS_TONE[inv.status] || 'neutral'}>{inv.status}</Badge>
                          <Badge tone="ivory">{inv.category.replace(/_/g, ' ')}</Badge>
                        </div>
                        <h3 className="text-[1.05rem] font-semibold text-[#183B35]">{inv.title}</h3>
                        {inv.description && <p className="text-[0.83rem] text-[#5D645F]">{inv.description}</p>}
                        <div className="mt-2 max-w-sm">
                          <div className="flex justify-between text-[0.74rem] text-[#5D645F]">
                            <span>Paid: <strong className="text-[#183B35]">{formatInr(inv.paidAmount)}</strong></span>
                            <span>Total: <strong className="text-[#183B35]">{formatInr(inv.totalAmount)}</strong></span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#F7F5EF]">
                            <div className="h-full rounded-full bg-[#183B35]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>

                      {remaining > 0 && inv.status !== 'CANCELLED' && (
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          {inv.allowPartialPayment && (
                            <input
                              type="number"
                              min="1"
                              max={remaining}
                              placeholder={`Partial (max ${remaining})`}
                              value={val}
                              onChange={(e) => setPartialInputs((p) => ({ ...p, [inv._id]: e.target.value }))}
                              className="h-10 w-44 rounded-[9px] border border-[#E5E1D8] bg-white px-3 text-[0.84rem] tabular-nums focus:border-[#183B35] focus:outline-none"
                            />
                          )}
                          <Button
                            size="sm"
                            onClick={() => handlePayInvoice(inv, val ? Number(val) : remaining)}
                          >
                            <CreditCard className="h-4 w-4" aria-hidden="true" />
                            Pay {val ? formatInr(val) : formatInr(remaining)}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Payment History Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[#183B35]" aria-hidden="true" />
          <h2 className="text-[1.08rem] font-semibold text-[#183B35]">Payment History &amp; Receipts</h2>
        </div>
        <div className="overflow-hidden rounded-[16px] border border-[#E5E1D8] bg-white">
          <DataTable
            label="Payment history"
            loading={loading}
            rows={orders}
            rowKey={(o) => o._id}
            emptyTitle="No payment transactions yet"
            emptyDescription="Completed, failed, and cancelled Razorpay checkout attempts appear here."
            columns={[
              { label: 'Receipt / Transaction ID' },
              { label: 'Item' },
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
                <td className="px-4 py-3 text-[0.84rem] text-[#252925]">{o.itemTitle}</td>
                <td className="px-4 py-3 tabular-nums font-bold text-[#183B35]">{formatInr(o.amount)}</td>
                <td className="px-4 py-3"><Badge tone={STATUS_TONE[o.status] || 'neutral'}>{o.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    {['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.status) && (
                      <Button size="sm" variant="secondary" onClick={() => setReceipt(o)}>
                        Receipt
                      </Button>
                    )}
                    {o.status === 'CAPTURED' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setRefundTarget(o);
                          setRefundReason('');
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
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

      <RazorpayCheckoutModal
        open={Boolean(checkoutOrder)}
        order={checkoutOrder}
        onSuccess={async (verifiedOrder) => {
          setCheckoutOrder(null);
          setReceipt(verifiedOrder);
          notify('Payment verified and invoice updated!');
          await loadHistory();
          onPaymentVerified?.();
        }}
        onFailure={async (msg) => {
          setCheckoutOrder(null);
          setError(msg || 'Payment failed.');
          await loadHistory();
        }}
        onCancel={async () => {
          setCheckoutOrder(null);
          notify('Checkout cancelled. No amount was recorded.');
          await loadHistory();
        }}
      />

      <PaymentReceiptModal open={Boolean(receipt)} onClose={() => setReceipt(null)} receipt={receipt} />

      <Modal open={Boolean(refundTarget)} onClose={() => setRefundTarget(null)} title={`Request Refund — ${refundTarget?.receiptNumber || ''}`}>
        <form onSubmit={handleRequestRefund} className="space-y-4">
          <p className="text-[0.84rem] text-[#5D645F]">
            Submit a refund request for <strong className="text-[#183B35]">{formatInr(refundTarget?.amount)}</strong>. All four MMCG co-founders can review and process refunds equally.
          </p>
          <TextareaField id="pr-rsn" label="Reason for Refund Request" required rows={3} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRefundTarget(null)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
export default PortalPaymentsPanel;
