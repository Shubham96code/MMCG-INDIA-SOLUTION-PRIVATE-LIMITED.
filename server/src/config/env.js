import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) =>
  (raw || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGINS),
  mongodbUri: process.env.MONGODB_URI || '',
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'mmcg-dev-only-jwt-secret-change-before-production-deployment'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'MMCG India Solution <no-reply@example.com>',
  },
  founderEmails: {
    superAdmin: process.env.FOUNDER_EMAIL_SUPER_ADMIN || '',
    training: process.env.FOUNDER_EMAIL_TRAINING || '',
    placement: process.env.FOUNDER_EMAIL_PLACEMENT || '',
    operations: process.env.FOUNDER_EMAIL_OPERATIONS || '',
  },
  razorpay: {
    mode: (process.env.RAZORPAY_MODE || 'test').toLowerCase() === 'live' ? 'live' : 'test',
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },
};

export function getFounderEmails() {
  return [
    process.env.FOUNDER_EMAIL_SUPER_ADMIN,
    process.env.FOUNDER_EMAIL_TRAINING,
    process.env.FOUNDER_EMAIL_PLACEMENT,
    process.env.FOUNDER_EMAIL_OPERATIONS,
  ]
    .map((e) => (e || '').trim())
    .filter(Boolean);
}

export function assertProductionEnv() {
  if (!env.isProd) return;
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI must be set in production.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET (min 32 chars) must be set in production.');
  }
}
