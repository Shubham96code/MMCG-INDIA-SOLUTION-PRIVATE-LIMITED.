import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { startTestDb, clearTestDb, stopTestDb } from './testHelper.js';
import { Enquiry } from '../models/Enquiry.js';
import { setEmailTransporter } from '../services/emailService.js';

let app;

beforeAll(async () => {
  app = await startTestDb();
});

beforeEach(async () => {
  await clearTestDb();
  setEmailTransporter(null);
});

afterAll(async () => {
  await stopTestDb();
});

describe('Public Recruitment Enquiries & Resilient 4-Founder Notifications', () => {
  it('saves Employer recruitment enquiry, generates reference ID, and emails all 4 founders + submitter', async () => {
    const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'ok-1' });
    setEmailTransporter({ sendMail: sendMailMock });

    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'CORPORATE',
      companyName: 'Apex Systems',
      contactPerson: 'Meera Nair',
      officialEmail: 'hr@apex.example.com',
      phone: '+919900112233',
      industry: 'IT Services',
      serviceRequired: 'Permanent Placement',
      message: 'Need 4 backend engineers in Pune next quarter.',
    });

    expect(res.status).toBe(201);
    expect(res.body.referenceId).toMatch(/^MMCG-ENQ-\d{8}-[A-Z0-9]{4}$/);
    expect(res.body.emailStatus.foundersNotified).toBe(true);
    expect(res.body.emailStatus.confirmationSent).toBe(true);
    expect(sendMailMock).toHaveBeenCalledTimes(2);
  });

  it('rejects duplicate enquiry within 15 minutes with 409', async () => {
    const payload = {
      category: 'CORPORATE',
      companyName: 'Metro Systems',
      contactPerson: 'Dr. Kulkarni',
      officialEmail: 'hr@metro.example.com',
      phone: '+919822001122',
      industry: 'FinTech',
      serviceRequired: 'Executive Search',
      message: 'Hiring Engineering Manager in Bengaluru.',
    };
    expect((await request(app).post('/api/v1/enquiries').send(payload)).status).toBe(201);
    expect((await request(app).post('/api/v1/enquiries').send(payload)).status).toBe(409);
  });

  it('retains saved enquiry in MongoDB even when SMTP fails completely', async () => {
    setEmailTransporter({ sendMail: vi.fn().mockRejectedValue(new Error('SMTP down')) });

    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'GENERAL',
      fullName: 'Amit Candidate',
      email: 'amit@example.com',
      mobile: '+919876543210',
      message: 'Question about my recent application reference ID.',
    });

    expect(res.status).toBe(201);
    expect(res.body.emailStatus.foundersNotified).toBe(false);
    const saved = await Enquiry.findOne({ referenceId: res.body.referenceId });
    expect(saved).toBeTruthy();
  });

  it('rejects retired TRAINING enquiries cleanly with 400', async () => {
    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'TRAINING',
      organizationOrIndividual: 'Old College',
      contactPerson: 'Prof',
      email: 'old@college.edu',
      mobile: '+919822334455',
      audienceType: 'Batch',
      topicOrSkill: 'Java',
      message: 'Need training.',
    });
    expect(res.status).toBe(400);
  });
});
