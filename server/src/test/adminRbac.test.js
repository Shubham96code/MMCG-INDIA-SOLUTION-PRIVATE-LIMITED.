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

describe('Equal 4-Founder Super Admin — Pure Recruitment & Placement Platform', () => {
  it('retires training endpoints (410 Gone) and exposes zero public admin registration', async () => {
    expect((await request(app).get('/api/v1/courses')).status).toBe(410);
    expect(
      (await request(app).post('/api/v1/admin/auth/register').send({ email: 'bad@x.com', password: 'Password@123' })).status
    ).toBe(404);
  });

  it('blocks portal tokens from accessing admin CRM modules', async () => {
    const reg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Candidate Tester',
      email: 'cand.block@example.com',
      password: 'Password@123',
      role: 'CANDIDATE',
    });
    expect(reg.status).toBe(201);
    const token = reg.body.token;

    for (const path of ['/api/v1/admin/analytics/overview', '/api/v1/admin/jobs', '/api/v1/admin/placements', '/api/v1/admin/agreements', '/api/v1/admin/finance/transactions']) {
      expect((await request(app).get(path).set('Authorization', `Bearer ${token}`)).status).toBe(403);
    }
  });

  it('runs complete recruitment lifecycle with equal SUPER_ADMIN access across all 4 founders', async () => {
    const t1 = await loginAdmin('super@mmcg.test');
    const t2 = await loginAdmin('training@mmcg.test');
    const t3 = await loginAdmin('placement@mmcg.test');
    const t4 = await loginAdmin('operations@mmcg.test');

    // Training admin endpoints retired
    expect((await request(app).get('/api/v1/admin/courses').set('Authorization', `Bearer ${t2}`)).status).toBe(410);

    // Founder 1 creates Company & Fixed-Fee Recruitment Agreement
    const comp = await request(app)
      .post('/api/v1/admin/partnerships')
      .set('Authorization', `Bearer ${t1}`)
      .send({
        type: 'CORPORATE',
        organizationName: 'Acme Tech Solutions',
        contactPerson: 'Neha HR',
        officialEmail: 'hr@acmetech.test',
        industry: 'Software',
        location: 'Pune',
        status: 'ACTIVE',
      });
    expect(comp.status).toBe(201);

    const agr = await request(app)
      .post('/api/v1/admin/agreements')
      .set('Authorization', `Bearer ${t1}`)
      .send({
        company: comp.body.partnership._id,
        companyName: 'Acme Tech Solutions',
        title: 'Standard 10% Contingent Agreement',
        feeType: 'PERCENTAGE',
        percentageRate: 10,
        replacementGuaranteeDays: 90,
        paymentTermsDays: 30,
      });
    expect(agr.status).toBe(201);

    // Founder 2 creates & publishes a 14-field Job Mandate
    const jobRes = await request(app)
      .post('/api/v1/admin/jobs')
      .set('Authorization', `Bearer ${t2}`)
      .send({
        title: 'Full-Stack React Engineer',
        company: comp.body.partnership._id,
        companyName: 'Acme Tech Solutions',
        department: 'Engineering',
        location: 'Pune / Hybrid',
        mode: 'Hybrid',
        employmentType: 'FULL_TIME',
        experienceRequired: '2-4 years',
        qualification: 'B.Tech CS / IT',
        skills: ['React', 'Node.js', 'MongoDB'],
        salaryRange: '10-14 LPA',
        vacancies: 2,
        description: 'Build production SaaS products for enterprise customers.',
        status: 'PUBLISHED',
      });
    expect(jobRes.status).toBe(201);
    const jobId = jobRes.body.job._id;

    // Public Find Jobs immediately displays the published job
    const pubJobs = await request(app).get('/api/v1/jobs');
    expect(pubJobs.status).toBe(200);
    expect(pubJobs.body.jobs.some((j) => j._id === jobId)).toBe(true);

    // Candidate registers, uploads resume, applies free
    const candReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Rohan Candidate',
      email: 'rohan@candidate.test',
      password: 'Password@123',
      role: 'CANDIDATE',
      phone: '+919876543210',
    });
    expect(candReg.status).toBe(201);
    const candToken = candReg.body.token;

    const appRes = await request(app)
      .post('/api/v1/portal/candidate/applications')
      .set('Authorization', `Bearer ${candToken}`)
      .send({ jobId });
    expect(appRes.status).toBe(201);
    const appId = appRes.body.application._id;

    // Founder 3 schedules interview & marks PASSED
    const intRes = await request(app)
      .post(`/api/v1/admin/applications/${appId}/interviews`)
      .set('Authorization', `Bearer ${t3}`)
      .send({
        roundName: 'Technical Panel',
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        mode: 'Online',
        locationOrLink: 'https://meet.example.com/tech-1',
      });
    expect(intRes.status).toBe(201);
    const roundId = intRes.body.application.interviews[0]._id;

    const updInt = await request(app)
      .patch(`/api/v1/admin/applications/${appId}/interviews/${roundId}`)
      .set('Authorization', `Bearer ${t3}`)
      .send({ status: 'COMPLETED', result: 'PASSED', feedback: 'Strong system design.' });
    expect(updInt.status).toBe(200);

    // Creating percentage placement WITHOUT CTC fails (never guesses!)
    const noCtc = await request(app)
      .post('/api/v1/admin/placements')
      .set('Authorization', `Bearer ${t4}`)
      .send({
        application: appId,
        candidate: candReg.body.user._id,
        candidateName: 'Rohan Candidate',
        company: comp.body.partnership._id,
        companyName: 'Acme Tech Solutions',
        job: jobId,
        jobTitle: 'Full-Stack React Engineer',
        agreement: agr.body.agreement._id,
      });
    expect(noCtc.status).toBe(400);

    // Creating OFFER_ACCEPTED placement with actual CTC 12,00,000 -> fee = 1,20,000 (10%)
    const plcRes = await request(app)
      .post('/api/v1/admin/placements')
      .set('Authorization', `Bearer ${t4}`)
      .send({
        application: appId,
        candidate: candReg.body.user._id,
        candidateName: 'Rohan Candidate',
        candidateEmail: 'rohan@candidate.test',
        company: comp.body.partnership._id,
        companyName: 'Acme Tech Solutions',
        job: jobId,
        jobTitle: 'Full-Stack React Engineer',
        agreement: agr.body.agreement._id,
        offeredAnnualCtc: 1200000,
        placementStatus: 'OFFER_ACCEPTED',
      });
    expect(plcRes.status).toBe(201);
    expect(plcRes.body.placement.recruitmentFee).toBe(120000);

    // Before verification, completed placements count MUST be 0
    const ovBefore = await request(app).get('/api/v1/admin/analytics/overview').set('Authorization', `Bearer ${t1}`);
    expect(ovBefore.body.kpis.verifiedPlacements).toBe(0);

    // Founder 4 verifies joining -> VERIFIED_PLACED counts as 1
    await request(app)
      .patch(`/api/v1/admin/placements/${plcRes.body.placement._id}`)
      .set('Authorization', `Bearer ${t4}`)
      .send({ placementStatus: 'VERIFIED_PLACED', joiningDate: '2027-01-10' });

    const ovAfter = await request(app).get('/api/v1/admin/analytics/overview').set('Authorization', `Bearer ${t2}`);
    expect(ovAfter.body.kpis.verifiedPlacements).toBe(1);

    // Founder 4 generates company invoice from placement
    const invRes = await request(app)
      .post(`/api/v1/admin/placements/${plcRes.body.placement._id}/generate-invoice`)
      .set('Authorization', `Bearer ${t4}`)
      .send({});
    expect(invRes.status).toBe(201);
    expect(invRes.body.invoice.totalAmount).toBe(120000);
    expect(invRes.body.invoice.payerType).toBe('CORPORATE');

    // Individual founder accountability in activity logs
    const logs = await request(app).get('/api/v1/admin/activity-logs').set('Authorization', `Bearer ${t1}`);
    const actors = new Set(logs.body.logs.map((l) => l.actorName));
    expect(actors.has('Founder 1')).toBe(true);
    expect(actors.has('Founder 2')).toBe(true);
    expect(actors.has('Founder 3')).toBe(true);
    expect(actors.has('Founder 4')).toBe(true);
  });
});
