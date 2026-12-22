import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { PortalUser } from '../models/PortalUser.js';
import { Course } from '../models/Course.js';
import { Invoice } from '../models/Invoice.js';
import { PaymentOrder } from '../models/PaymentOrder.js';
import { TrainingRegistration } from '../models/TrainingRegistration.js';
import { requireAdmin, requirePortal } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  createPaymentOrderSchema,
  verifyPaymentSchema,
  failPaymentSchema,
  createInvoiceSchema,
  refundRequestSchema,
  adminRefundSchema,
} from '../validation/schemas.js';
import {
  getPublicRazorpayConfig,
  createGatewayOrder,
  verifyCheckoutSignature,
  verifyWebhookSignature,
  initiateGatewayRefund,
} from '../services/razorpayService.js';
import { fulfillVerifiedPayment } from '../services/paymentFulfillmentService.js';
import { escapeCsvCell, generateReferenceId } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

/**
 * Dual-scope auth helper strictly for receipt lookup (either payer owner OR any SUPER_ADMIN).
 */
async function resolveActor(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  try {
    const decoded = jwt.verify(header.slice(7).trim(), env.jwtSecret);
    if (decoded.scope === 'ADMIN') {
      const admin = await Admin.findById(decoded.sub);
      if (!admin || !admin.isActive || admin.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ message: 'Forbidden.' });
      }
      req.admin = admin;
      return next();
    }
    if (decoded.scope === 'PORTAL') {
      const user = await PortalUser.findById(decoded.sub);
      if (!user || user.accountStatus !== 'ACTIVE') {
        return res.status(401).json({ message: 'Portal account unavailable.' });
      }
      req.portalUser = user;
      return next();
    }
    return res.status(403).json({ message: 'Forbidden.' });
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

/* ============================================================
   PUBLIC SAFE CONFIG (NEVER exposes secrets)
   ============================================================ */
router.get('/config', (_req, res) => {
  res.json(getPublicRazorpayConfig());
});

/* ============================================================
   PORTAL PAYMENT FLOWS (Student, College, Corporate)
   ============================================================ */
router.post(
  '/orders',
  requirePortal(),
  validateBody(createPaymentOrderSchema),
  async (req, res, next) => {
    try {
      const user = req.portalUser;
      const data = req.validatedBody;

      // Idempotency guard: return existing order if same key was already submitted by this user
      if (data.idempotencyKey) {
        const existingOrder = await PaymentOrder.findOne({
          idempotencyKey: data.idempotencyKey,
          payerUser: user._id,
        }).lean();
        if (existingOrder) {
          return res.status(200).json({
            order: existingOrder,
            razorpay: getPublicRazorpayConfig(),
            idempotent: true,
          });
        }
      }

      let amountInr = 0;
      let itemTitle = '';
      let paymentCategory = '';
      let courseDoc = null;
      let invoiceDoc = null;
      let isPartialPayment = false;

      if (data.purpose === 'COURSE') {
        if (user.role !== 'STUDENT') {
          return res.status(403).json({ message: 'Only student accounts can enroll in courses via checkout.' });
        }
        if (!data.courseId) {
          return res.status(400).json({ message: 'courseId is required.' });
        }
        courseDoc = await Course.findOne({ _id: data.courseId, isActive: true });
        if (!courseDoc) {
          return res.status(404).json({ message: 'Training program not found.' });
        }
        // Authoritative backend fee calculation — never trust client-provided amount
        if (!courseDoc.feeAmount || courseDoc.feeAmount <= 0) {
          return res.status(400).json({ message: 'This course is free; please enroll directly.' });
        }

        const alreadyPaid = await TrainingRegistration.findOne({
          course: courseDoc._id,
          portalUser: user._id,
          paymentStatus: 'PAID',
          status: { $ne: 'CANCELLED' },
        });
        if (alreadyPaid) {
          return res.status(409).json({ message: 'You have already paid and enrolled in this program.' });
        }

        amountInr = Number(courseDoc.feeAmount);
        itemTitle = courseDoc.title;
        paymentCategory = courseDoc.programType || 'TRAINING_PROGRAM';
      } else {
        // INVOICE payment (supports full and partial payments for College / Corporate / Student)
        if (!data.invoiceId) {
          return res.status(400).json({ message: 'invoiceId is required.' });
        }
        invoiceDoc = await Invoice.findById(data.invoiceId);
        if (!invoiceDoc) {
          return res.status(404).json({ message: 'Invoice not found.' });
        }
        // Ensure invoice belongs to this user or their email
        const ownerMatch =
          (invoiceDoc.payerUser && String(invoiceDoc.payerUser) === String(user._id)) ||
          invoiceDoc.payerEmail === user.email;
        if (!ownerMatch) {
          return res.status(403).json({ message: 'You do not have permission to pay this invoice.' });
        }
        if (invoiceDoc.status === 'PAID' || invoiceDoc.status === 'CANCELLED') {
          return res.status(409).json({ message: `Invoice is already ${invoiceDoc.status}.` });
        }

        const remaining = Math.max(0, Number(invoiceDoc.totalAmount) - Number(invoiceDoc.paidAmount || 0));
        if (remaining <= 0) {
          return res.status(409).json({ message: 'Invoice has no remaining balance.' });
        }

        if (data.amount !== undefined && data.amount !== null) {
          if (data.amount > remaining) {
            return res.status(400).json({
              message: `Amount exceeds remaining balance of INR ${remaining}.`,
            });
          }
          if (data.amount < remaining && !invoiceDoc.allowPartialPayment) {
            return res.status(400).json({
              message: 'This invoice requires full payment.',
            });
          }
          amountInr = Number(data.amount);
          isPartialPayment = amountInr < remaining;
        } else {
          amountInr = remaining;
        }

        itemTitle = `${invoiceDoc.invoiceNumber} — ${invoiceDoc.title}`;
        paymentCategory = invoiceDoc.category;
      }

      const amountPaise = Math.round(amountInr * 100);
      const receiptNumber = generateReferenceId('RCP');

      const gw = await createGatewayOrder({
        amountPaise,
        currency: 'INR',
        receipt: receiptNumber,
        notes: {
          payerType: user.role === 'INDUSTRY' ? 'CORPORATE' : user.role,
          itemTitle: itemTitle.slice(0, 120),
        },
      });

      const order = await PaymentOrder.create({
        receiptNumber,
        idempotencyKey: data.idempotencyKey || undefined,
        gateway: 'RAZORPAY',
        gatewayMode: gw.mode || 'TEST',
        razorpayOrderId: gw.orderId,
        payerType: user.role === 'INDUSTRY' ? 'CORPORATE' : user.role,
        payerUser: user._id,
        payerName: user.fullName,
        payerEmail: user.email,
        payerPhone: user.phone || '',
        organizationName: user.organizationName || '',
        paymentCategory,
        itemTitle,
        course: courseDoc?._id || null,
        invoice: invoiceDoc?._id || null,
        amount: amountInr,
        amountPaise,
        currency: 'INR',
        isPartialPayment,
        status: 'CREATED',
        auditLog: [
          {
            event: 'ORDER_CREATED',
            actor: `${user.fullName} (${user.role})`,
            details: `Created Razorpay order ${gw.orderId} for INR ${amountInr} (${gw.mode} mode)`,
            at: new Date(),
          },
        ],
      });

      return res.status(201).json({
        order,
        razorpay: getPublicRazorpayConfig(),
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/verify',
  requirePortal(),
  validateBody(verifyPaymentSchema),
  async (req, res, next) => {
    try {
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.validatedBody;
      const order = await PaymentOrder.findOne({ razorpayOrderId });
      if (!order) {
        return res.status(404).json({ message: 'Payment order not found.' });
      }
      if (String(order.payerUser) !== String(req.portalUser._id)) {
        return res.status(403).json({ message: 'You cannot verify another user payment order.' });
      }

      const valid = verifyCheckoutSignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature,
      });

      if (!valid) {
        order.auditLog.push({
          event: 'INVALID_SIGNATURE_REJECTED',
          actor: req.portalUser.fullName,
          details: `Rejected invalid signature for payment ${razorpayPaymentId}`,
          at: new Date(),
        });
        await order.save();
        return res.status(400).json({ message: 'Payment signature verification failed. Payment NOT marked as received.' });
      }

      const result = await fulfillVerifiedPayment({
        paymentOrder: order,
        razorpayPaymentId,
        viaWebhook: false,
        actorLabel: `${req.portalUser.fullName} (Signature Verified)`,
      });

      return res.json({
        verified: true,
        alreadyProcessed: result.alreadyProcessed,
        order: result.paymentOrder,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/orders/:id/fail',
  requirePortal(),
  validateBody(failPaymentSchema),
  async (req, res, next) => {
    try {
      const order = await PaymentOrder.findOne({ _id: req.params.id, payerUser: req.portalUser._id });
      if (!order) return res.status(404).json({ message: 'Payment order not found.' });
      if (['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
        return res.status(409).json({ message: 'Cannot mark a captured payment as failed.' });
      }
      order.status = 'FAILED';
      order.failureReason = req.validatedBody.reason || 'Payment failed at gateway.';
      order.auditLog.push({
        event: 'PAYMENT_FAILED',
        actor: req.portalUser.fullName,
        details: order.failureReason,
        at: new Date(),
      });
      await order.save();
      return res.json({ order });
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/orders/:id/cancel', requirePortal(), async (req, res, next) => {
  try {
    const order = await PaymentOrder.findOne({ _id: req.params.id, payerUser: req.portalUser._id });
    if (!order) return res.status(404).json({ message: 'Payment order not found.' });
    if (['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
      return res.status(409).json({ message: 'Cannot cancel a captured payment.' });
    }
    order.status = 'CANCELLED';
    order.auditLog.push({
      event: 'PAYMENT_CANCELLED',
      actor: req.portalUser.fullName,
      details: 'Checkout cancelled by user.',
      at: new Date(),
    });
    await order.save();
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

router.get('/my-history', requirePortal(), async (req, res, next) => {
  try {
    const user = req.portalUser;
    const [orders, invoices] = await Promise.all([
      PaymentOrder.find({ payerUser: user._id })
        .populate('course', 'title category')
        .populate('invoice', 'invoiceNumber title totalAmount paidAmount status')
        .sort({ createdAt: -1 })
        .lean(),
      Invoice.find({
        $or: [{ payerUser: user._id }, { payerEmail: user.email }],
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);
    res.json({ orders, invoices });
  } catch (err) {
    next(err);
  }
});

router.get('/receipt/:id', resolveActor, async (req, res, next) => {
  try {
    const order = await PaymentOrder.findById(req.params.id)
      .populate('course', 'title category programType')
      .populate('invoice', 'invoiceNumber title totalAmount paidAmount status')
      .lean();
    if (!order) return res.status(404).json({ message: 'Receipt not found.' });
    if (req.portalUser && String(order.payerUser) !== String(req.portalUser._id)) {
      return res.status(403).json({ message: 'Access denied.' });
    }
    if (!['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
      return res.status(400).json({ message: 'Receipts are available only for verified payments.' });
    }
    return res.json({ receipt: order });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/orders/:id/refund-request',
  requirePortal(),
  validateBody(refundRequestSchema),
  async (req, res, next) => {
    try {
      const order = await PaymentOrder.findOne({ _id: req.params.id, payerUser: req.portalUser._id });
      if (!order) return res.status(404).json({ message: 'Payment not found.' });
      if (!['CAPTURED', 'PARTIALLY_REFUNDED'].includes(order.status)) {
        return res.status(400).json({ message: 'Only verified captured payments can request a refund.' });
      }
      const maxRefundable = Math.max(0, order.amount - (order.refundedAmount || 0));
      const reqAmount = req.validatedBody.amount ? Math.min(maxRefundable, req.validatedBody.amount) : maxRefundable;
      if (reqAmount <= 0) {
        return res.status(400).json({ message: 'Payment is already fully refunded.' });
      }
      order.refunds.push({
        refundCode: generateReferenceId('RFD'),
        amount: reqAmount,
        reason: req.validatedBody.reason,
        status: 'REQUESTED',
        requestedByName: req.portalUser.fullName,
        requestedAt: new Date(),
      });
      order.status = 'REFUND_REQUESTED';
      order.auditLog.push({
        event: 'REFUND_REQUESTED',
        actor: req.portalUser.fullName,
        details: `Requested refund of INR ${reqAmount}: ${req.validatedBody.reason}`,
        at: new Date(),
      });
      await order.save();
      return res.status(201).json({ order });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   RAZORPAY WEBHOOK (Raw-body HMAC-SHA256 verified)
   ============================================================ */
router.post('/webhook', async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody;
    if (!verifyWebhookSignature({ rawBody, signature })) {
      return res.status(401).json({ message: 'Invalid webhook signature.' });
    }

    const event = req.body?.event || '';
    const paymentEntity = req.body?.payload?.payment?.entity;

    if (event === 'payment.captured' && paymentEntity?.order_id) {
      const order = await PaymentOrder.findOne({ razorpayOrderId: paymentEntity.order_id });
      if (order) {
        await fulfillVerifiedPayment({
          paymentOrder: order,
          razorpayPaymentId: paymentEntity.id,
          viaWebhook: true,
          actorLabel: 'Razorpay Webhook',
        });
      }
    } else if (event === 'payment.failed' && paymentEntity?.order_id) {
      const order = await PaymentOrder.findOne({ razorpayOrderId: paymentEntity.order_id });
      if (order && !['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
        order.status = 'FAILED';
        order.failureReason = paymentEntity.error_description || 'Payment failed (webhook).';
        order.auditLog.push({
          event: 'WEBHOOK_PAYMENT_FAILED',
          actor: 'Razorpay Webhook',
          details: order.failureReason,
          at: new Date(),
        });
        await order.save();
      }
    }

    return res.json({ received: true });
  } catch (err) {
    return next(err);
  }
});

/* ============================================================
   EQUAL 4-FOUNDER SUPER_ADMIN PAYMENT MANAGEMENT
   ============================================================ */
router.get('/admin/overview', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [orders, invoices] = await Promise.all([
      PaymentOrder.find({}).lean(),
      Invoice.find({}).lean(),
    ]);

    const capturedStatuses = new Set(['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED']);
    let collectedRevenue = 0;
    let totalRefunded = 0;
    let successfulCount = 0;
    let failedCount = 0;
    let cancelledCount = 0;
    let pendingOrdersCount = 0;
    let refundRequestsCount = 0;

    for (const o of orders) {
      if (capturedStatuses.has(o.status)) {
        collectedRevenue += Number(o.amount) || 0;
        totalRefunded += Number(o.refundedAmount) || 0;
        successfulCount += 1;
      }
      if (o.status === 'FAILED') failedCount += 1;
      if (o.status === 'CANCELLED') cancelledCount += 1;
      if (o.status === 'CREATED' || o.status === 'ATTEMPTED') pendingOrdersCount += 1;
      if (o.status === 'REFUND_REQUESTED' || (o.refunds || []).some((r) => r.status === 'REQUESTED')) {
        refundRequestsCount += 1;
      }
    }

    const pendingInvoicesAmount = invoices
      .filter((i) => ['PENDING', 'PARTIALLY_PAID'].includes(i.status))
      .reduce((sum, i) => sum + Math.max(0, Number(i.totalAmount) - Number(i.paidAmount || 0)), 0);

    res.json({
      gateway: getPublicRazorpayConfig(),
      stats: {
        collectedRevenue,
        netCollectedRevenue: Math.max(0, collectedRevenue - totalRefunded),
        totalRefunded,
        successfulCount,
        pendingOrdersCount,
        pendingInvoicesCount: invoices.filter((i) => ['PENDING', 'PARTIALLY_PAID'].includes(i.status)).length,
        pendingInvoicesAmount,
        failedCount,
        cancelledCount,
        refundRequestsCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/orders', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'ALL') filter.status = String(req.query.status);
    if (req.query.payerType && req.query.payerType !== 'ALL') filter.payerType = String(req.query.payerType);
    if (req.query.search) {
      const escaped = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { receiptNumber: regex },
        { razorpayOrderId: regex },
        { razorpayPaymentId: regex },
        { payerName: regex },
        { payerEmail: regex },
        { itemTitle: regex },
      ];
    }
    const orders = await PaymentOrder.find(filter)
      .populate('course', 'title category')
      .populate('invoice', 'invoiceNumber title totalAmount paidAmount status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/invoices', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const invoices = await Invoice.find({}).sort({ createdAt: -1 }).lean();
    res.json({ invoices });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/admin/invoices',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createInvoiceSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      let payerUser = data.payerUser || null;
      if (!payerUser && data.payerEmail) {
        const matched = await PortalUser.findOne({ email: data.payerEmail }).select('_id').lean();
        if (matched) payerUser = matched._id;
      }

      const invoice = await Invoice.create({
        invoiceNumber: generateReferenceId('INV'),
        payerType: data.payerType,
        category: data.category,
        payerUser,
        payerName: data.payerName,
        payerEmail: data.payerEmail,
        organizationName: data.organizationName || '',
        title: data.title,
        description: data.description || '',
        totalAmount: data.totalAmount,
        paidAmount: 0,
        allowPartialPayment: data.allowPartialPayment !== false,
        status: 'PENDING',
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        createdBy: req.admin._id,
        createdByName: req.admin.fullName,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'INVOICE_CREATED',
        targetType: 'Invoice',
        targetId: invoice.invoiceNumber,
        summary: `${req.admin.fullName} issued invoice ${invoice.invoiceNumber} (INR ${invoice.totalAmount}) to ${invoice.organizationName || invoice.payerName}`,
      });

      res.status(201).json({ invoice });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/admin/orders/:id/refund',
  requireAdmin('SUPER_ADMIN'),
  validateBody(adminRefundSchema),
  async (req, res, next) => {
    try {
      const order = await PaymentOrder.findById(req.params.id);
      if (!order) return res.status(404).json({ message: 'Payment order not found.' });
      if (!['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED'].includes(order.status)) {
        return res.status(400).json({ message: 'Only captured payments can be refunded.' });
      }
      const maxRefundable = Math.max(0, order.amount - (order.refundedAmount || 0));
      const refundAmount = req.validatedBody.amount ? Number(req.validatedBody.amount) : maxRefundable;
      if (refundAmount <= 0 || refundAmount > maxRefundable) {
        return res.status(400).json({
          message: `Refund amount must be between INR 1 and INR ${maxRefundable}.`,
        });
      }

      const gwRefund = await initiateGatewayRefund({
        paymentId: order.razorpayPaymentId,
        amountPaise: Math.round(refundAmount * 100),
        notes: { reason: req.validatedBody.reason, founder: req.admin.fullName },
      });

      // Mark any matching pending refund request as PROCESSED or push new refund record
      const pendingReq = order.refunds.find((r) => r.status === 'REQUESTED');
      if (pendingReq) {
        pendingReq.amount = refundAmount;
        pendingReq.razorpayRefundId = gwRefund.refundId;
        pendingReq.status = 'PROCESSED';
        pendingReq.processedBy = req.admin._id;
        pendingReq.processedByName = req.admin.fullName;
        pendingReq.processedAt = new Date();
      } else {
        order.refunds.push({
          refundCode: generateReferenceId('RFD'),
          razorpayRefundId: gwRefund.refundId,
          amount: refundAmount,
          reason: req.validatedBody.reason,
          status: 'PROCESSED',
          requestedByName: req.admin.fullName,
          processedBy: req.admin._id,
          processedByName: req.admin.fullName,
          processedAt: new Date(),
        });
      }

      order.refundedAmount = (order.refundedAmount || 0) + refundAmount;
      order.status = order.refundedAmount >= order.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
      order.auditLog.push({
        event: 'PAYMENT_REFUNDED',
        actor: req.admin.fullName,
        details: `Processed refund ${gwRefund.refundId} of INR ${refundAmount}: ${req.validatedBody.reason}`,
        at: new Date(),
      });
      await order.save();

      if (order.registration && order.status === 'REFUNDED') {
        await TrainingRegistration.findByIdAndUpdate(order.registration, {
          $set: { paymentStatus: 'REFUNDED', status: 'CANCELLED' },
        });
      }

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'PAYMENT_REFUNDED',
        targetType: 'PaymentOrder',
        targetId: order.receiptNumber,
        summary: `${req.admin.fullName} refunded INR ${refundAmount} on ${order.receiptNumber}`,
      });

      return res.json({ order });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/admin/export/csv', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const orders = await PaymentOrder.find({}).sort({ createdAt: -1 }).lean();
    const headers = [
      'Receipt Number',
      'Gateway Mode',
      'Status',
      'Payer Type',
      'Payer Name',
      'Email',
      'Item / Invoice',
      'Amount (INR)',
      'Refunded (INR)',
      'Razorpay Order ID',
      'Razorpay Payment ID',
      'Signature Verified',
      'Webhook Verified',
      'Date',
    ];
    const rows = orders.map((o) =>
      [
        o.receiptNumber,
        o.gatewayMode,
        o.status,
        o.payerType,
        o.payerName,
        o.payerEmail,
        o.itemTitle,
        o.amount,
        o.refundedAmount || 0,
        o.razorpayOrderId,
        o.razorpayPaymentId || '',
        o.razorpaySignatureVerified ? 'Yes' : 'No',
        o.webhookVerified ? 'Yes' : 'No',
        new Date(o.createdAt).toISOString(),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mmcg-payments-report.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export default router;
