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
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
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

export function getPortalToken() {
  return window.localStorage.getItem(PORTAL_TOKEN_KEY);
}

export function setPortalToken(token) {
  if (token) window.localStorage.setItem(PORTAL_TOKEN_KEY, token);
  else window.localStorage.removeItem(PORTAL_TOKEN_KEY);
}

// Public Catalog Helpers
export const getPublicCourses = async () =>
  (await withDemoFallback(() => portalApi.get('/courses'), () => ({ courses: demoPublic.getCourses() }))).courses;

export const getPublicJobs = async (params = {}) =>
  (await withDemoFallback(() => portalApi.get('/jobs', { params }), () => ({ jobs: demoPublic.getJobs() }))).jobs;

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

// Student Operations
export const getStudentOverview = async () =>
  withDemoFallback(() => portalApi.get('/portal/student/overview'), () => demoPortal.studentOverview());
export const getStudentRegistrations = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/student/registrations'), () => ({ registrations: demoPortal.studentRegistrations() }))).registrations;
export const enrollCourse = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/student/registrations', payload), () => ({ registration: demoPortal.enrollCourse(payload) }))).registration;

const COURSE_PROGRESS_KEY = 'mmcg_student_course_progress_v1';

export function getCourseProgressMap() {
  try {
    const raw = window.localStorage.getItem(COURSE_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toggleStudentModuleProgress(registrationId, moduleIndex, currentList = []) {
  if (isDemoSession()) {
    const updated = demoPortal.toggleCourseModule(registrationId, moduleIndex);
    const map = getCourseProgressMap();
    map[registrationId] = updated;
    try {
      window.localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(map));
    } catch {
      // ignore quota errors
    }
    return updated;
  }

  const map = getCourseProgressMap();
  const base = Array.isArray(map[registrationId]) ? [...map[registrationId]] : [...currentList];
  const idx = base.indexOf(moduleIndex);
  if (idx >= 0) base.splice(idx, 1);
  else base.push(moduleIndex);
  base.sort((a, b) => a - b);
  map[registrationId] = base;
  try {
    window.localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
  return base;
}
export const getStudentApplications = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/student/applications'), () => ({ applications: demoPortal.studentApplications() }))).applications;
export const applyToJob = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/student/applications', payload), () => ({ application: demoPortal.applyToJob(payload) }))).application;
export const getStudentEnquiries = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/student/enquiries'), () => ({ enquiries: demoPortal.userEnquiries() }))).enquiries;
export const createStudentEnquiry = async (payload) =>
  withDemoFallback(
    () => portalApi.post('/portal/student/enquiries', { category: 'STUDENT', ...payload }),
    () => demoPublic.createEnquiry('STUDENT', payload, 'STUDENT_PORTAL', demoPortal.getMe())
  );

// College Operations
export const getCollegeOverview = async () =>
  withDemoFallback(() => portalApi.get('/portal/college/overview'), () => demoPortal.collegeOverview());
export const getCollegePartnerships = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/college/partnerships'), () => ({ partnerships: demoPortal.collegePartnerships() }))).partnerships;
export const requestCollegePartnership = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/college/partnerships', payload), () => ({ partnership: demoPortal.requestCollegePartnership(payload) }))).partnership;
export const addCollegePartnershipRecord = async (partnershipId, payload) =>
  (await withDemoFallback(() => portalApi.post(`/portal/college/partnerships/${partnershipId}/records`, payload), () => ({ partnership: demoPortal.addCollegePartnershipRecord(partnershipId, payload) }))).partnership;
export const getCollegeEnquiries = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/college/enquiries'), () => ({ enquiries: demoPortal.userEnquiries() }))).enquiries;
export const createCollegeEnquiry = async (payload) =>
  withDemoFallback(
    () => portalApi.post('/portal/college/enquiries', { category: 'COLLEGE', ...payload }),
    () => demoPublic.createEnquiry('COLLEGE', payload, 'COLLEGE_PORTAL', demoPortal.getMe())
  );
export const getCollegePrograms = async () =>
  withDemoFallback(() => portalApi.get('/portal/college/programs'), () => demoPortal.collegePrograms());

// Industry Operations
export const getIndustryOverview = async () =>
  withDemoFallback(() => portalApi.get('/portal/industry/overview'), () => demoPortal.industryOverview());
export const getIndustryJobs = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/industry/jobs'), () => ({ jobs: demoPortal.industryJobs() }))).jobs;
export const postIndustryJob = async (payload) =>
  (await withDemoFallback(() => portalApi.post('/portal/industry/jobs', payload), () => ({ job: demoPortal.postIndustryJob(payload) }))).job;
export const updateIndustryJob = async (id, payload) =>
  (await withDemoFallback(() => portalApi.patch(`/portal/industry/jobs/${id}`, payload), () => ({ job: demoPortal.updateIndustryJob(id, payload) }))).job;
export const getIndustryApplications = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/industry/applications'), () => ({ applications: demoPortal.industryApplications() }))).applications;
export const updateIndustryApplicationStatus = async (id, payload) =>
  (await withDemoFallback(() => portalApi.patch(`/portal/industry/applications/${id}/status`, payload), () => ({ application: demoPortal.updateIndustryApplicationStatus(id, payload) }))).application;
export const getIndustryPartnerships = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/industry/partnerships'), () => ({ partnerships: demoPortal.industryPartnerships() }))).partnerships;
export const getIndustryEnquiries = async () =>
  (await withDemoFallback(() => portalApi.get('/portal/industry/enquiries'), () => ({ enquiries: demoPortal.userEnquiries() }))).enquiries;
export const createIndustryEnquiry = async (payload, category = 'CORPORATE') =>
  withDemoFallback(
    () => portalApi.post('/portal/industry/enquiries', { category, ...payload }),
    () => demoPublic.createEnquiry(category, payload, 'INDUSTRY_PORTAL', demoPortal.getMe())
  );
