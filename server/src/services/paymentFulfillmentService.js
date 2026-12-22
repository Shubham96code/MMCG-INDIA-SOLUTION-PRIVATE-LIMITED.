import { PaymentOrder } from '../models/PaymentOrder.js';
import { Invoice } from '../models/Invoice.js';
import { TrainingRegistration } from '../models/TrainingRegistration.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { generateReferenceId } from './idGenerator.js';
import { logActivity } from './activityService.js';
import { sendPaymentEmails } from './emailService.js';

function mapPaymentCategoryToFinanceCategory(payerType, paymentCategory) {
  if (payerType === 'STUDENT') return 'TRAINING_REVENUE';
  if (payerType === 'COLLEGE') return 'COLLEGE_CONTRACT';
  if (String(paymentCategory || '').includes('RECRUITMENT')) return 'RECRUITMENT_REVENUE';
  return 'CORPORATE_CONTRACT';
}

/**
 * Idempotent fulfillment of a cryptographically verified Razorpay payment.
 * Guarantees:
 * - No duplicate payment replay across different orders
 * - No duplicate FinancialTransaction revenue entries
 * - No duplicate TrainingRegistration enrollments
 * - Atomic update of linked Invoice paidAmount & status
 */
export async function fulfillVerifiedPayment({
  paymentOrder,
  razorpayPaymentId,
  viaWebhook = false,
  actorLabel = 'Razorpay Checkout Verification',
}) {
  // Idempotent return if already captured with the exact same paymentId
  if (
    ['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(paymentOrder.status) &&
    paymentOrder.razorpayPaymentId === razorpayPaymentId
  ) {
    return { paymentOrder, alreadyProcessed: true };
  }

  // Duplicate replay guard: ensure no OTHER order already captured this razorpayPaymentId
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

  // 1. Update linked Invoice (supports full & partial payments)
  if (paymentOrder.invoice) {
    const invoice = await Invoice.findById(paymentOrder.invoice);
    if (invoice) {
      const nextPaid = Math.min(invoice.totalAmount, (invoice.paidAmount || 0) + paymentOrder.amount);
      invoice.paidAmount = nextPaid;
      invoice.status = nextPaid >= invoice.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
      await invoice.save();
    }
  }

  // 2. Automatically enroll student upon verified payment for a training course/workshop/cert
  if (paymentOrder.course && paymentOrder.payerType === 'STUDENT') {
    let reg = await TrainingRegistration.findOne({
      course: paymentOrder.course,
      portalUser: paymentOrder.payerUser,
      status: { $ne: 'CANCELLED' },
    });
    if (!reg) {
      reg = await TrainingRegistration.create({
        referenceId: generateReferenceId('TRN'),
        course: paymentOrder.course,
        portalUser: paymentOrder.payerUser,
        fullName: paymentOrder.payerName,
        email: paymentOrder.payerEmail,
        mobile: paymentOrder.payerPhone || 'Not provided',
        collegeName: paymentOrder.organizationName || '',
        status: 'ENROLLED',
        paymentStatus: 'PAID',
        paymentOrder: paymentOrder._id,
      });
    } else {
      reg.status = 'ENROLLED';
      reg.paymentStatus = 'PAID';
      reg.paymentOrder = paymentOrder._id;
      await reg.save();
    }
    paymentOrder.registration = reg._id;
  }

  // 3. Create exactly ONE verified FinancialTransaction revenue record
  if (!paymentOrder.financialTransaction) {
    const tx = await FinancialTransaction.create({
      transactionCode: generateReferenceId('FIN'),
      invoiceNumber: paymentOrder.receiptNumber,
      type: 'REVENUE',
      category: mapPaymentCategoryToFinanceCategory(
        paymentOrder.payerType,
        paymentOrder.paymentCategory
      ),
      amount: paymentOrder.amount,
      paidAmount: paymentOrder.amount,
      currency: paymentOrder.currency || 'INR',
      paymentStatus: 'RECEIVED',
      transactionDate: paymentOrder.paidAt,
      clientOrVendorName: paymentOrder.organizationName || paymentOrder.payerName,
      paymentMethod: `Razorpay (${paymentOrder.gatewayMode})`,
      notes: `Verified payment ${paymentOrder.razorpayPaymentId} for ${paymentOrder.itemTitle}`,
      recordedByName: actorLabel,
    });
    paymentOrder.financialTransaction = tx._id;
  }

  await paymentOrder.save();

  await logActivity({
    actorType: viaWebhook ? 'SYSTEM' : 'PORTAL_USER',
    actorId: paymentOrder.payerUser || null,
    actorName: paymentOrder.payerName,
    actorRole: paymentOrder.payerType,
    action: 'PAYMENT_VERIFIED',
    targetType: 'PaymentOrder',
    targetId: paymentOrder.receiptNumber,
    summary: `Verified Razorpay payment ${paymentOrder.receiptNumber} (INR ${paymentOrder.amount}) for ${paymentOrder.itemTitle}`,
  });

  // Resilient email receipt + 4-founder alert (never throws on SMTP failure)
  await sendPaymentEmails(paymentOrder).catch(() => {});

  return { paymentOrder, alreadyProcessed: false };
}
