import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb } from './testHelper.js';
import { Course } from '../models/Course.js';
import { setEmailTransporter } from '../services/emailService.js';

let app;

beforeAll(async () => {
  app = await startTestDb();
});

beforeEach(async () => {
  await clearTestDb();
  setEmailTransporter({ sendMail: vi.fn().mockResolvedValue({ messageId: 'ok' }) });
});

afterAll(async () => {
  await stopTestDb();
});

describe('Student, College & Industry Operational Portals', () => {
  it('supports isolated end-to-end operations across Student, College, and Industry accounts', async () => {
    const course = await Course.create({
      slug: 'fullstack-readiness',
      title: 'Full-Stack Web Development Readiness',
      category: 'Technical',
      summary: 'Hands-on modern web engineering readiness program.',
    });

    // 1. Register Student, College, Industry A, Industry B
    const studentReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Aarav Kulkarni',
      email: 'student@mmcg.test',
      password: 'Password@123',
      role: 'STUDENT',
      phone: '+919876500001',
      organizationName: 'Pune Engineering College',
    });
    expect(studentReg.status).toBe(201);
    const studentToken = studentReg.body.token;

    const collegeReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Dr. Kavita Rao',
      email: 'tpo@college.test',
      password: 'Password@123',
      role: 'COLLEGE',
      phone: '+919876500002',
      organizationName: 'National Institute of Tech',
      location: 'Pune',
    });
    expect(collegeReg.status).toBe(201);
    const collegeToken = collegeReg.body.token;

    const indAReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Sonia Verma',
      email: 'hr@companya.test',
      password: 'Password@123',
      role: 'INDUSTRY',
      phone: '+919876500003',
      organizationName: 'Company A Pvt Ltd',
      industry: 'Software',
    });
    expect(indAReg.status).toBe(201);
    const indAToken = indAReg.body.token;

    const indBReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Rajesh Singh',
      email: 'hr@companyb.test',
      password: 'Password@123',
      role: 'INDUSTRY',
      organizationName: 'Company B Corp',
      industry: 'FinTech',
    });
    expect(indBReg.status).toBe(201);
    const indBToken = indBReg.body.token;

    // 2. Role isolation — portal tokens CANNOT access Admin CRM or other portal scopes
    expect(
      (await request(app).get('/api/v1/admin/enquiries').set('Authorization', `Bearer ${studentToken}`)).status
    ).toBe(403);
    expect(
      (await request(app).get('/api/v1/portal/industry/jobs').set('Authorization', `Bearer ${studentToken}`)).status
    ).toBe(403);
    expect(
      (await request(app).get('/api/v1/portal/student/applications').set('Authorization', `Bearer ${collegeToken}`)).status
    ).toBe(403);

    // 3. Reject attempting to register as SUPER_ADMIN on public portal register
    const hijack = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Bad Actor',
      email: 'bad@actor.test',
      password: 'Password@123',
      role: 'SUPER_ADMIN',
    });
    expect(hijack.status).toBe(400);

    // 4. Industry A posts a job mandate; Industry B CANNOT edit Industry A's job
    const jobRes = await request(app)
      .post('/api/v1/portal/industry/jobs')
      .set('Authorization', `Bearer ${indAToken}`)
      .send({
        title: 'Junior Software Developer',
        type: 'FULL_TIME',
        location: 'Pune',
        mode: 'Hybrid',
        description: 'Looking for trained full-stack graduates.',
      });
    expect(jobRes.status).toBe(201);
    const jobId = jobRes.body.job._id;

    expect(
      (
        await request(app)
          .patch(`/api/v1/portal/industry/jobs/${jobId}`)
          .set('Authorization', `Bearer ${indBToken}`)
          .send({ status: 'CLOSED' })
      ).status
    ).toBe(403);

    // 5. Student enrolls in course & applies to Industry A's job
    const enrollRes = await request(app)
      .post('/api/v1/portal/student/registrations')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ courseId: String(course._id) });
    expect(enrollRes.status).toBe(201);

    const applyRes = await request(app)
      .post('/api/v1/portal/student/applications')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ jobId: String(jobId), message: 'Strong React and Node.js foundation.' });
    expect(applyRes.status).toBe(201);
    const appId = applyRes.body.application._id;
    const appRef = applyRes.body.application.referenceId;

    // 6. Industry A shortlists the applicant; Industry B cannot modify
    expect(
      (
        await request(app)
          .patch(`/api/v1/portal/industry/applications/${appId}/status`)
          .set('Authorization', `Bearer ${indBToken}`)
          .send({ status: 'REJECTED' })
      ).status
    ).toBe(403);

    const shortlistRes = await request(app)
      .patch(`/api/v1/portal/industry/applications/${appId}/status`)
      .set('Authorization', `Bearer ${indAToken}`)
      .send({ status: 'SHORTLISTED', note: 'Proceeding to technical round.' });
    expect(shortlistRes.status).toBe(200);
    expect(shortlistRes.body.application.status).toBe('SHORTLISTED');

    // Public tracker reflects updated status without leaking student email/phone
    const trackRes = await request(app).get(`/api/v1/applications/track/${appRef}`);
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.status).toBe('SHORTLISTED');
    expect(trackRes.body.email).toBeUndefined();
    expect(trackRes.body.mobile).toBeUndefined();

    // 7. College creates partnership request & campus enquiry
    const partRes = await request(app)
      .post('/api/v1/portal/college/partnerships')
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({ partnershipScope: 'Annual campus placement readiness & internship drives.' });
    expect(partRes.status).toBe(201);

    const colEnqRes = await request(app)
      .post('/api/v1/portal/college/enquiries')
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({
        category: 'COLLEGE',
        institutionName: 'National Institute of Tech',
        contactPerson: 'Dr. Kavita Rao',
        officialEmail: 'tpo@college.test',
        mobile: '+919876500002',
        institutionLocation: 'Pune',
        partnershipInterest: 'Campus Training Program',
        message: 'Scheduling readiness bootcamp for final-year students.',
      });
    expect(colEnqRes.status).toBe(201);
  });
});
