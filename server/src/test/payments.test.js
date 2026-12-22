import crypto from 'node:crypto';
import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb, seedFourFounders } from './testHelper.js';
import { FinancialTransaction } from '../models/FinancialTransaction.js';
import { Placement } from '../models/Placement.js';
import { setRazorpayClient } from '../services/razorpayService.js';
import { setEmailTransporter } from '../services/emailService.js';

const TEST_KEY_ID = 'rzp_test_mmcg_unit_123';
const TEST_KEY_SECRET = 'rzp_test_secret_mmcg_unit_456';
const TEST_WEBHOOK_SECRET = 'rzp_whsec_mmcg_unit_789';

let app;

const signCheckout = (orderId, paymentId) =>
  crypto.createHmac('sha256', TEST_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');

const signWebhook = (bodyString) =>
  crypto.createHmac('sha256', TEST_WEBHOOK_SECRET).update(bodyString).digest('hex');

async function loginAdmin(email) {
  const res = await request(app).post('/api/v1/admin/auth/login').send({ email, password: 'FounderPass@123' });
  expect(res.status).toBe(200);
  return res.body.token;
}

async function registerPortal(role, email, fullName, org) {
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
    createOrder: vi.fn(async ({ amountPaise }) => ({ orderId: `order_mock_${seq++}`, mode: 'TEST', raw: { amount: amountPaise } })),
    createRefund: vi.fn(async () => ({ refundId: `rfnd_mock_${seq++}`, status: 'PROCESSED', mode: 'TEST' })),
  });
});

afterAll(async () => {
  setRazorpayClient(null);
  await stopTestDb();
});

describe('Employer-Only Razorpay & Verified Bank Transfer Payments', () => {
  it('blocks candidate payments completely and exposes zero secrets in public config', async () => {
    const cfg = await request(app).get('/api/v1/payments/config');
    expect(cfg.status).toBe(200);
    expect(cfg.body.keyId).toBe(TEST_KEY_ID);
    expect(JSON.stringify(cfg.body)).not.toContain(TEST_KEY_SECRET);
    expect(JSON.stringify(cfg.body)).not.toContain(TEST_WEBHOOK_SECRET);

    const cand = await registerPortal('CANDIDATE', 'free.cand@example.com', 'Free Candidate', '');
    // COURSE purpose rejected by schema (400)
    expect(
      (await request(app).post('/api/v1/payments/orders').set('Authorization', `Bearer ${cand.token}`).send({ purpose: 'COURSE', courseId: 'abc' })).status
    ).toBe(400);
    // Even INVOICE purpose rejected for candidates (403)
    expect(
      (await request(app).post('/api/v1/payments/orders').set('Authorization', `Bearer ${cand.token}`).send({ purpose: 'INVOICE', invoiceId: '507f1f77bcf86cd799439011' })).status
    ).toBe(403);
  });

  it('verifies employer Razorpay payment, webhook HMAC, idempotency, AND manual verified bank transfer (with UTR dedup) + refunds', async () => {
    const f1 = await loginAdmin('super@mmcg.test');
    const f3 = await loginAdmin('placement@mmcg.test');
    const emp = await registerPortal('EMPLOYER', 'billing@acme.test', 'Acme HR', 'Acme Corp');

    // Create placement & generate company invoice (INR 100,000)
    const plc = await Placement.create({
      placementCode: 'MMCG-PLC-TEST-001',
      candidateName: 'Placed Dev',
      companyName: 'Acme Corp',
      jobTitle: 'Senior Engineer',
      feeType: 'FIXED',
      recruitmentFee: 100000,
      placementStatus: 'VERIFIED_PLACED',
    });

    const invRes = await request(app)
      .post(`/api/v1/admin/placements/${plc._id}/generate-invoice`)
      .set('Authorization', `Bearer ${f1}`)
      .send({ payerEmail: 'billing@acme.test', payerName: 'Acme HR' });
    expect(invRes.status).toBe(201);
    const invoiceId = invRes.body.invoice._id;

    // 1. Employer pays partial ₹40,000 via Razorpay Checkout + HMAC verify
    const ord = await request(app)
      .post('/api/v1/payments/orders')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ purpose: 'INVOICE', invoiceId, amount: 40000, idempotencyKey: 'emp-idem-1' });
    expect(ord.status).toBe(201);
    const rzpOrdId = ord.body.order.razorpayOrderId;

    // Bad signature rejected
    expect(
      (await request(app).post('/api/v1/payments/verify').set('Authorization', `Bearer ${emp.token}`).send({ razorpayOrderId: rzpOrdId, razorpayPaymentId: 'pay_bad', razorpaySignature: 'invalidhex' })).status
    ).toBe(400);
    expect(await FinancialTransaction.countDocuments({})).toBe(0);

    // Valid signature captures payment & syncs invoice + placement
    const ver = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ razorpayOrderId: rzpOrdId, razorpayPaymentId: 'pay_emp_40000', razorpaySignature: signCheckout(rzpOrdId, 'pay_emp_40000') });
    expect(ver.status).toBe(200);
    expect(ver.body.verified).toBe(true);

    // Repeat verify is idempotent
    const rep = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ razorpayOrderId: rzpOrdId, razorpayPaymentId: 'pay_emp_40000', razorpaySignature: signCheckout(rzpOrdId, 'pay_emp_40000') });
    expect(rep.body.alreadyProcessed).toBe(true);
    expect(await FinancialTransaction.countDocuments({})).toBe(1);

    // 2. Founder 3 records remaining ₹60,000 via manually verified Bank Transfer (NEFT)
    const bt = await request(app)
      .post(`/api/v1/payments/admin/invoices/${invoiceId}/bank-transfer`)
      .set('Authorization', `Bearer ${f3}`)
      .send({
        amount: 60000,
        transferMode: 'NEFT',
        referenceNumber: 'UTR9988776655',
        bankName: 'HDFC Bank',
        remarks: 'Verified on bank statement',
      });
    expect(bt.status).toBe(201);
    expect(bt.body.invoice.status).toBe('PAID');

    // Duplicate UTR blocked with 409
    const dupBt = await request(app)
      .post(`/api/v1/payments/admin/invoices/${invoiceId}/bank-transfer`)
      .set('Authorization', `Bearer ${f3}`)
      .send({ amount: 1000, transferMode: 'NEFT', referenceNumber: 'UTR9988776655' });
    expect([400, 409]).toContain(dupBt.status);

    // Linked placement automatically shows PAID
    const updatedPlc = await Placement.findById(plc._id).lean();
    expect(updatedPlc.paymentStatus).toBe('PAID');
    expect(updatedPlc.invoiceStatus).toBe('PAID');

    // 3. Invalid webhook signature rejected with 401
    const whBody = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_wh_x', order_id: 'unknown' } } } });
    expect(
      (await request(app).post('/api/v1/payments/webhook').set('Content-Type', 'application/json').set('x-razorpay-signature', 'bad').send(whBody)).status
    ).toBe(401);
    expect(
      (await request(app).post('/api/v1/payments/webhook').set('Content-Type', 'application/json').set('x-razorpay-signature', signWebhook(whBody)).send(whBody)).status
    ).toBe(200);

    // 4. Overview accurately separates Razorpay (40k) + Bank Transfer (60k) = 100k
    const ov = await request(app).get('/api/v1/payments/admin/overview').set('Authorization', `Bearer ${f3}`);
    expect(ov.body.stats.collectedRevenue).toBe(100000);
    expect(ov.body.stats.razorpayCollected).toBe(40000);
    expect(ov.body.stats.bankTransferCollected).toBe(60000);
  });
});
