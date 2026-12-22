import crypto from 'node:crypto';
import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb, seedFourFounders } from './testHelper.js';
import { Course } from '../models/Course.js';
import { Job } from '../models/Job.js';
import { TrainingRegistration } from '../models/TrainingRegistration.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { setRazorpayClient } from '../services/razorpayService.js';
import { setEmailTransporter } from '../services/emailService.js';

const TEST_KEY_ID = 'rzp_test_mmcg_unit_123';
const TEST_KEY_SECRET = 'rzp_test_secret_mmcg_unit_456';
const TEST_WEBHOOK_SECRET = 'rzp_whsec_mmcg_unit_789';

let app;

function signCheckout(orderId, paymentId) {
  return crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function signWebhook(bodyString) {
  return crypto
    .createHmac('sha256', TEST_WEBHOOK_SECRET)
    .update(bodyString)
    .digest('hex');
}

async function loginAdmin(email) {
  const res = await request(app).post('/api/v1/admin/auth/login').send({
    email,
    password: 'FounderPass@123',
  });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function registerPortal(role, email, fullName = 'Test User', org = 'Test Org') {
  const res = await request(app).post('/api/v1/portal/auth/register').send({
    fullName,
    email,
    password: 'Password@123',
    role,
    organizationName: org,
    phone: '+919876543210',
  });
  expect(res.status).toBe(201);
  return { token: res.body.token, user: res.body.user };
}

beforeAll(async () => {
  process.env.RAZORPAY_MODE = 'test';
  process.env.RAZORPAY_KEY_ID = TEST_KEY_ID;
  process.env.RAZORPAY_KEY_SECRET = TEST_KEY_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;
  app = await startTestDb();
});

beforeEach(async () => {
  await clearTestDb();
  await seedFourFounders();
  setEmailTransporter(null);
  let seq = 1;
  setRazorpayClient({
    createOrder: vi.fn(async ({ amountPaise }) => ({
      orderId: `order_mock_${seq++}`,
      mode: 'TEST',
      raw: { amount: amountPaise },
    })),
    createRefund: vi.fn(async () => ({
      refundId: `rfnd_mock_${seq++}`,
      status: 'PROCESSED',
      mode: 'TEST',
    })),
  });
});

afterAll(async () => {
  setRazorpayClient(null);
  await stopTestDb();
});

describe('Razorpay Online Payment System — Security & Business Flows', () => {
  it('blocks direct free enrollment on paid courses, verifies HMAC signature, auto-enrolls student, and keeps job apps 100% free', async () => {
    const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'ok' });
    setEmailTransporter({ sendMail: sendMailMock });

    const student = await registerPortal('STUDENT', 'pay.student@example.com', 'Asha Student', 'ABC College');
    const course = await Course.create({
      slug: 'paid-fullstack-cohort',
      title: 'Full-Stack Web Development Readiness',
      category: 'Technical',
      summary: 'Paid hands-on training program with verified certification.',
      feeAmount: 4999,
      programType: 'TRAINING_PROGRAM',
    });
    const job = await Job.create({
      title: 'Junior Software Developer',
      companyName: 'Partner Tech',
      type: 'FULL_TIME',
      description: 'Open graduate role — must be 100% free to apply.',
      status: 'OPEN',
    });

    // 1. Public config exposes ONLY public keyId — never keySecret or webhookSecret
    const cfg = await request(app).get('/api/v1/payments/config');
    expect(cfg.status).toBe(200);
    expect(cfg.body.keyId).toBe(TEST_KEY_ID);
    expect(JSON.stringify(cfg.body)).not.toContain(TEST_KEY_SECRET);
    expect(JSON.stringify(cfg.body)).not.toContain(TEST_WEBHOOK_SECRET);

    // 2. Job application remains 100% FREE
    const jobApp = await request(app)
      .post('/api/v1/portal/student/applications')
      .set('Authorization', `Bearer ${student.token}`)
      .send({ jobId: String(job._id) });
    expect(jobApp.status).toBe(201);

    // 3. Attempting direct unpaid enrollment on paid course is blocked with 402
    const bypass = await request(app)
      .post('/api/v1/portal/student/registrations')
      .set('Authorization', `Bearer ${student.token}`)
      .send({ courseId: String(course._id) });
    expect(bypass.status).toBe(402);

    // 4. Create Razorpay order server-side (tampered client amount ignored!)
    const orderRes = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${student.token}`)
      .send({
        purpose: 'COURSE',
        courseId: String(course._id),
        amount: 1, // ignored — backend uses course.feeAmount (4999)
        idempotencyKey: 'idem-student-1',
      });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.order.amount).toBe(4999);
    expect(orderRes.body.order.amountPaise).toBe(499900);
    const rzpOrderId = orderRes.body.order.razorpayOrderId;

    // 5. Same idempotencyKey returns existing order without duplicating
    const dupOrder = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${student.token}`)
      .send({ purpose: 'COURSE', courseId: String(course._id), idempotencyKey: 'idem-student-1' });
    expect(dupOrder.status).toBe(200);
    expect(dupOrder.body.idempotent).toBe(true);
    expect(dupOrder.body.order.razorpayOrderId).toBe(rzpOrderId);

    // 6. Invalid signature rejected with 400 — NO enrollment & NO revenue recorded
    const badVerify = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${student.token}`)
      .send({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: 'pay_fake_1',
        razorpaySignature: 'deadbeefinvalid',
      });
    expect(badVerify.status).toBe(400);
    expect(await TrainingRegistration.countDocuments({ portalUser: student.user._id })).toBe(0);
    expect(await FinancialTransaction.countDocuments({})).toBe(0);

    // 7. Valid HMAC signature fulfills payment, auto-enrolls, records single revenue tx, sends emails
    const paymentId = 'pay_valid_1001';
    const goodSig = signCheckout(rzpOrderId, paymentId);
    const verifyRes = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${student.token}`)
      .send({ razorpayOrderId: rzpOrderId, razorpayPaymentId: paymentId, razorpaySignature: goodSig });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.verified).toBe(true);
    expect(verifyRes.body.order.status).toBe('CAPTURED');

    expect(await TrainingRegistration.countDocuments({ portalUser: student.user._id, status: 'ENROLLED', paymentStatus: 'PAID' })).toBe(1);
    expect(await FinancialTransaction.countDocuments({ type: 'REVENUE', paymentStatus: 'RECEIVED', amount: 4999 })).toBe(1);
    expect(sendMailMock).toHaveBeenCalledTimes(2);

    // 8. Re-verifying the same payment is idempotent (zero duplicate enrollments or revenue)
    const repeatVerify = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${student.token}`)
      .send({ razorpayOrderId: rzpOrderId, razorpayPaymentId: paymentId, razorpaySignature: goodSig });
    expect(repeatVerify.status).toBe(200);
    expect(repeatVerify.body.alreadyProcessed).toBe(true);
    expect(await FinancialTransaction.countDocuments({})).toBe(1);

    // 9. Receipt endpoint returns verified receipt
    const rcp = await request(app)
      .get(`/api/v1/payments/receipt/${orderRes.body.order._id}`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(rcp.status).toBe(200);
    expect(rcp.body.receipt.razorpayPaymentId).toBe(paymentId);
  });

  it('handles failed/cancelled orders without crediting revenue, verifies webhook HMAC, supports partial college invoices, and processes refunds', async () => {
    const founderToken = await loginAdmin('training@mmcg.test'); // Equal SUPER_ADMIN
    const college = await registerPortal('COLLEGE', 'tpo.pay@college.edu', 'Dr. TPO', 'Metro College');

    // Portal token strictly blocked from admin payment endpoints
    expect(
      (await request(app).get('/api/v1/payments/admin/overview').set('Authorization', `Bearer ${college.token}`)).status
    ).toBe(403);

    // Founder creates College Training Contract invoice (INR 100,000, partial allowed)
    const invRes = await request(app)
      .post('/api/v1/payments/admin/invoices')
      .set('Authorization', `Bearer ${founderToken}`)
      .send({
        payerType: 'COLLEGE',
        category: 'COLLEGE_TRAINING_CONTRACT',
        payerName: 'Dr. TPO',
        payerEmail: 'tpo.pay@college.edu',
        organizationName: 'Metro College',
        title: 'Semester-7 Placement Readiness Contract',
        totalAmount: 100000,
        allowPartialPayment: true,
      });
    expect(invRes.status).toBe(201);
    const invoiceId = invRes.body.invoice._id;

    // Overpayment rejected
    const over = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${college.token}`)
      .send({ purpose: 'INVOICE', invoiceId, amount: 150000 });
    expect(over.status).toBe(400);

    // Partial order 1: mark FAILED -> revenue remains 0
    const failOrder = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${college.token}`)
      .send({ purpose: 'INVOICE', invoiceId, amount: 40000 });
    expect(failOrder.status).toBe(201);
    const failMark = await request(app)
      .post(`/api/v1/payments/orders/${failOrder.body.order._id}/fail`)
      .set('Authorization', `Bearer ${college.token}`)
      .send({ reason: 'Bank declined' });
    expect(failMark.status).toBe(200);
    expect(failMark.body.order.status).toBe('FAILED');
    expect(await FinancialTransaction.countDocuments({})).toBe(0);

    // Partial order 2: cancel -> revenue remains 0
    const cancelOrder = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${college.token}`)
      .send({ purpose: 'INVOICE', invoiceId, amount: 40000 });
    const cancelMark = await request(app)
      .post(`/api/v1/payments/orders/${cancelOrder.body.order._id}/cancel`)
      .set('Authorization', `Bearer ${college.token}`);
    expect(cancelMark.status).toBe(200);
    expect(cancelMark.body.order.status).toBe('CANCELLED');

    // Partial order 3: captured via verified WEBHOOK (INR 40,000)
    const partOrder = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${college.token}`)
      .send({ purpose: 'INVOICE', invoiceId, amount: 40000 });
    const rzpOrdId = partOrder.body.order.razorpayOrderId;
    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_wh_40000', order_id: rzpOrdId } } },
    });

    // Invalid webhook signature rejected with 401
    expect(
      (await request(app).post('/api/v1/payments/webhook').set('Content-Type', 'application/json').set('x-razorpay-signature', 'bad').send(webhookBody)).status
    ).toBe(401);

    // Valid webhook signature fulfills payment & marks invoice PARTIALLY_PAID
    const whRes = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', signWebhook(webhookBody))
      .send(webhookBody);
    expect(whRes.status).toBe(200);

    const history = await request(app)
      .get('/api/v1/payments/my-history')
      .set('Authorization', `Bearer ${college.token}`);
    expect(history.body.invoices[0].status).toBe('PARTIALLY_PAID');
    expect(history.body.invoices[0].paidAmount).toBe(40000);

    // College requests partial refund of INR 10,000; Founder 4 (equal SUPER_ADMIN) processes refund
    const rfdReq = await request(app)
      .post(`/api/v1/payments/orders/${partOrder.body.order._id}/refund-request`)
      .set('Authorization', `Bearer ${college.token}`)
      .send({ amount: 10000, reason: 'Adjusted batch headcount' });
    expect(rfdReq.status).toBe(201);
    expect(rfdReq.body.order.status).toBe('REFUND_REQUESTED');

    const founder4Token = await loginAdmin('operations@mmcg.test');
    const rfdProc = await request(app)
      .post(`/api/v1/payments/admin/orders/${partOrder.body.order._id}/refund`)
      .set('Authorization', `Bearer ${founder4Token}`)
      .send({ amount: 10000, reason: 'Approved batch adjustment refund' });
    expect(rfdProc.status).toBe(200);
    expect(rfdProc.body.order.status).toBe('PARTIALLY_REFUNDED');
    expect(rfdProc.body.order.refundedAmount).toBe(10000);

    const adminOv = await request(app)
      .get('/api/v1/payments/admin/overview')
      .set('Authorization', `Bearer ${founder4Token}`);
    expect(adminOv.body.stats.collectedRevenue).toBe(40000);
    expect(adminOv.body.stats.totalRefunded).toBe(10000);
    expect(adminOv.body.stats.netCollectedRevenue).toBe(30000);
    expect(adminOv.body.stats.failedCount).toBe(1);
    expect(adminOv.body.stats.cancelledCount).toBe(1);

    // Formula-safe CSV report
    const csvRes = await request(app)
      .get('/api/v1/payments/admin/export/csv')
      .set('Authorization', `Bearer ${founder4Token}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain('pay_wh_40000');
  });
});
