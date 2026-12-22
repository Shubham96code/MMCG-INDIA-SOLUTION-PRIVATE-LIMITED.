import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb, seedFourFounders } from './testHelper.js';
import { setEmailTransporter } from '../services/emailService.js';

let app;
let founders;

async function loginAdmin(email) {
  const res = await request(app).post('/api/v1/admin/auth/login').send({
    email,
    password: 'FounderPass@123',
  });
  expect(res.status).toBe(200);
  expect(res.body.admin.role).toBe('SUPER_ADMIN');
  return res.body.token;
}

beforeAll(async () => {
  app = await startTestDb();
});

beforeEach(async () => {
  await clearTestDb();
  setEmailTransporter(null);
  founders = await seedFourFounders();
});

afterAll(async () => {
  await stopTestDb();
});

describe('Equal 4-Founder Super Admin Security, Workflow & Accounting Integrity', () => {
  it('does not expose any public admin registration route', async () => {
    const res = await request(app).post('/api/v1/admin/auth/register').send({
      fullName: 'Attacker',
      email: 'bad@example.com',
      password: 'Password@123',
      role: 'SUPER_ADMIN',
    });
    expect(res.status).toBe(404);
  });

  it('blocks portal tokens from accessing admin CRM, deals, finance, and jobs', async () => {
    const reg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Student Tester',
      email: 'student.block@example.com',
      password: 'Password@123',
      role: 'STUDENT',
    });
    expect(reg.status).toBe(201);
    const portalToken = reg.body.token;

    for (const path of [
      '/api/v1/admin/analytics/overview',
      '/api/v1/admin/deals',
      '/api/v1/admin/finance/transactions',
      '/api/v1/admin/candidates',
      '/api/v1/admin/users',
    ]) {
      const res = await request(app).get(path).set('Authorization', `Bearer ${portalToken}`);
      expect(res.status).toBe(403);
    }
  });

  it('grants identical full SUPER_ADMIN access to all 4 independent founder accounts', async () => {
    const token1 = await loginAdmin('super@mmcg.test');
    const token2 = await loginAdmin('training@mmcg.test');
    const token3 = await loginAdmin('placement@mmcg.test');
    const token4 = await loginAdmin('operations@mmcg.test');

    // Founder 2 creates course, job, and views users equally
    const courseRes = await request(app)
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${token2}`)
      .send({
        title: 'Backend Node.js Readiness',
        category: 'Technical',
        summary: 'Practical API design and database fundamentals course.',
      });
    expect(courseRes.status).toBe(201);

    expect(
      (await request(app).get('/api/v1/admin/users').set('Authorization', `Bearer ${token2}`)).status
    ).toBe(200);

    const jobRes = await request(app)
      .post('/api/v1/admin/jobs')
      .set('Authorization', `Bearer ${token2}`)
      .send({
        title: 'Graduate Trainee Engineer',
        type: 'FULL_TIME',
        description: 'Campus recruitment mandate for final-year students.',
      });
    expect(jobRes.status).toBe(201);
    const jobId = jobRes.body.job._id;

    // Founder 3 creates partnership and deletes the job created by Founder 2 (zero hierarchy)
    const partRes = await request(app)
      .post('/api/v1/admin/partnerships')
      .set('Authorization', `Bearer ${token3}`)
      .send({
        type: 'COLLEGE',
        organizationName: 'City Engineering College',
        contactPerson: 'Prof. Joshi',
        officialEmail: 'tpo@cityeng.edu',
      });
    expect(partRes.status).toBe(201);

    const recRes = await request(app)
      .post(`/api/v1/admin/partnerships/${partRes.body.partnership._id}/records`)
      .set('Authorization', `Bearer ${token3}`)
      .send({
        recordType: 'TRAINING_BATCH',
        batchName: 'Sem-7 Placement Batch',
        courseTitle: 'Backend Node.js Readiness',
        studentCount: 45,
        status: 'PLANNED',
      });
    expect(recRes.status).toBe(201);
    expect(recRes.body.partnership.trainingBatches.length).toBe(1);

    const delJobRes = await request(app)
      .delete(`/api/v1/admin/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token3}`);
    expect(delJobRes.status).toBe(200);

    // Founder 4 accesses enquiries, assigns, notes, promotes to 9-stage deal, and exports CSV safely
    const enqRes = await request(app).post('/api/v1/enquiries').send({
      category: 'STUDENT',
      fullName: '=HYPERLINK("http://evil")',
      email: 'csvtest@example.com',
      mobile: '+919876543211',
      collegeName: 'Test College',
      qualification: 'B.Tech',
      interestedService: 'Student Training',
      interestedCourse: 'Backend Node.js Readiness',
      message: 'Testing CSV neutralization and workflow.',
      privacyConsent: true,
    });
    expect(enqRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/v1/admin/enquiries')
      .set('Authorization', `Bearer ${token4}`);
    expect(listRes.status).toBe(200);
    const enqId = listRes.body.enquiries[0]._id;

    const assignRes = await request(app)
      .patch(`/api/v1/admin/enquiries/${enqId}/assign`)
      .set('Authorization', `Bearer ${token4}`)
      .send({ adminId: String(founders.founder2._id) });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.enquiry.status).toBe('ASSIGNED');

    const promoteRes = await request(app)
      .post(`/api/v1/admin/enquiries/${enqId}/promote-deal`)
      .set('Authorization', `Bearer ${token4}`);
    expect(promoteRes.status).toBe(201);
    expect(promoteRes.body.deal.stage).toBe('LEAD');

    // Update deal with a proposed value — MUST NOT count as verified revenue!
    const updateDealRes = await request(app)
      .patch(`/api/v1/admin/deals/${promoteRes.body.deal._id}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ stage: 'PROPOSAL', proposedValue: 250000, note: 'Sent commercial proposal.' });
    expect(updateDealRes.status).toBe(200);
    expect(updateDealRes.body.deal.stage).toBe('PROPOSAL');

    const summaryBefore = await request(app)
      .get('/api/v1/admin/finance/summary')
      .set('Authorization', `Bearer ${token1}`);
    expect(summaryBefore.status).toBe(200);
    expect(summaryBefore.body.summary.receivedRevenue).toBe(0);
    expect(summaryBefore.body.summary.pendingReceivables).toBe(0);

    // Explicitly record verified revenue & expense transactions
    const revRes = await request(app)
      .post('/api/v1/admin/finance/transactions')
      .set('Authorization', `Bearer ${token2}`)
      .send({
        type: 'REVENUE',
        category: 'COLLEGE_CONTRACT',
        invoiceNumber: 'INV-2026-001',
        clientOrVendorName: 'City Engineering College',
        amount: 100000,
        paymentStatus: 'RECEIVED',
      });
    expect(revRes.status).toBe(201);

    const expRes = await request(app)
      .post('/api/v1/admin/finance/transactions')
      .set('Authorization', `Bearer ${token3}`)
      .send({
        type: 'EXPENSE',
        category: 'TRAINER_PAYOUT',
        clientOrVendorName: 'Lead Trainer Fee',
        amount: 30000,
        paymentStatus: 'PAID',
      });
    expect(expRes.status).toBe(201);

    const summaryAfter = await request(app)
      .get('/api/v1/admin/finance/summary')
      .set('Authorization', `Bearer ${token4}`);
    expect(summaryAfter.status).toBe(200);
    expect(summaryAfter.body.summary.receivedRevenue).toBe(100000);
    expect(summaryAfter.body.summary.totalExpenses).toBe(30000);
    expect(summaryAfter.body.summary.netProfit).toBe(70000);

    // CSV formula neutralization check
    const csvRes = await request(app)
      .get('/api/v1/admin/enquiries/export/csv')
      .set('Authorization', `Bearer ${token4}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain("'=HYPERLINK");

    // Verify individual founder attribution in activity logs
    const logsRes = await request(app)
      .get('/api/v1/admin/activity-logs')
      .set('Authorization', `Bearer ${token1}`);
    expect(logsRes.status).toBe(200);
    const actors = new Set(logsRes.body.logs.map((l) => l.actorName));
    expect(actors.has('Founder 1')).toBe(true);
    expect(actors.has('Founder 2')).toBe(true);
    expect(actors.has('Founder 3')).toBe(true);
    expect(actors.has('Founder 4')).toBe(true);
  });
});
