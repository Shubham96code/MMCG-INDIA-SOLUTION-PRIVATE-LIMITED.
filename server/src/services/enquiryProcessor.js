import { Enquiry } from '../models/Enquiry.js';
import { generateReferenceId } from './idGenerator.js';
import { sendEnquiryEmails } from './emailService.js';
import { logActivity } from './activityService.js';

const DUPLICATE_WINDOW_MS = 15 * 60 * 1000;

/**
 * Shared processor for creating enquiries from public forms or stakeholder portals.
 * Enforces duplicate detection, saves to MongoDB first, then dispatches resilient
 * 4-founder + confirmation emails.
 */
export async function createEnquiryWithNotifications({
  payload,
  portalUser = null,
  source = 'PUBLIC_WEBSITE',
}) {
  const email = String(payload.email || payload.officialEmail || '')
    .trim()
    .toLowerCase();
  const category = payload.category;

  // Duplicate submission detection within 15 minutes
  const recentCutoff = new Date(Date.now() - DUPLICATE_WINDOW_MS);
  const existing = await Enquiry.findOne({
    email,
    category,
    createdAt: { $gte: recentCutoff },
  }).lean();

  if (existing) {
    const err = new Error(
      `A similar ${category.toLowerCase()} enquiry was already received recently (Ref: ${existing.referenceId}). Please wait before submitting again.`
    );
    err.statusCode = 409;
    err.existingReferenceId = existing.referenceId;
    throw err;
  }

  const contactName = payload.fullName || payload.contactPerson || '';
  const phone = payload.mobile || payload.phone || '';
  const organizationName =
    payload.collegeName ||
    payload.institutionName ||
    payload.companyName ||
    payload.organizationOrIndividual ||
    payload.organizationName ||
    '';

  const enquiry = await Enquiry.create({
    referenceId: generateReferenceId('ENQ'),
    category,
    status: 'NEW',
    contactName,
    email,
    phone,
    organizationName,
    message: payload.message,
    collegeName: payload.collegeName || '',
    qualification: payload.qualification || '',
    interestedService: payload.interestedService || payload.topicOrSkill || '',
    interestedCourse: payload.interestedCourse || payload.topicOrSkill || '',
    privacyConsent: Boolean(payload.privacyConsent),
    institutionLocation: payload.institutionLocation || '',
    partnershipInterest: payload.partnershipInterest || '',
    industry: payload.industry || '',
    serviceRequired: payload.serviceRequired || '',
    audienceType: payload.audienceType || '',
    topicOrSkill: payload.topicOrSkill || '',
    expectedBatchSize: payload.expectedBatchSize || '',
    preferredMode: payload.preferredMode || '',
    source,
    submittedByPortalUser: portalUser?._id || null,
    statusHistory: [
      {
        status: 'NEW',
        note: `Submitted via ${source}`,
        changedByName: portalUser?.fullName || contactName || 'Public Visitor',
        changedByRole: portalUser?.role || 'PUBLIC',
        changedAt: new Date(),
      },
    ],
  });

  // Save succeeds first; SMTP failures never roll back the saved enquiry.
  const emailDelivery = await sendEnquiryEmails(enquiry);

  await logActivity({
    actorType: portalUser ? 'PORTAL_USER' : 'SYSTEM',
    actorId: portalUser?._id || null,
    actorName: portalUser?.fullName || contactName,
    actorRole: portalUser?.role || 'PUBLIC',
    action: 'ENQUIRY_CREATED',
    targetType: 'Enquiry',
    targetId: enquiry.referenceId,
    summary: `New ${enquiry.category} enquiry ${enquiry.referenceId} from ${enquiry.contactName}`,
  });

  return {
    enquiry,
    emailDelivery,
  };
}
