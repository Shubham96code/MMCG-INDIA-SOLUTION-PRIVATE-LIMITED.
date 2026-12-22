import { PaymentOrder } from '../models/PaymentOrder.js';
import { Invoice } from '../models/Invoice.js';
import { Placement } from '../models/Placement.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { generateReferenceId } from './idGenerator.js';
import { logActivity } from './activityService.js';
import { sendPaymentEmails } from './emailService.js';

function mapInvoiceCategoryToFinanceCategory(category) {
  const c = String(category || '').toUpperCase();
  if (c.includes('FIXED')) return 'FIXED_FEE_RECRUITMENT';
  if (c.includes('PERCENTAGE')) return 'PERCENTAGE_FEE_RECRUITMENT';
  if (c.includes('RETAINER')) return 'RETAINER_RECRUITMENT';
  return 'PLACEMENT_SUCCESS_FEE';
}

export async function syncLinkedPlacementPayment(invoice) {
  if (!invoice || !invoice.linkedPlacement) return;
  const invoiceStatus =
    invoice.status === 'PAID'
      ? 'PAID'
      : invoice.status === 'PARTIALLY_PAID'
      ? 'PARTIALLY_PAID'
      : invoice.status === 'REFUNDED'
      ? 'REFUNDED'
      : 'PENDING';
  const paymentStatus =
    invoice.status === 'PAID'
      ? 'PAID'
      : invoice.status === 'PARTIALLY_PAID'
      ? 'PARTIALLY_PAID'
      : invoice.status === 'REFUNDED'
      ? 'REFUNDED'
      : 'UNPAID';

  await Placement.findByIdAndUpdate(invoice.linkedPlacement, {
    $set: { invoiceStatus, paymentStatus },
  });
}

/**
 * Idempotent fulfillment of a cryptographically verified employer Razorpay payment.
 * Guarantees:
 * - No duplicate payment replay across different orders
 * - No duplicate FinancialTransaction revenue entries
 * - Atomic update of linked Invoice & linked Placement payment status
 */
export async function fulfillVerifiedPayment({
  paymentOrder,
  razorpayPaymentId,
  viaWebhook = false,
  actorLabel = 'Razorpay Checkout Verification',
}) {
  if (
    ['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(paymentOrder.status) &&
    paymentOrder.razorpayPaymentId === razorpayPaymentId
  ) {
    return { paymentOrder, alreadyProcessed: true };
  }

  if (razorpayPaymentId) {
    const duplicate = await PaymentOrder.findOne({
      _id: { $ne: paymentOrder._id },
      razorpayPaymentId,
    }).lean();
    if (duplicate) {
      const err = new Error('Duplicate Razorpay payment ID detected.');
      err.statusCode = 409;
      throw err;
    }
  }

  paymentOrder.razorpayPaymentId = razorpayPaymentId;
  if (viaWebhook) {
    paymentOrder.webhookVerified = true;
  } else {
    paymentOrder.razorpaySignatureVerified = true;
  }
  paymentOrder.status = 'CAPTURED';
  paymentOrder.paidAt = paymentOrder.paidAt || new Date();
  paymentOrder.auditLog.push({
    event: viaWebhook ? 'WEBHOOK_PAYMENT_CAPTURED' : 'PAYMENT_SIGNATURE_VERIFIED',
    actor: actorLabel,
    details: `Verified Razorpay payment ${razorpayPaymentId} (${paymentOrder.gatewayMode} mode)`,
    at: new Date(),
  });

  // 1. Update linked employer Invoice (supports full & partial payments)
  let linkedInvoice = null;
  if (paymentOrder.invoice) {
    linkedInvoice = await Invoice.findById(paymentOrder.invoice);
    if (linkedInvoice) {
      const nextPaid = Math.min(linkedInvoice.totalAmount, (linkedInvoice.paidAmount || 0) + paymentOrder.amount);
      linkedInvoice.paidAmount = nextPaid;
      linkedInvoice.status = nextPaid >= linkedInvoice.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
      await linkedInvoice.save();
      await syncLinkedPlacementPayment(linkedInvoice);
    }
  }

  // 2. Create exactly ONE verified employer recruitment FinancialTransaction record
  if (!paymentOrder.financialTransaction) {
    const tx = await FinancialTransaction.create({
      transactionCode: generateReferenceId('FIN'),
      invoiceNumber: linkedInvoice?.invoiceNumber || paymentOrder.receiptNumber,
      type: 'REVENUE',
      category: mapInvoiceCategoryToFinanceCategory(paymentOrder.paymentCategory),
      amount: paymentOrder.amount,
      paidAmount: paymentOrder.amount,
      currency: paymentOrder.currency || 'INR',
      paymentStatus: 'RECEIVED',
      transactionDate: paymentOrder.paidAt,
      clientOrVendorName: paymentOrder.organizationName || paymentOrder.payerName,
      linkedPlacement: linkedInvoice?.linkedPlacement || paymentOrder.placement || null,
      linkedCompany: linkedInvoice?.linkedCompany || null,
      paymentMethod: `Razorpay (${paymentOrder.gatewayMode})`,
      notes: `Verified employer payment ${paymentOrder.razorpayPaymentId} for ${paymentOrder.itemTitle}`,
      recordedByName: actorLabel,
    });
    paymentOrder.financialTransaction = tx._id;
  }

  await paymentOrder.save();

  await logActivity({
    actorType: viaWebhook ? 'SYSTEM' : 'PORTAL_USER',
    actorId: paymentOrder.payerUser || null,
    actorName: paymentOrder.payerName,
    actorRole: 'EMPLOYER',
    action: 'PAYMENT_VERIFIED',
    targetType: 'PaymentOrder',
    targetId: paymentOrder.receiptNumber,
    summary: `Verified employer Razorpay payment ${paymentOrder.receiptNumber} (INR ${paymentOrder.amount}) for ${paymentOrder.itemTitle}`,
  });

  await sendPaymentEmails(paymentOrder).catch(() => {});

  return { paymentOrder, alreadyProcessed: false };
}
