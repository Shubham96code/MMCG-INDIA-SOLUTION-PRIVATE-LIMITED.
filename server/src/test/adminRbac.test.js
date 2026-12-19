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

describe('Admin CRM Security & 4-Founder RBAC', () => {
  it('does not expose any public admin registration route', async () => {
    const res = await request(app).post('/api/v1/admin/auth/register').send({
      fullName: 'Attacker',
      email: 'bad@example.com',
      password: 'Password@123',
      role: 'SUPER_ADMIN',
    });
    expect(res.status).toBe(404);
  });

  it('enforces backend role permissions for all 4 founder accounts', async () => {
    const superToken = await loginAdmin('super@mmcg.test');
    const trainingToken = await loginAdmin('training@mmcg.test');
    const placementToken = await loginAdmin('placement@mmcg.test');
    const opsToken = await loginAdmin('operations@mmcg.test');

    // Training Manager: allowed courses, blocked from jobs & users
    const courseRes = await request(app)
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${trainingToken}`)
      .send({
        title: 'Backend Node.js Readiness',
        category: 'Technical',
        summary: 'Practical API design and database fundamentals course.',
      });
    expect(courseRes.status).toBe(201);

    expect(
      (
        await request(app)
          .get('/api/v1/admin/users')
          .set('Authorization', `Bearer ${trainingToken}`)
      ).status
    ).toBe(403);

    expect(
      (
        await request(app)
          .post('/api/v1/admin/jobs')
          .set('Authorization', `Bearer ${trainingToken}`)
          .send({ title: 'Blocked Job', description: 'Should fail with 403 forbidden.' })
      ).status
    ).toBe(403);

    // Placement Manager: allowed jobs, blocked from courses
    const jobRes = await request(app)
      .post('/api/v1/admin/jobs')
      .set('Authorization', `Bearer ${placementToken}`)
      .send({
        title: 'Graduate Trainee Engineer',
        type: 'FULL_TIME',
        description: 'Campus recruitment mandate for final-year students.',
      });
    expect(jobRes.status).toBe(201);

    expect(
      (
        await request(app)
          .post('/api/v1/admin/courses')
          .set('Authorization', `Bearer ${placementToken}`)
          .send({
            title: 'Unauthorized Course',
            category: 'Technical',
            summary: 'Should fail for placement manager.',
          })
      ).status
    ).toBe(403);

    // Operations Manager: allowed partnerships, blocked from users
    const partRes = await request(app)
      .post('/api/v1/admin/partnerships')
      .set('Authorization', `Bearer ${opsToken}`)
      .send({
        type: 'COLLEGE',
        organizationName: 'City Engineering College',
        contactPerson: 'Prof. Joshi',
        officialEmail: 'tpo@cityeng.edu',
      });
    expect(partRes.status).toBe(201);

    expect(
      (
        await request(app)
          .get('/api/v1/admin/users')
          .set('Authorization', `Bearer ${opsToken}`)
      ).status
    ).toBe(403);

    // Super Admin: creates enquiry with formula-like text, assigns, notes, updates status, exports CSV safely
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
      .set('Authorization', `Bearer ${superToken}`);
    expect(listRes.status).toBe(200);
    const enqId = listRes.body.enquiries[0]._id;

    const assignRes = await request(app)
      .patch(`/api/v1/admin/enquiries/${enqId}/assign`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ adminId: String(founders.training._id) });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.enquiry.status).toBe('ASSIGNED');

    const noteRes = await request(app)
      .post(`/api/v1/admin/enquiries/${enqId}/notes`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ content: 'Called student; scheduled counselling.' });
    expect(noteRes.status).toBe(201);
    expect(noteRes.body.enquiry.notes.length).toBe(1);

    const statusRes = await request(app)
      .patch(`/api/v1/admin/enquiries/${enqId}/status`)
      .set('Authorization', `Bearer ${superToken}`)
      .send({ status: 'CONVERTED', note: 'Enrolled into cohort.' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.enquiry.status).toBe('CONVERTED');

    const analyticsRes = await request(app)
      .get('/api/v1/admin/analytics/overview')
      .set('Authorization', `Bearer ${superToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.kpis.convertedLeads).toBe(1);

    const csvRes = await request(app)
      .get('/api/v1/admin/enquiries/export/csv')
      .set('Authorization', `Bearer ${superToken}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain("'=HYPERLINK");
  });
});
