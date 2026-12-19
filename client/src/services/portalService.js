import axios from 'axios';

const PORTAL_TOKEN_KEY = 'mmcg_portal_token';

export const portalApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

portalApi.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(PORTAL_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getPortalToken() {
  return window.localStorage.getItem(PORTAL_TOKEN_KEY);
}

export function setPortalToken(token) {
  if (token) window.localStorage.setItem(PORTAL_TOKEN_KEY, token);
  else window.localStorage.removeItem(PORTAL_TOKEN_KEY);
}

// Public Catalog Helpers
export const getPublicCourses = async () => (await portalApi.get('/courses')).data.courses;
export const getPublicJobs = async (params = {}) => (await portalApi.get('/jobs', { params })).data.jobs;

// Auth
export const portalRegister = async (payload) => (await portalApi.post('/portal/auth/register', payload)).data;
export const portalLogin = async (email, password) =>
  (await portalApi.post('/portal/auth/login', { email, password })).data;
export const getPortalMe = async () => (await portalApi.get('/portal/auth/me')).data.user;
export const updatePortalProfile = async (payload) =>
  (await portalApi.patch('/portal/auth/profile', payload)).data.user;

// Student Operations
export const getStudentOverview = async () => (await portalApi.get('/portal/student/overview')).data;
export const getStudentRegistrations = async () =>
  (await portalApi.get('/portal/student/registrations')).data.registrations;
export const enrollCourse = async (payload) =>
  (await portalApi.post('/portal/student/registrations', payload)).data.registration;
export const getStudentApplications = async () =>
  (await portalApi.get('/portal/student/applications')).data.applications;
export const applyToJob = async (payload) =>
  (await portalApi.post('/portal/student/applications', payload)).data.application;
export const getStudentEnquiries = async () =>
  (await portalApi.get('/portal/student/enquiries')).data.enquiries;
export const createStudentEnquiry = async (payload) =>
  (await portalApi.post('/portal/student/enquiries', { category: 'STUDENT', ...payload })).data;

// College Operations
export const getCollegeOverview = async () => (await portalApi.get('/portal/college/overview')).data;
export const getCollegePartnerships = async () =>
  (await portalApi.get('/portal/college/partnerships')).data.partnerships;
export const requestCollegePartnership = async (payload) =>
  (await portalApi.post('/portal/college/partnerships', payload)).data.partnership;
export const getCollegeEnquiries = async () =>
  (await portalApi.get('/portal/college/enquiries')).data.enquiries;
export const createCollegeEnquiry = async (payload) =>
  (await portalApi.post('/portal/college/enquiries', { category: 'COLLEGE', ...payload })).data;
export const getCollegePrograms = async () => (await portalApi.get('/portal/college/programs')).data;

// Industry Operations
export const getIndustryOverview = async () => (await portalApi.get('/portal/industry/overview')).data;
export const getIndustryJobs = async () => (await portalApi.get('/portal/industry/jobs')).data.jobs;
export const postIndustryJob = async (payload) =>
  (await portalApi.post('/portal/industry/jobs', payload)).data.job;
export const updateIndustryJob = async (id, payload) =>
  (await portalApi.patch(`/portal/industry/jobs/${id}`, payload)).data.job;
export const getIndustryApplications = async () =>
  (await portalApi.get('/portal/industry/applications')).data.applications;
export const updateIndustryApplicationStatus = async (id, payload) =>
  (await portalApi.patch(`/portal/industry/applications/${id}/status`, payload)).data.application;
export const getIndustryPartnerships = async () =>
  (await portalApi.get('/portal/industry/partnerships')).data.partnerships;
export const getIndustryEnquiries = async () =>
  (await portalApi.get('/portal/industry/enquiries')).data.enquiries;
export const createIndustryEnquiry = async (payload) =>
  (await portalApi.post('/portal/industry/enquiries', { category: 'CORPORATE', ...payload })).data;
