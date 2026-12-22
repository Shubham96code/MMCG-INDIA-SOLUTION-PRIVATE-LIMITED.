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

describe('Public Enquiries & Resilient 4-Founder Notifications', () => {
  it('saves Student enquiry, generates unique reference ID, and emails all 4 founders + submitter', async () => {
    const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'ok-1' });
    setEmailTransporter({ sendMail: sendMailMock });

    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'STUDENT',
      fullName: 'Riya Deshmukh',
      email: 'riya@example.com',
      mobile: '+919876543210',
      collegeName: 'ABC College of Engineering',
      qualification: 'B.Tech IT',
      interestedService: 'Student Training',
      interestedCourse: 'Full-Stack Web Development Readiness',
      message: 'Looking to join the upcoming readiness cohort.',
      privacyConsent: true,
    });

    expect(res.status).toBe(201);
    expect(res.body.referenceId).toMatch(/^MMCG-ENQ-\d{8}-[A-Z0-9]{4}$/);
    expect(res.body.emailStatus.foundersNotified).toBe(true);
    expect(res.body.emailStatus.confirmationSent).toBe(true);

    expect(sendMailMock).toHaveBeenCalledTimes(2);
    const founderCall = sendMailMock.mock.calls[0][0];
    expect(founderCall.to).toContain('f1@example.com');
    expect(founderCall.to).toContain('f2@example.com');
    expect(founderCall.to).toContain('f3@example.com');
    expect(founderCall.to).toContain('f4@example.com');
    expect(sendMailMock.mock.calls[1][0].to).toBe('riya@example.com');

    const saved = await Enquiry.findOne({ referenceId: res.body.referenceId });
    expect(saved).toBeTruthy();
    expect(saved.emailDelivery.foundersNotified).toBe(true);
    expect(saved.emailDelivery.confirmationSent).toBe(true);
  });

  it('rejects duplicate enquiry submitted within 15 minutes with 409', async () => {
    const payload = {
      category: 'COLLEGE',
      institutionName: 'Metro Institute',
      contactPerson: 'Dr. Kulkarni',
      officialEmail: 'tpo@metro.edu',
      mobile: '+919822001122',
      institutionLocation: 'Pune, Maharashtra',
      partnershipInterest: 'Campus Training Program',
      message: 'Requesting a semester-aligned placement readiness workshop.',
    };

    const first = await request(app).post('/api/v1/enquiries').send(payload);
    expect(first.status).toBe(201);

    const dup = await request(app).post('/api/v1/enquiries').send(payload);
    expect(dup.status).toBe(409);
    expect(dup.body.existingReferenceId).toBe(first.body.referenceId);
  });

  it('retains saved enquiry in MongoDB even when SMTP fails completely', async () => {
    const failingTransporter = {
      sendMail: vi.fn().mockRejectedValue(new Error('SMTP connection refused')),
    };
    setEmailTransporter(failingTransporter);

    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'CORPORATE',
      companyName: 'Apex Systems',
      contactPerson: 'Meera Nair',
      officialEmail: 'hr@apex.example.com',
      phone: '+919900112233',
      industry: 'IT Services',
      serviceRequired: 'Campus Hiring Pipeline',
      message: 'Planning graduate trainee hiring for next quarter.',
    });

    expect(res.status).toBe(201);
    expect(res.body.emailStatus.foundersNotified).toBe(false);
    expect(res.body.emailStatus.confirmationSent).toBe(false);

    const saved = await Enquiry.findOne({ referenceId: res.body.referenceId });
    expect(saved).toBeTruthy();
    expect(saved.emailDelivery.foundersError).toMatch(/SMTP connection refused/i);
    expect(saved.emailDelivery.confirmationError).toMatch(/SMTP connection refused/i);
  });

  it('saves dedicated TRAINING requirement enquiry with batch metadata', async () => {
    const res = await request(app).post('/api/v1/enquiries').send({
      category: 'TRAINING',
      organizationOrIndividual: 'Deccan Institute',
      contactPerson: 'Prof. Verma',
      email: 'trainingreq@deccan.edu',
      mobile: '+919822334455',
      audienceType: 'College Batch',
      topicOrSkill: 'React & Full-Stack Readiness',
      expectedBatchSize: '60',
      preferredMode: 'Hybrid',
      message: 'Need a 6-week placement readiness bootcamp for final-year students.',
      privacyConsent: true,
    });
    expect(res.status).toBe(201);
    const saved = await Enquiry.findOne({ referenceId: res.body.referenceId });
    expect(saved).toBeTruthy();
    expect(saved.category).toBe('TRAINING');
    expect(saved.audienceType).toBe('College Batch');
    expect(saved.topicOrSkill).toBe('React & Full-Stack Readiness');
  });
});
