import api from './api';
import { demoPublic, isBackendUnavailableError, isInvalidHtmlResponse } from './demoStore';

export async function submitEnquiry(category, payload) {
  try {
    const response = await api.post('/enquiries', { category, ...payload });
    if (isInvalidHtmlResponse(response)) {
      return demoPublic.createEnquiry(category, payload, payload.source || 'PUBLIC_WEBSITE');
    }
    return {
      ok: true,
      referenceId: response.data?.referenceId,
      emailStatus: response.data?.emailStatus || {
        foundersNotified: false,
        confirmationSent: false,
      },
      isPreviewMode: false,
      message: response.data?.message || 'Your enquiry has been recorded.',
    };
  } catch (error) {
    if (!isBackendUnavailableError(error)) {
      throw new Error(
        error?.response?.data?.message || 'Please review your enquiry details and try again.'
      );
    }
    return demoPublic.createEnquiry(category, payload, payload.source || 'PUBLIC_WEBSITE');
  }
}

export async function submitApplication(type, payload) {
  try {
    const response = await api.post('/applications', { type, ...payload });
    if (isInvalidHtmlResponse(response)) {
      return demoPublic.createApplication(type, payload);
    }
    return {
      ok: true,
      referenceId: response.data?.referenceId,
      isPreviewMode: false,
    };
  } catch (error) {
    if (!isBackendUnavailableError(error)) {
      throw new Error(
        error?.response?.data?.message || 'Unable to submit application. Please check your details.'
      );
    }
    return demoPublic.createApplication(type, payload);
  }
}

export async function lookupApplicationStatus(referenceId) {
  const cleanRef = referenceId.trim().toUpperCase();
  try {
    const response = await api.get(`/applications/track/${encodeURIComponent(cleanRef)}`);
    if (isInvalidHtmlResponse(response)) {
      return demoPublic.trackApplication(cleanRef);
    }
    return { found: true, data: response.data, isPreviewMode: false };
  } catch (error) {
    if (error?.response?.status === 404 && error?.response?.data?.message) {
      return { found: false, isPreviewMode: false, message: error.response.data.message };
    }
    return demoPublic.trackApplication(cleanRef);
  }
}
