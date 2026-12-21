import { env } from '../config/env.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'Requested API resource was not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.statusCode) {
    return res.status(err.statusCode).json({
      message: err.message,
      ...(err.existingReferenceId ? { existingReferenceId: err.existingReferenceId } : {}),
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: 'A record with these unique details already exists.',
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier format.' });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  if (!env.isProd && !env.isTest) {
    // eslint-disable-next-line no-console
    console.error('[MMCG API Error]', err);
  }

  return res.status(500).json({
    message: 'An unexpected server error occurred. Please try again.',
  });
}
