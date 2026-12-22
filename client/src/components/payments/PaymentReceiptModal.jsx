import React from 'react';
import { CheckCircle2, Printer, ShieldCheck } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export function PaymentReceiptModal({ open, onClose, receipt }) {
  if (!receipt) return null;
  const isBank = receipt.gateway === 'BANK_TRANSFER';

  return (
    <Modal open={open} onClose={onClose} title="Company Payment Receipt" maxWidth="max-w-2xl">
      <div className="space-y-5">
        <div className="rounded-[16px] border-2 border-[#C6A96B] bg-[#F7F5EF] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E1D8] pb-5">
            <div>
              <img
                src={BRAND.logoHorizontal}
                alt="MMCG India Solution Private Limited"
                className="h-8 w-auto object-contain aspect-[1497/331]"
              />
              <p className="mt-2 text-[0.75rem] text-[#5D645F]">
                Official Verified Recruitment Invoice Receipt
              </p>
            </div>
            <div className="text-right">
              <Badge tone="emerald">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {receipt.status}
              </Badge>
              <p className="mt-2 tabular-nums text-[0.82rem] font-bold text-[#183B35]">
                {receipt.receiptNumber}
              </p>
              <p className="text-[0.72rem] text-[#7C6330]">
                {isBank
                  ? `Verified Bank Transfer (${receipt.bankTransferDetails?.transferMode || 'NEFT'})`
                  : `Razorpay ${receipt.gatewayMode || 'TEST'} Mode`}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 text-[0.85rem] sm:grid-cols-2">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#5D645F]">
                Employer Details
              </p>
              {receipt.organizationName && (
                <p className="mt-1 font-semibold text-[#183B35]">{receipt.organizationName}</p>
              )}
              <p className="text-[#252925]">{receipt.payerName}</p>
              <p className="text-[#5D645F]">{receipt.payerEmail}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#5D645F]">
                Transaction Date
              </p>
              <p className="mt-1 font-semibold text-[#183B35]">
                {new Date(receipt.paidAt || receipt.createdAt).toLocaleString()}
              </p>
              {isBank ? (
                <>
                  <p className="mt-1 text-[0.76rem] text-[#5D645F]">
                    UTR / Ref: <span className="tabular-nums font-medium text-[#183B35]">{receipt.bankTransferDetails?.referenceNumber}</span>
                  </p>
                  {receipt.bankTransferDetails?.bankName && (
                    <p className="text-[0.76rem] text-[#5D645F]">Bank: {receipt.bankTransferDetails.bankName}</p>
                  )}
                </>
              ) : (
                <>
                  <p className="mt-1 text-[0.76rem] text-[#5D645F]">
                    Order ID: <span className="tabular-nums font-medium text-[#183B35]">{receipt.razorpayOrderId}</span>
                  </p>
                  {receipt.razorpayPaymentId && (
                    <p className="text-[0.76rem] text-[#5D645F]">
                      Payment ID: <span className="tabular-nums font-medium text-[#183B35]">{receipt.razorpayPaymentId}</span>
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#E5E1D8] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#7C6330]">
                  {String(receipt.paymentCategory || '').replace(/_/g, ' ')}
                </p>
                <p className="mt-0.5 font-semibold text-[#183B35]">{receipt.itemTitle}</p>
                {receipt.isPartialPayment && (
                  <p className="text-[0.74rem] text-[#7C6330]">Partial Invoice Settlement</p>
                )}
              </div>
              <p className="tabular-nums font-display text-[1.5rem] font-bold text-[#183B35]">
                ₹{Number(receipt.amount || 0).toLocaleString('en-IN')}
              </p>
            </div>
            {receipt.refundedAmount > 0 && (
              <div className="mt-3 flex justify-between border-t border-[#F0EDE5] pt-2 text-[0.8rem] text-[#8B2E4D]">
                <span>Refunded Amount</span>
                <span className="tabular-nums font-semibold">
                  − ₹{Number(receipt.refundedAmount).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 text-[0.76rem] text-[#183B35]">
            <ShieldCheck className="h-4 w-4 text-[#C6A96B]" aria-hidden="true" />
            <span>
              {isBank
                ? `Manually verified against bank statement by ${receipt.bankTransferDetails?.verifiedByName || 'MMCG Super Admin'}.`
                : `Cryptographically verified via backend ${receipt.webhookVerified ? 'Razorpay Webhook' : 'HMAC-SHA256 Signature'}.`}{' '}
              Employer-paid recruitment services only.
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Download PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}
export default PaymentReceiptModal;
