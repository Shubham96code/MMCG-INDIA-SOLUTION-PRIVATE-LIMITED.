import axios from 'axios';
import { demoPortal, demoPublic, isBackendUnavailableError, isInvalidHtmlResponse } from './demoStore';

const PORTAL_TOKEN_KEY = 'mmcg_portal_token';

export const portalApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

portalApi.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(PORTAL_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function isDemoSession() {
  return (window.localStorage.getItem(PORTAL_TOKEN_KEY) || '').startsWith('demo-portal:');
}

async function withDemoFallback(apiCall, demoCall) {
  if (isDemoSession()) return demoCall();
  try {
    const res = await apiCall();
    if (isInvalidHtmlResponse(res)) return demoCall();
    return res.data;
  } catch (err) {
    if (isBackendUnavailableError(err)) return demoCall();
    throw err;
  }
}

export const getPortalToken = () => window.localStorage.getItem(PORTAL_TOKEN_KEY);
export const setPortalToken = (token) => {
  if (token) window.localStorage.setItem(PORTAL_TOKEN_KEY, token);
  else window.localStorage.removeItem(PORTAL_TOKEN_KEY);
};

// Public Published Jobs
export const getPublicJobs = async (params = {}) =>
  (await withDemoFallback(() => portalApi.get('/jobs', { params }), () => ({ jobs: demoPublic.getJobs(params) }))).jobs;

// Auth
export const portalRegister = async (payload) => {
  try {
    const res = await portalApi.post('/portal/auth/register', payload);
    if (isInvalidHtmlResponse(res)) return demoPortal.register(payload);
    return res.data;
  } catch (err) {
    if (isBackendUnavailableError(err)) return demoPortal.register(payload);
    throw err;
  }
};

export const portalLogin = async (email, password) => {
  try {
    const res = await portalApi.post('/portal/auth/login', { email, password });
    if (isInvalidHtmlResponse(res)) return demoPortal.login(email, password);
    return res.data;
  } catch (err) {
    if (isBackendUnavailableError(err)) return demoPortal.login(email, password);
    throw err;
  }
};

export const getPortalMe = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/auth/me'), () => ({ user: demoPortal.getMe() }))).user;
export const updatePortalProfile = async (payload) =>
  (await withDemoFallback(() => portalApi.patch('/portal/auth/profile', payload), () => ({ user: demoPortal.updateProfile(payload) }))).user;

// Candidate Operations (100% Free)
export const getCandidateOverview = async () =>
  withDemoFallback(() => portalApi.get('/portal/candidate/overview'), () => demoPortal.candidateOverview());
export const uploadCandidateResume = async (payload) =>
  withDemoFallback(() => portalApi.post('/portal/candidate/resume', payload), () => demoPortal.uploadResume(payload));
export const getCandidateApplications = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/candidate/applications'), () => ({ applications: demoPortal.candidateApplications() }))).applications;
export const applyToJob = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/candidate/applications', payload), () => ({ application: demoPortal.applyToJob(payload) }))).application;
export const getCandidateInterviews = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/candidate/interviews'), () => ({ interviews: demoPortal.candidateInterviews() }))).interviews;
export const getCandidatePlacements = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/candidate/placements'), () => ({ placements: demoPortal.candidatePlacements() }))).placements;
export const getCandidateNotifications = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/candidate/notifications'), () => ({ notifications: demoPortal.candidateNotifications() }))).notifications;
export const markAllCandidateNotificationsRead = async () =>
  withDemoFallback(() => portalApi.patch('/portal/candidate/notifications/read-all'), () => { demoPortal.markAllNotificationsRead(); return { ok: true }; });

// Employer Operations
export const getEmployerOverview = async () =>
  withDemoFallback(() => portalApi.get('/portal/employer/overview'), () => demoPortal.employerOverview());
export const getEmployerJobs = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/employer/jobs'), () => ({ jobs: demoPortal.employerJobs() }))).jobs;
export const postEmployerJob = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/employer/jobs', payload), () => ({ job: demoPortal.postEmployerJob(payload) }))).job;
export const getEmployerApplications = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/employer/applications'), () => ({ applications: demoPortal.employerApplications() }))).applications;
export const updateEmployerApplicationStatus = async (id, payload) =>
  (await withDemoFallback(() => portalApi.patch(`/portal/employer/applications/${id}/status`, payload), () => ({ application: demoPortal.updateEmployerAppStatus(id, payload) }))).application;
export const getEmployerAgreements = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/employer/agreements'), () => ({ agreements: demoPortal.employerAgreements() }))).agreements;
export const getEmployerPlacements = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/employer/placements'), () => ({ placements: demoPortal.employerPlacements() }))).placements;
export const createEmployerEnquiry = async (payload) =>
  withDemoFallback(
    () => portalApi.post('/portal/employer/enquiries', { category: 'CORPORATE', ...payload }),
    () => demoPublic.createEnquiry('CORPORATE', payload, 'EMPLOYER_PORTAL', demoPortal.getMe())
  );
export const getEmployerEnquiries = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/employer/enquiries'), () => ({ enquiries: demoPortal.userEnquiries() }))).enquiries;
