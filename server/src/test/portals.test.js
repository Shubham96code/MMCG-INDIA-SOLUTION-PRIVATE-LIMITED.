import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb } from './testHelper.js';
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

describe('Candidate & Employer Operational Portals', () => {
  it('supports isolated Candidate resume upload, work experience, free apply, and Employer mandate scoping', async () => {
    const candReg = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Aarav Kulkarni',
      email: 'cand@mmcg.test',
      password: 'Password@123',
      role: 'CANDIDATE',
      phone: '+919876500001',
    });
    expect(candReg.status).toBe(201);
    const candToken = candReg.body.token;

    // Candidate updates profile + work experience
    const prof = await request(app)
      .patch('/api/v1/portal/auth/profile')
      .set('Authorization', `Bearer ${candToken}`)
      .send({
        headline: 'Backend Developer',
        skills: ['Node.js', 'MongoDB'],
        workExperience: [{ company: 'TechCo', role: 'Intern', startDate: '2025-01', current: true }],
      });
    expect(prof.status).toBe(200);
    expect(prof.body.user.workExperience.length).toBe(1);

    // Candidate uploads PDF resume
    const fakePdfBase64 = Buffer.from('%PDF-1.4 sample resume content').toString('base64');
    const resUp = await request(app)
      .post('/api/v1/portal/candidate/resume')
      .set('Authorization', `Bearer ${candToken}`)
      .send({ fileName: 'aarav-resume.pdf', mimeType: 'application/pdf', data: fakePdfBase64 });
    expect(resUp.status).toBe(200);
    expect(resUp.body.resumeFile.fileName).toBe('aarav-resume.pdf');

    // Training registrations retired
    expect(
      (await request(app).get('/api/v1/portal/student/registrations').set('Authorization', `Bearer ${candToken}`)).status
    ).toBe(410);

    // Employer A & Employer B isolation
    const empA = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Sonia HR',
      email: 'hr@companya.test',
      password: 'Password@123',
      role: 'EMPLOYER',
      organizationName: 'Company A',
    });
    const empB = await request(app).post('/api/v1/portal/auth/register').send({
      fullName: 'Raj HR',
      email: 'hr@companyb.test',
      password: 'Password@123',
      role: 'EMPLOYER',
      organizationName: 'Company B',
    });

    const jobA = await request(app)
      .post('/api/v1/portal/employer/jobs')
      .set('Authorization', `Bearer ${empA.body.token}`)
      .send({
        title: 'Node.js Developer',
        companyName: 'Company A',
        location: 'Pune',
        mode: 'Hybrid',
        employmentType: 'FULL_TIME',
        description: 'Build reliable backend APIs for enterprise SaaS.',
        status: 'PUBLISHED',
      });
    expect(jobA.status).toBe(201);

    const appRes = await request(app)
      .post('/api/v1/portal/candidate/applications')
      .set('Authorization', `Bearer ${candToken}`)
      .send({ jobId: jobA.body.job._id });
    expect(appRes.status).toBe(201);
    const appId = appRes.body.application._id;

    // Employer B CANNOT shortlist Employer A's applicant
    expect(
      (await request(app).patch(`/api/v1/portal/employer/applications/${appId}/status`).set('Authorization', `Bearer ${empB.body.token}`).send({ status: 'REJECTED' })).status
    ).toBe(403);

    // Employer A CAN shortlist
    const shortRes = await request(app)
      .patch(`/api/v1/portal/employer/applications/${appId}/status`)
      .set('Authorization', `Bearer ${empA.body.token}`)
      .send({ status: 'SHORTLISTED' });
    expect(shortRes.status).toBe(200);
    expect(shortRes.body.application.status).toBe('SHORTLISTED');

    // Candidate receives notification automatically
    const notifs = await request(app)
      .get('/api/v1/portal/candidate/notifications')
      .set('Authorization', `Bearer ${candToken}`);
    expect(notifs.status).toBe(200);
    expect(notifs.body.notifications.length).toBeGreaterThanOrEqual(1);
  });
});
