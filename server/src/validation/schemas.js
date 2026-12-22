import { z } from 'zod';
import { ENQUIRY_STATUSES } from '../models/Enquiry.js';
import { ADMIN_ROLES } from '../models/Admin.js';
import { APPLICATION_STATUSES } from '../models/JobApplication.js';
import { DEAL_STAGES, DEAL_VERTICALS, DEAL_CLIENT_TYPES } from '../models/BusinessDeal.js';
import {
  TRANSACTION_TYPES,
  ALL_TRANSACTION_CATEGORIES,
  PAYMENT_STATUSES,
} from '../models/FinancialTransaction.js';
import { PLACEMENT_STATUSES, PLACEMENT_FEE_TYPES } from '../models/Placement.js';
import { AGREEMENT_FEE_TYPES, AGREEMENT_STATUSES } from '../models/RecruitmentAgreement.js';

const emailSchema = z.string().trim().email('Please provide a valid email address.').toLowerCase();
const phoneSchema = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s\-()]{7,20}$/, 'Please provide a valid phone or mobile number.');

export const studentEnquirySchema = z.object({
  category: z.literal('STUDENT'),
  fullName: z.string().trim().min(2, 'Full name is required.').max(140),
  email: emailSchema,
  mobile: phoneSchema,
  collegeName: z.string().trim().max(180).optional().default(''),
  qualification: z.string().trim().min(2, 'Qualification is required.').max(140),
  interestedService: z.string().trim().max(140).optional().default('Placement Assistance'),
  interestedCourse: z.string().trim().max(180).optional().default(''),
  message: z.string().trim().min(5, 'Please include a brief message.').max(3000),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: 'Privacy consent is required.' }),
  }),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const collegeEnquirySchema = z.object({
  category: z.literal('COLLEGE'),
  institutionName: z.string().trim().min(2, 'Institution name is required.').max(180),
  contactPerson: z.string().trim().min(2, 'Contact person is required.').max(140),
  officialEmail: emailSchema,
  mobile: phoneSchema,
  institutionLocation: z.string().trim().min(2, 'Institution location is required.').max(140),
  partnershipInterest: z.string().trim().min(2, 'Partnership interest is required.').max(160),
  message: z.string().trim().min(5, 'Please include a brief message.').max(3000),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const corporateEnquirySchema = z.object({
  category: z.literal('CORPORATE'),
  companyName: z.string().trim().min(2, 'Company name is required.').max(180),
  contactPerson: z.string().trim().min(2, 'Contact person is required.').max(140),
  officialEmail: emailSchema,
  phone: phoneSchema,
  industry: z.string().trim().min(2, 'Industry is required.').max(140),
  serviceRequired: z.string().trim().min(2, 'Service or role requirement is required.').max(160),
  message: z.string().trim().min(5, 'Please include a brief message.').max(3000),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const trainingEnquirySchema = z.object({
  category: z.literal('TRAINING'),
  organizationOrIndividual: z.string().trim().min(2).max(180),
  contactPerson: z.string().trim().min(2).max(140),
  email: emailSchema,
  mobile: phoneSchema,
  audienceType: z.string().trim().min(2).max(80),
  topicOrSkill: z.string().trim().min(2).max(180),
  expectedBatchSize: z.string().trim().max(40).optional(),
  preferredMode: z.string().trim().max(60).optional(),
  message: z.string().trim().min(5).max(3000),
  privacyConsent: z.boolean().optional(),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const generalEnquirySchema = z.object({
  category: z.literal('GENERAL'),
  fullName: z.string().trim().min(2).max(140),
  email: emailSchema,
  mobile: phoneSchema,
  organizationName: z.string().trim().max(180).optional(),
  message: z.string().trim().min(5).max(3000),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const publicEnquirySchema = z.discriminatedUnion('category', [
  corporateEnquirySchema,
  studentEnquirySchema,
  collegeEnquirySchema,
  generalEnquirySchema,
]);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Password is required.').max(128),
});

export const portalRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
  role: z.enum(['CANDIDATE', 'EMPLOYER', 'STUDENT', 'INDUSTRY']).transform((r) => {
    if (r === 'STUDENT') return 'CANDIDATE';
    if (r === 'INDUSTRY') return 'EMPLOYER';
    return r;
  }),
  phone: phoneSchema.optional().or(z.literal('')),
  organizationName: z.string().trim().max(160).optional(),
  location: z.string().trim().max(120).optional(),
  qualification: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().max(60)).max(25).optional(),
});

export const workExperienceItemSchema = z.object({
  company: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  location: z.string().trim().max(120).optional().default(''),
  startDate: z.string().trim().max(30).optional().default(''),
  endDate: z.string().trim().max(30).optional().default(''),
  current: z.boolean().optional().default(false),
  description: z.string().trim().max(1200).optional().default(''),
});

export const portalProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: phoneSchema.optional().or(z.literal('')),
  organizationName: z.string().trim().max(160).optional(),
  location: z.string().trim().max(120).optional(),
  qualification: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(120).optional(),
  headline: z.string().trim().max(180).optional(),
  totalExperience: z.string().trim().max(60).optional(),
  currentCtc: z.string().trim().max(60).optional(),
  expectedCtc: z.string().trim().max(60).optional(),
  noticePeriod: z.string().trim().max(60).optional(),
  skills: z.array(z.string().trim().max(60)).max(30).optional(),
  resumeUrl: z.string().trim().url('Resume URL must be a valid link.').optional().or(z.literal('')),
  academicInfo: z
    .object({
      institution: z.string().trim().max(180).optional(),
      degree: z.string().trim().max(120).optional(),
      branch: z.string().trim().max(120).optional(),
      graduationYear: z.string().trim().max(10).optional(),
      cgpaOrPercentage: z.string().trim().max(30).optional(),
    })
    .optional(),
  workExperience: z.array(workExperienceItemSchema).max(20).optional(),
  companyMetadata: z
    .object({
      companySize: z.string().trim().max(60).optional(),
      website: z.string().trim().max(200).optional(),
      hiringFocus: z.string().trim().max(200).optional(),
    })
    .optional(),
});

const ALLOWED_RESUME_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const resumeUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.enum(ALLOWED_RESUME_MIMES, {
    errorMap: () => ({ message: 'Only PDF, DOC, or DOCX resume files are accepted.' }),
  }),
  // Base64 payload capped at ~2.8MB (~2MB decoded binary)
  data: z.string().min(8).max(2_900_000, 'Resume file must be 2 MB or smaller.'),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3).max(180),
  summary: z.string().trim().min(5).max(1200),
});

export const createJobSchema = z.object({
  title: z.string().trim().min(3, 'Job title is required.').max(160),
  company: z.string().trim().optional().nullable(),
  companyName: z.string().trim().min(2, 'Company name is required.').max(160),
  department: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(140).optional().default(''),
  mode: z.enum(['On-site', 'Hybrid', 'Remote']).optional().default('On-site'),
  employmentType: z
    .enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'])
    .optional()
    .default('FULL_TIME'),
  type: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'CAREER']).optional(),
  experienceRequired: z.string().trim().max(120).optional().default(''),
  qualification: z.string().trim().max(300).optional().default(''),
  eligibility: z.string().trim().max(400).optional().default(''),
  skills: z.array(z.string().trim().max(80)).optional().default([]),
  salaryRange: z.string().trim().max(120).optional().default(''),
  stipendOrCtc: z.string().trim().max(120).optional().default(''),
  vacancies: z.coerce.number().int().min(1).max(1000).optional().default(1),
  description: z.string().trim().min(10, 'Job description is required.').max(4000),
  applicationDeadline: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'OPEN', 'CLOSED']).optional().default('PUBLISHED'),
});

export const applicationSchema = z.object({
  jobId: z.string().trim().optional(),
  type: z.enum(['PLACEMENT', 'INTERNSHIP', 'CAREER']).default('PLACEMENT'),
  fullName: z.string().trim().min(2).max(140),
  email: emailSchema,
  mobile: phoneSchema,
  qualification: z.string().trim().max(140).optional(),
  roleInterest: z.string().trim().max(140).optional(),
  experience: z.string().trim().max(80).optional(),
  skills: z.array(z.string().trim().max(60)).optional(),
  resumeUrl: z.string().trim().url().optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional(),
});

export const scheduleInterviewSchema = z.object({
  roundName: z.string().trim().min(2, 'Round name is required.').max(140),
  scheduledAt: z.string().min(4, 'Interview date and time is required.'),
  mode: z.enum(['Online', 'In-Person', 'Phone']).default('Online'),
  locationOrLink: z.string().trim().max(300).optional().default(''),
  interviewerName: z.string().trim().max(140).optional().default(''),
  feedback: z.string().trim().max(1000).optional().default(''),
});

export const updateInterviewSchema = z.object({
  status: z.enum(['SCHEDULED', 'COMPLETED', 'RESCHEDULED', 'CANCELLED']).optional(),
  result: z.enum(['PENDING', 'PASSED', 'FAILED', 'ON_HOLD']).optional(),
  feedback: z.string().trim().max(1000).optional(),
  scheduledAt: z.string().optional(),
  locationOrLink: z.string().trim().max(300).optional(),
});

export const partnershipSchema = z.object({
  type: z.enum(['COLLEGE', 'CORPORATE']).default('CORPORATE'),
  organizationName: z.string().trim().min(2).max(180),
  contactPerson: z.string().trim().min(2).max(140),
  officialEmail: emailSchema,
  phone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(140).optional(),
  industry: z.string().trim().max(140).optional(),
  website: z.string().trim().max(200).optional(),
  companySize: z.string().trim().max(60).optional(),
  partnershipScope: z.string().trim().max(1000).optional(),
  status: z.enum(['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED']).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const companyContactSchema = z.object({
  name: z.string().trim().min(2).max(140),
  designation: z.string().trim().max(120).optional().default(''),
  email: emailSchema.optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional().default(''),
  isPrimary: z.boolean().optional().default(false),
});

export const employerRequirementSchema = z.object({
  roleTitle: z.string().trim().min(2).max(160),
  department: z.string().trim().max(120).optional().default(''),
  vacancies: z.coerce.number().int().min(1).max(500).optional().default(1),
  experienceRange: z.string().trim().max(80).optional().default(''),
  budgetRange: z.string().trim().max(100).optional().default(''),
  urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional().default('MEDIUM'),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const createAgreementSchema = z
  .object({
    company: z.string().trim().optional().nullable(),
    companyName: z.string().trim().min(2, 'Company name is required.').max(180),
    title: z.string().trim().min(3, 'Agreement title is required.').max(200),
    feeType: z.enum(AGREEMENT_FEE_TYPES),
    fixedFeeAmount: z.coerce.number().min(0).nullable().optional(),
    percentageRate: z.coerce.number().min(0).max(100).nullable().optional(),
    replacementGuaranteeDays: z.coerce.number().int().min(0).max(365).optional().default(60),
    paymentTermsDays: z.coerce.number().int().min(0).max(365).optional().default(30),
    effectiveDate: z.string().nullable().optional(),
    expiryDate: z.string().nullable().optional(),
    documentUrl: z.string().trim().max(300).optional().default(''),
    termsSummary: z.string().trim().max(2000).optional().default(''),
    status: z.enum(AGREEMENT_STATUSES).optional().default('ACTIVE'),
  })
  .superRefine((data, ctx) => {
    if (data.feeType === 'FIXED' && (!data.fixedFeeAmount || data.fixedFeeAmount <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fixedFeeAmount'],
        message: 'Explicit fixed fee amount (> 0) is required for FIXED agreements.',
      });
    }
    if (data.feeType === 'PERCENTAGE' && (!data.percentageRate || data.percentageRate <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['percentageRate'],
        message: 'Explicit percentage rate (> 0) is required for PERCENTAGE agreements.',
      });
    }
  });

export const createPlacementSchema = z.object({
  application: z.string().trim().optional().nullable(),
  candidate: z.string().trim().optional().nullable(),
  candidateName: z.string().trim().min(2).max(160),
  candidateEmail: emailSchema.optional().or(z.literal('')),
  company: z.string().trim().optional().nullable(),
  companyName: z.string().trim().min(2).max(180),
  job: z.string().trim().optional().nullable(),
  jobTitle: z.string().trim().min(2).max(180),
  agreement: z.string().trim().optional().nullable(),
  offeredAnnualCtc: z.coerce.number().min(0).nullable().optional(),
  feeType: z.enum(PLACEMENT_FEE_TYPES).optional(),
  feePercentage: z.coerce.number().min(0).max(100).nullable().optional(),
  recruitmentFee: z.coerce.number().min(0).optional(),
  joiningDate: z.string().nullable().optional(),
  placementStatus: z.enum(PLACEMENT_STATUSES).optional().default('OFFER_ACCEPTED'),
  notes: z.string().trim().max(1500).optional().default(''),
});

export const updatePlacementSchema = z.object({
  offeredAnnualCtc: z.coerce.number().min(0).nullable().optional(),
  feeType: z.enum(PLACEMENT_FEE_TYPES).optional(),
  feePercentage: z.coerce.number().min(0).max(100).nullable().optional(),
  recruitmentFee: z.coerce.number().min(0).optional(),
  joiningDate: z.string().nullable().optional(),
  placementStatus: z.enum(PLACEMENT_STATUSES).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const operationalRecordSchema = z.discriminatedUnion('recordType', [
  z.object({
    recordType: z.literal('AGREEMENT'),
    title: z.string().trim().min(2).max(180),
    documentType: z.string().trim().max(80).optional(),
    status: z.enum(['DRAFT', 'SHARED', 'SIGNED', 'EXPIRED']).optional(),
    signedDate: z.string().trim().max(40).optional(),
    documentUrl: z.string().trim().max(300).optional(),
  }),
  z.object({
    recordType: z.literal('STUDENT_RECORD'),
    studentName: z.string().trim().min(2).max(140),
    email: z.string().trim().max(160).optional(),
    branch: z.string().trim().max(120).optional(),
    graduationYear: z.string().trim().max(10).optional(),
    status: z.enum(['ENROLLED', 'TRAINING', 'READY', 'PLACED']).optional(),
  }),
  z.object({
    recordType: z.literal('PLACEMENT_REPORT'),
    cycleName: z.string().trim().min(2).max(140),
    eligibleCount: z.coerce.number().min(0).optional(),
    shortlistedCount: z.coerce.number().min(0).optional(),
    placedCount: z.coerce.number().min(0).optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
]);

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  note: z.string().trim().max(500).optional(),
  followUpDate: z.string().datetime().nullable().optional(),
});

export const assignEnquirySchema = z.object({
  adminId: z.string().trim().min(10, 'Valid admin user ID is required.'),
  note: z.string().trim().max(500).optional(),
});

export const enquiryNoteSchema = z.object({
  content: z.string().trim().min(2, 'Note cannot be empty.').max(1500),
});

export const applicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  note: z.string().trim().max(500).optional(),
});

export const adminCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: emailSchema,
  password: z.string().min(8).max(128),
  role: z.enum(ADMIN_ROLES).default('SUPER_ADMIN'),
  title: z.string().trim().max(120).optional(),
});

export const createDealSchema = z.object({
  title: z.string().trim().min(3).max(180),
  vertical: z.enum(DEAL_VERTICALS),
  clientType: z.enum(DEAL_CLIENT_TYPES),
  organizationName: z.string().trim().max(180).optional(),
  contactName: z.string().trim().min(2).max(140),
  email: emailSchema.optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional(),
  stage: z.enum(DEAL_STAGES).default('ENQUIRY'),
  proposedValue: z.coerce.number().min(0).default(0),
  assignedFounder: z.string().trim().optional().nullable(),
  nextTask: z.string().trim().max(240).optional(),
  nextTaskDue: z.string().nullable().optional(),
  note: z.string().trim().max(600).optional(),
});

export const updateDealSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  stage: z.enum(DEAL_STAGES).optional(),
  proposedValue: z.coerce.number().min(0).optional(),
  assignedFounder: z.string().trim().optional().nullable(),
  nextTask: z.string().trim().max(240).optional(),
  nextTaskDue: z.string().nullable().optional(),
  note: z.string().trim().max(600).optional(),
});

export const createTransactionSchema = z.object({
  invoiceNumber: z.string().trim().max(80).optional(),
  type: z.enum(TRANSACTION_TYPES),
  category: z.enum(ALL_TRANSACTION_CATEGORIES),
  amount: z.coerce.number().positive('Amount must be greater than zero.'),
  paidAmount: z.coerce.number().min(0).optional(),
  currency: z.string().trim().max(10).default('INR'),
  paymentStatus: z.enum(PAYMENT_STATUSES).default('PENDING'),
  transactionDate: z.string().optional(),
  dueDate: z.string().nullable().optional(),
  clientOrVendorName: z.string().trim().min(2).max(180),
  linkedDeal: z.string().trim().optional().nullable(),
  linkedPlacement: z.string().trim().optional().nullable(),
  linkedCompany: z.string().trim().optional().nullable(),
  paymentMethod: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const updateTransactionSchema = z.object({
  invoiceNumber: z.string().trim().max(80).optional(),
  amount: z.coerce.number().positive().optional(),
  paidAmount: z.coerce.number().min(0).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  dueDate: z.string().nullable().optional(),
  paymentMethod: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const issueCertificateSchema = z.object({
  title: z.string().trim().min(3).max(180),
});

// Employer-only invoice payment orders (no COURSE/student payments allowed)
export const createPaymentOrderSchema = z.object({
  purpose: z.literal('INVOICE', {
    errorMap: () => ({
      message: 'Online payments are strictly restricted to employer recruitment invoices.',
    }),
  }),
  invoiceId: z.string().trim().min(4, 'invoiceId is required.'),
  amount: z.coerce.number().positive().optional(),
  idempotencyKey: z.string().trim().max(120).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().trim().min(4),
  razorpayPaymentId: z.string().trim().min(4),
  razorpaySignature: z.string().trim().min(8),
});

export const failPaymentSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

// Strictly CORPORATE employer recruitment invoices
export const createInvoiceSchema = z.object({
  payerType: z.literal('CORPORATE').default('CORPORATE'),
  category: z.enum([
    'RECRUITMENT_FEE',
    'FIXED_FEE_PLACEMENT',
    'PERCENTAGE_FEE_PLACEMENT',
    'RETAINER_RECRUITMENT',
    'CORPORATE_RECRUITMENT',
  ]),
  payerUser: z.string().trim().optional().nullable(),
  linkedCompany: z.string().trim().optional().nullable(),
  linkedAgreement: z.string().trim().optional().nullable(),
  linkedPlacement: z.string().trim().optional().nullable(),
  payerName: z.string().trim().min(2).max(160),
  payerEmail: emailSchema,
  organizationName: z.string().trim().min(2, 'Company name is required.').max(180),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(1500).optional(),
  totalAmount: z.coerce.number().positive('Invoice amount must be greater than zero.'),
  allowPartialPayment: z.boolean().optional().default(true),
  dueDate: z.string().nullable().optional(),
});

export const bankTransferSchema = z.object({
  amount: z.coerce.number().positive('Transfer amount must be greater than zero.'),
  transferMode: z.enum(['NEFT', 'RTGS', 'IMPS', 'WIRE', 'CHEQUE']).default('NEFT'),
  referenceNumber: z.string().trim().min(4, 'UTR / bank reference number is required.').max(120),
  bankName: z.string().trim().max(140).optional().default(''),
  transferDate: z.string().optional(),
  remarks: z.string().trim().max(800).optional().default(''),
});

export const invoiceAdjustmentSchema = z.object({
  type: z.enum(['REFUND', 'CREDIT_NOTE', 'FEE_ADJUSTMENT']),
  amount: z.coerce.number().positive('Adjustment amount must be greater than zero.'),
  reason: z.string().trim().min(5, 'Reason is required.').max(600),
});

export const refundRequestSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  reason: z.string().trim().min(5, 'Please provide a brief reason for the refund request.').max(600),
});

export const adminRefundSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  reason: z.string().trim().min(3).max(600),
});
