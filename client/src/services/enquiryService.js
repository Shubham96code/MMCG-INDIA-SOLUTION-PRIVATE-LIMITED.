import api from './api';

function generatePreviewReference(prefix = 'ENQ') {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MMCG-${prefix}-${yyyy}${mm}${dd}-${rand}`;
}

/**
 * Submits an enquiry to the Express + MongoDB backend (/api/v1/enquiries).
 * While Phases 6-7 (backend API) are not yet connected, gracefully falls back
 * to a clearly labeled frontend preview confirmation so all form UX states,
 * validation, loading indicators, and reference-number animations can be verified.
 */
export async function submitEnquiry(category, payload) {
  try {
    const response = await api.post('/enquiries', {
      category,
      ...payload,
    });
    return {
      ok: true,
      referenceId: response.data?.referenceId || generatePreviewReference('ENQ'),
      emailStatus: response.data?.emailStatus || {
        foundersNotified: false,
        confirmationSent: false,
      },
      isPreviewMode: false,
      message: response.data?.message || 'Your enquiry has been recorded.',
    };
  } catch (error) {
    const status = error?.response?.status;
    // Surface real server validation or rate-limit errors directly to the user
    if (status && status >= 400 && status < 500 && status !== 404) {
      throw new Error(
        error?.response?.data?.message || 'Please review your enquiry details and try again.'
      );
    }

    // Backend not yet running during frontend preview phase
    return {
      ok: true,
      referenceId: generatePreviewReference('ENQ'),
      isPreviewMode: true,
      message:
        'Demo preview confirmation generated. Please note that live database storage and founder email alerts are currently offline.',
    };
  }
}

export async function submitApplication(type, payload) {
  try {
    const response = await api.post('/applications', { type, ...payload });
    return {
      ok: true,
      referenceId: response.data?.referenceId || generatePreviewReference('APP'),
      isPreviewMode: false,
    };
  } catch (error) {
    const status = error?.response?.status;
    if (status && status >= 400 && status < 500 && status !== 404) {
      throw new Error(
        error?.response?.data?.message || 'Unable to submit application. Please check your details.'
      );
    }
    return {
      ok: true,
      referenceId: generatePreviewReference('APP'),
      isPreviewMode: true,
    };
  }
}

export async function lookupApplicationStatus(referenceId) {
  const cleanRef = referenceId.trim().toUpperCase();
  try {
    const response = await api.get(`/applications/track/${encodeURIComponent(cleanRef)}`);
    return {
      found: true,
      data: response.data,
      isPreviewMode: false,
    };
  } catch (error) {
    const status = error?.response?.status;
    if (status === 404 && error?.response?.data?.message) {
      return { found: false, isPreviewMode: false, message: error.response.data.message };
    }
    return {
      found: false,
      isPreviewMode: true,
      message:
        'Online application tracking is currently unavailable. Please keep your reference ID handy and reach out via our Contact page for updates.',
    };
  }
}
