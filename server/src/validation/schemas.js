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
  collegeName: z.string().trim().min(2, 'College name is required.').max(180),
  qualification: z.string().trim().min(2, 'Qualification is required.').max(140),
  interestedService: z.string().trim().min(2, 'Interested service is required.').max(140),
  interestedCourse: z.string().trim().min(2, 'Interested course is required.').max(180),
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
  serviceRequired: z.string().trim().min(2, 'Service required is required.').max(160),
  message: z.string().trim().min(5, 'Please include a brief message.').max(3000),
  source: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(),
});

export const trainingEnquirySchema = z.object({
  category: z.literal('TRAINING'),
  organizationOrIndividual: z.string().trim().min(2, 'Organization or learner name is required.').max(180),
  contactPerson: z.string().trim().min(2, 'Contact person is required.').max(140),
  email: emailSchema,
  mobile: phoneSchema,
  audienceType: z.string().trim().min(2, 'Audience type is required.').max(80),
  topicOrSkill: z.string().trim().min(2, 'Training topic or skill is required.').max(180),
  expectedBatchSize: z.string().trim().max(40).optional(),
  preferredMode: z.string().trim().max(60).optional(),
  message: z.string().trim().min(5, 'Please include a brief training requirement.').max(3000),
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
  studentEnquirySchema,
  collegeEnquirySchema,
  corporateEnquirySchema,
  trainingEnquirySchema,
  generalEnquirySchema,
]);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Password is required.').max(128),
});

export const portalRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128),
  role: z.enum(['STUDENT', 'COLLEGE', 'INDUSTRY']),
  phone: phoneSchema.optional().or(z.literal('')),
  organizationName: z.string().trim().max(160).optional(),
  location: z.string().trim().max(120).optional(),
  qualification: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().max(60)).max(20).optional(),
});

export const portalProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: phoneSchema.optional().or(z.literal('')),
  organizationName: z.string().trim().max(160).optional(),
  location: z.string().trim().max(120).optional(),
  qualification: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().max(60)).max(25).optional(),
  resumeUrl: z.string().trim().url('Resume URL must be a valid link.').optional().or(z.literal('')),
  academicInfo: z
    .object({
      degree: z.string().trim().max(120).optional(),
      branch: z.string().trim().max(120).optional(),
      graduationYear: z.string().trim().max(10).optional(),
      cgpaOrPercentage: z.string().trim().max(30).optional(),
    })
    .optional(),
  collegeMetadata: z
    .object({
      accreditation: z.string().trim().max(120).optional(),
      studentStrength: z.string().trim().max(40).optional(),
      tpoName: z.string().trim().max(120).optional(),
      website: z.string().trim().max(200).optional(),
    })
    .optional(),
  companyMetadata: z
    .object({
      companySize: z.string().trim().max(60).optional(),
      website: z.string().trim().max(200).optional(),
      hiringFocus: z.string().trim().max(200).optional(),
    })
    .optional(),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().min(3).max(100).optional(),
  category: z.enum(['Technical', 'Aptitude', 'Communication', 'Custom']),
  format: z.string().trim().max(100).optional(),
  eligibility: z.string().trim().max(300).optional(),
  summary: z.string().trim().min(10).max(1200),
  skills: z.array(z.string().trim().max(80)).optional(),
  modules: z.array(z.string().trim().max(180)).optional(),
  duration: z.string().trim().max(80).optional(),
  feeAmount: z.coerce.number().min(0).optional(),
  programType: z.enum(['TRAINING_PROGRAM', 'COURSE_ENROLLMENT', 'WORKSHOP', 'CERTIFICATION']).optional(),
  isActive: z.boolean().optional(),
});

export const createJobSchema = z.object({
  title: z.string().trim().min(3).max(160),
  companyName: z.string().trim().min(2).max(160).optional(),
  type: z.enum(['FULL_TIME', 'INTERNSHIP', 'CAREER']).default('FULL_TIME'),
  location: z.string().trim().max(140).optional(),
  mode: z.enum(['On-site', 'Hybrid', 'Remote']).optional(),
  skills: z.array(z.string().trim().max(80)).optional(),
  eligibility: z.string().trim().max(400).optional(),
  description: z.string().trim().min(10).max(3000),
  stipendOrCtc: z.string().trim().max(120).optional(),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED']).optional(),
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

export const partnershipSchema = z.object({
  type: z.enum(['COLLEGE', 'CORPORATE']),
  organizationName: z.string().trim().min(2).max(180),
  contactPerson: z.string().trim().min(2).max(140),
  officialEmail: emailSchema,
  phone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(140).optional(),
  industry: z.string().trim().max(140).optional(),
  partnershipScope: z.string().trim().max(1000).optional(),
  status: z.enum(['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED']).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const operationalRecordSchema = z.discriminatedUnion('recordType', [
  z.object({
    recordType: z.literal('STUDENT_RECORD'),
    studentName: z.string().trim().min(2).max(140),
    email: z.string().trim().max(160).optional(),
    branch: z.string().trim().max(120).optional(),
    graduationYear: z.string().trim().max(10).optional(),
    status: z.enum(['ENROLLED', 'TRAINING', 'READY', 'PLACED']).optional(),
  }),
  z.object({
    recordType: z.literal('TRAINING_BATCH'),
    batchName: z.string().trim().min(2).max(140),
    courseTitle: z.string().trim().max(180).optional(),
    startDate: z.string().trim().max(40).optional(),
    endDate: z.string().trim().max(40).optional(),
    studentCount: z.coerce.number().min(0).optional(),
    status: z.enum(['PLANNED', 'ONGOING', 'COMPLETED']).optional(),
  }),
  z.object({
    recordType: z.literal('PLACEMENT_REPORT'),
    cycleName: z.string().trim().min(2).max(140),
    eligibleCount: z.coerce.number().min(0).optional(),
    shortlistedCount: z.coerce.number().min(0).optional(),
    placedCount: z.coerce.number().min(0).optional(),
    notes: z.string().trim().max(1000).optional(),
  }),
  z.object({
    recordType: z.literal('AGREEMENT'),
    title: z.string().trim().min(2).max(180),
    documentType: z.string().trim().max(80).optional(),
    status: z.enum(['DRAFT', 'SHARED', 'SIGNED', 'EXPIRED']).optional(),
    signedDate: z.string().trim().max(40).optional(),
    documentUrl: z.string().trim().max(300).optional(),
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
  courseId: z.string().trim().optional().nullable(),
});

export const createPaymentOrderSchema = z.object({
  purpose: z.enum(['COURSE', 'INVOICE']),
  courseId: z.string().trim().optional(),
  invoiceId: z.string().trim().optional(),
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

export const createInvoiceSchema = z.object({
  payerType: z.enum(['STUDENT', 'COLLEGE', 'CORPORATE']),
  category: z.enum([
    'STUDENT_TRAINING',
    'COURSE_ENROLLMENT',
    'WORKSHOP',
    'CERTIFICATION',
    'COLLEGE_TRAINING_CONTRACT',
    'COLLEGE_WORKSHOP',
    'COLLEGE_INSTITUTIONAL_INVOICE',
    'CORPORATE_RECRUITMENT',
    'CORPORATE_TRAINING',
    'CORPORATE_PARTNERSHIP',
  ]),
  payerUser: z.string().trim().optional().nullable(),
  payerName: z.string().trim().min(2).max(160),
  payerEmail: emailSchema,
  organizationName: z.string().trim().max(180).optional(),
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().max(1500).optional(),
  totalAmount: z.coerce.number().positive('Invoice amount must be greater than zero.'),
  allowPartialPayment: z.boolean().optional(),
  dueDate: z.string().nullable().optional(),
});

export const refundRequestSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  reason: z.string().trim().min(5, 'Please provide a brief reason for the refund request.').max(600),
});

export const adminRefundSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  reason: z.string().trim().min(3).max(600),
});
