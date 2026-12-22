import crypto from 'node:crypto';
import { env } from '../config/env.js';

let customClient = null;

/**
 * Allows automated tests to inject a deterministic Razorpay gateway adapter.
 */
export function setRazorpayClient(client) {
  customClient = client;
}

export function getPublicRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || env.razorpay.keyId || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || env.razorpay.keySecret || '';
  const mode = (process.env.RAZORPAY_MODE || env.razorpay.mode || 'test').toLowerCase() === 'live' ? 'LIVE' : 'TEST';
  return {
    gateway: 'RAZORPAY',
    mode,
    configured: Boolean(keyId && keySecret),
    keyId: keyId || null,
  };
}

function getSecrets() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || env.razorpay.keyId || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || env.razorpay.keySecret || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || env.razorpay.webhookSecret || '',
    mode: (process.env.RAZORPAY_MODE || env.razorpay.mode || 'test').toLowerCase() === 'live' ? 'LIVE' : 'TEST',
  };
}

function timingSafeHexEqual(expectedHex, providedHex) {
  if (!expectedHex || !providedHex || typeof providedHex !== 'string') return false;
  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(providedHex.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Creates a Razorpay Order strictly on the backend.
 * Uses Razorpay Orders REST API when credentials are present.
 * In non-production TEST mode without credentials, creates a clearly prefixed test order ID.
 */
export async function createGatewayOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  if (customClient?.createOrder) {
    return customClient.createOrder({ amountPaise, currency, receipt, notes });
  }
  const { keyId, keySecret, mode } = getSecrets();

  if (keyId && keySecret) {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountPaise),
        currency,
        receipt,
        notes,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const err = new Error(data?.error?.description || 'Unable to create Razorpay order.');
      err.statusCode = 502;
      throw err;
    }
    return { orderId: data.id, mode, raw: data };
  }

  if (env.isProd) {
    const err = new Error('Razorpay credentials are not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const rand = crypto.randomBytes(6).toString('hex');
  return { orderId: `order_test_${rand}`, mode: 'TEST', raw: null };
}

/**
 * Verifies Razorpay Checkout HMAC-SHA256 signature: HMAC(orderId + "|" + paymentId, keySecret)
 */
export function verifyCheckoutSignature({ orderId, paymentId, signature }) {
  const { keySecret } = getSecrets();
  if (!keySecret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}

/**
 * Verifies Razorpay Webhook HMAC-SHA256 signature over raw request body bytes.
 */
export function verifyWebhookSignature({ rawBody, signature }) {
  const { webhookSecret } = getSecrets();
  if (!webhookSecret || !rawBody || !signature) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}

/**
 * Initiates a full or partial Razorpay refund strictly from the backend.
 */
export async function initiateGatewayRefund({ paymentId, amountPaise, notes = {} }) {
  if (customClient?.createRefund) {
    return customClient.createRefund({ paymentId, amountPaise, notes });
  }
  const { keyId, keySecret, mode } = getSecrets();

  if (keyId && keySecret) {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountPaise),
        notes,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const err = new Error(data?.error?.description || 'Unable to initiate Razorpay refund.');
      err.statusCode = 502;
      throw err;
    }
    return { refundId: data.id, status: 'PROCESSED', mode };
  }

  if (env.isProd) {
    const err = new Error('Razorpay credentials are not configured for refunds.');
    err.statusCode = 503;
    throw err;
  }

  const rand = crypto.randomBytes(6).toString('hex');
  return { refundId: `rfnd_test_${rand}`, status: 'PROCESSED', mode: 'TEST' };
}
