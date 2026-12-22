import React, { useState } from 'react';
import { ShieldCheck, CreditCard, Smartphone, Landmark, Loader2, XCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  verifyPaymentOrder,
  markPaymentFailed,
  markPaymentCancelled,
} from '../../services/paymentService';

/**
 * Interactive Razorpay TEST MODE Checkout Modal.
 * Used when the backend operates in offline demo preview or test mode without live Razorpay key popup.
 * Clearly labeled as TEST MODE — never charges real money.
 */
export function RazorpayCheckoutModal({
  open,
  order,
  onSuccess,
  onFailure,
  onCancel,
}) {
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);

  if (!order) return null;

  const handleSuccess = async () => {
    setBusy(true);
    try {
      const paymentId = `pay_test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const res = await verifyPaymentOrder({
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: `sig_test_${order.razorpayOrderId}_${paymentId}`,
      });
      onSuccess?.(res.order);
    } catch (err) {
      onFailure?.(err?.response?.data?.message || err.message || 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleFail = async () => {
    setBusy(true);
    try {
      await markPaymentFailed(order._id, `Test payment failure simulated (${method}).`);
      onFailure?.('Payment failed at gateway. No amount was recorded and no enrollment occurred.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      await markPaymentCancelled(order._id);
      onCancel?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={handleCancel} title="Razorpay Secure Checkout (Test Mode)">
      <div className="space-y-5">
        <div className="rounded-[14px] border border-[#E4D3AA] bg-[#F6F0E2]/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.07em] text-[#7C6330]">
                MMCG India Solution Private Limited
              </p>
              <p className="mt-0.5 text-[0.95rem] font-semibold text-[#183B35]">{order.itemTitle}</p>
            </div>
            <Badge tone="gold">TEST MODE</Badge>
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-[#E4D3AA]/70 pt-3">
            <span className="text-[0.78rem] text-[#5D645F]">
              Order: <strong className="tabular-nums text-[#183B35]">{order.razorpayOrderId}</strong>
            </span>
            <span className="tabular-nums font-display text-[1.45rem] font-bold text-[#183B35]">
              ₹{Number(order.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div>
          <p className="text-[0.78rem] font-semibold text-[#183B35]">Select Payment Method</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
              { id: 'CARD', label: 'Card', icon: CreditCard },
              { id: 'NETBANKING', label: 'NetBanking', icon: Landmark },
            ].map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-[11px] border p-3 text-[0.78rem] font-semibold transition-colors ${
                    active
                      ? 'border-[#183B35] bg-[#183B35] text-white'
                      : 'border-[#E5E1D8] bg-white text-[#5D645F] hover:border-[#C6A96B]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-[#E5E1D8] bg-[#F7F5EF] p-3 text-[0.75rem] text-[#5D645F]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#183B35]" aria-hidden="true" />
          <p>
            No real charge occurs in <strong>TEST MODE</strong>. Use the controls below to test
            verified success, failed payment, and checkout cancellation flows.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={busy} onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={handleFail}
              className="border-[#fecaca] text-[#b91c1c] hover:bg-[#fef2f2]"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Simulate Fail
            </Button>
          </div>
          <Button variant="primary" size="md" disabled={busy} onClick={handleSuccess}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Pay ₹{Number(order.amount || 0).toLocaleString('en-IN')} (Verify Test)
          </Button>
        </div>
      </div>
    </Modal>
  );
}
export default RazorpayCheckoutModal;
