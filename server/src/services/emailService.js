import nodemailer from 'nodemailer';
import { env, getFounderEmails } from '../config/env.js';

let customTransporter = null;

/**
 * Allows automated tests to inject a mock Nodemailer transporter without SMTP credentials.
 */
export function setEmailTransporter(transporter) {
  customTransporter = transporter;
}

function getTransporter() {
  if (customTransporter) return customTransporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildFounderEmailHtml(enquiry) {
  const details = [
    ['Reference ID', enquiry.referenceId],
    ['Category', enquiry.category],
    ['Contact Name', enquiry.contactName],
    ['Email', enquiry.email],
    ['Phone', enquiry.phone],
    ['Organization / College', enquiry.organizationName || enquiry.collegeName || '—'],
    ['Qualification / Industry', enquiry.qualification || enquiry.industry || '—'],
    ['Location', enquiry.institutionLocation || '—'],
    [
      'Interest / Service',
      enquiry.interestedService ||
        enquiry.partnershipInterest ||
        enquiry.serviceRequired ||
        '—',
    ],
    ['Course', enquiry.interestedCourse || '—'],
    ['Source', enquiry.source || 'PUBLIC_WEBSITE'],
  ];

  const rows = details
    .map(
      ([label, val]) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #E8EDF2;color:#718096;font-size:13px;width:190px;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #E8EDF2;color:#293638;font-size:13px;font-weight:600;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');

  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#F7FAFC;padding:24px;">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E8EDF2;border-radius:14px;overflow:hidden;">
      <div style="background:#EAF3FF;padding:20px 24px;border-bottom:1px solid #d6e6ff;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#123B45;text-transform:uppercase;">MMCG India Solution — New Enquiry Alert</p>
        <h2 style="margin:6px 0 0;font-size:20px;color:#123B45;">${escapeHtml(enquiry.referenceId)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;">${rows}</table>
        <div style="margin-top:18px;padding:14px;border-radius:10px;background:#F7FAFC;border:1px solid #E8EDF2;">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;color:#718096;">Message</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#293638;">${escapeHtml(enquiry.message)}</p>
        </div>
      </div>
    </div>
  </div>`;
}

function buildConfirmationEmailHtml(enquiry) {
  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#F7FAFC;padding:24px;">
    <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E8EDF2;border-radius:14px;overflow:hidden;">
      <div style="background:#E6F7F2;padding:22px 24px;border-bottom:1px solid #c8eee2;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0F766E;text-transform:uppercase;">MMCG INDIA SOLUTION PRIVATE LIMITED</p>
        <h2 style="margin:6px 0 0;font-size:20px;color:#123B45;">We Have Received Your Enquiry</h2>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 12px;font-size:14px;color:#293638;">Dear ${escapeHtml(enquiry.contactName)},</p>
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#293638;">
          Thank you for connecting with MMCG India Solution Private Limited. Your enquiry has been logged and shared with our leadership team.
        </p>
        <div style="padding:14px 16px;background:#F7FAFC;border:1px solid #E8EDF2;border-radius:10px;margin-bottom:16px;">
          <p style="margin:0;font-size:11px;color:#718096;text-transform:uppercase;letter-spacing:0.06em;">Your Reference Number</p>
          <p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#123B45;">${escapeHtml(enquiry.referenceId)}</p>
        </div>
        <p style="margin:0;font-size:13px;line-height:1.6;color:#718096;">
          Please keep this reference number handy for any follow-up communication.
        </p>
      </div>
    </div>
  </div>`;
}

/**
 * Dispatches (1) alert email to all 4 founder addresses from env, and
 * (2) confirmation email to the submitter.
 * NEVER throws — failures are captured and persisted on enquiry.emailDelivery
 * so a saved MongoDB enquiry is never lost due to SMTP downtime.
 */
export async function sendEnquiryEmails(enquiry) {
  const delivery = {
    foundersNotified: false,
    foundersRecipients: getFounderEmails(),
    foundersError: '',
    confirmationSent: false,
    confirmationError: '',
    lastAttemptAt: new Date(),
  };

  const transporter = getTransporter();
  if (!transporter) {
    delivery.foundersError = 'SMTP transporter is not configured in environment variables.';
    delivery.confirmationError = 'SMTP transporter is not configured in environment variables.';
    enquiry.emailDelivery = delivery;
    await enquiry.save();
    return delivery;
  }

  // 1. Alert all four founders
  if (delivery.foundersRecipients.length > 0) {
    try {
      await transporter.sendMail({
        from: env.smtp.from,
        to: delivery.foundersRecipients.join(', '),
        subject: `[MMCG Enquiry] ${enquiry.category} — ${enquiry.referenceId}`,
        text: `New ${enquiry.category} enquiry (${enquiry.referenceId}) from ${enquiry.contactName} <${enquiry.email}> / ${enquiry.phone}.\n\n${enquiry.message}`,
        html: buildFounderEmailHtml(enquiry),
      });
      delivery.foundersNotified = true;
    } catch (err) {
      delivery.foundersError = err?.message || 'Failed to deliver founder notification email.';
    }
  } else {
    delivery.foundersError = 'No founder recipient email addresses configured in environment.';
  }

  // 2. Confirmation email to submitter
  if (enquiry.email) {
    try {
      await transporter.sendMail({
        from: env.smtp.from,
        to: enquiry.email,
        subject: `Enquiry Received — ${enquiry.referenceId} | MMCG India Solution`,
        text: `Dear ${enquiry.contactName},\n\nThank you for contacting MMCG India Solution Private Limited.\nYour enquiry reference ID is: ${enquiry.referenceId}\n\nWe will follow up shortly.`,
        html: buildConfirmationEmailHtml(enquiry),
      });
      delivery.confirmationSent = true;
    } catch (err) {
      delivery.confirmationError = err?.message || 'Failed to send confirmation email.';
    }
  }

  enquiry.emailDelivery = delivery;
  await enquiry.save();
  return delivery;
}

/**
 * Resilient payment receipt & 4-founder alert email dispatch.
 * Never throws so verified payment records are never rolled back by SMTP downtime.
 */
export async function sendPaymentEmails(paymentOrder) {
  const transporter = getTransporter();
  if (!transporter) return { foundersNotified: false, receiptSent: false };

  const recipients = getFounderEmails();
  let foundersNotified = false;
  let receiptSent = false;

  if (recipients.length > 0) {
    try {
      await transporter.sendMail({
        from: env.smtp.from,
        to: recipients.join(', '),
        subject: `[MMCG Payment Verified] ${paymentOrder.receiptNumber} — INR ${paymentOrder.amount}`,
        text: `Verified Razorpay payment (${paymentOrder.gatewayMode}) received.\nReceipt: ${paymentOrder.receiptNumber}\nPayer: ${paymentOrder.payerName} (${paymentOrder.payerType})\nItem: ${paymentOrder.itemTitle}\nAmount: INR ${paymentOrder.amount}\nRazorpay Payment ID: ${paymentOrder.razorpayPaymentId}`,
      });
      foundersNotified = true;
    } catch {
      // Safe no-op
    }
  }

  if (paymentOrder.payerEmail) {
    try {
      await transporter.sendMail({
        from: env.smtp.from,
        to: paymentOrder.payerEmail,
        subject: `Payment Receipt ${paymentOrder.receiptNumber} | MMCG India Solution`,
        text: `Dear ${paymentOrder.payerName},\n\nThank you. Your Razorpay payment of INR ${paymentOrder.amount} for "${paymentOrder.itemTitle}" has been verified.\nReceipt Number: ${paymentOrder.receiptNumber}\nTransaction ID: ${paymentOrder.razorpayPaymentId}\nMode: ${paymentOrder.gatewayMode}\n\nRegards,\nMMCG India Solution Private Limited`,
      });
      receiptSent = true;
    } catch {
      // Safe no-op
    }
  }

  return { foundersNotified, receiptSent };
}
