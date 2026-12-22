import axios from 'axios';
import { demoAdmin, isBackendUnavailableError, isInvalidHtmlResponse } from './demoStore';

const ADMIN_TOKEN_KEY = 'mmcg_admin_token';

export const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

adminApi.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function isDemoSession() {
  return (window.localStorage.getItem(ADMIN_TOKEN_KEY) || '').startsWith('demo-admin:');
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

export const getAdminToken = () => window.localStorage.getItem(ADMIN_TOKEN_KEY);
export const setAdminToken = (token) => {
  if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
};

export const adminLogin = async (email, password) => {
  try {
    const res = await adminApi.post('/admin/auth/login', { email, password });
    if (isInvalidHtmlResponse(res)) return demoAdmin.login(email, password);
    return res.data;
  } catch (err) {
    if (isBackendUnavailableError(err)) return demoAdmin.login(email, password);
    throw err;
  }
};

export const getAdminMe = async () =>
  (await withDemoFallback(() => adminApi.get('/admin/auth/me'), () => ({ admin: demoAdmin.getMe() }))).admin;

export const getAnalyticsOverview = async () =>
  withDemoFallback(() => adminApi.get('/admin/analytics/overview'), () => demoAdmin.getAnalytics());

export const listFounders = async () =>
  (await withDemoFallback(() => adminApi.get('/admin/founders'), () => ({ founders: demoAdmin.listFounders() }))).founders;

export const listEnquiries = async (params = {}) =>
  withDemoFallback(() => adminApi.get('/admin/enquiries', { params }), () => demoAdmin.listEnquiries(params));
export const getEnquiry = async (id) =>
  (await withDemoFallback(() => adminApi.get(`/admin/enquiries/${id}`), () => ({ enquiry: demoAdmin.getEnquiry(id) }))).enquiry;
export const updateEnquiryStatus = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/enquiries/${id}/status`, payload), () => ({ enquiry: demoAdmin.updateEnquiryStatus(id, payload) }))).enquiry;
export const assignEnquiry = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/enquiries/${id}/assign`, payload), () => ({ enquiry: demoAdmin.assignEnquiry(id, payload) }))).enquiry;
export const addEnquiryNote = async (id, content) =>
  (await withDemoFallback(() => adminApi.post(`/admin/enquiries/${id}/notes`, { content }), () => ({ enquiry: demoAdmin.addNote(id, content) }))).enquiry;

async function downloadBlobCsv(path, filename, fallbackFn) {
  if (isDemoSession()) { fallbackFn(); return; }
  try {
    const res = await adminApi.get(path, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    if (isBackendUnavailableError(err)) { fallbackFn(); return; }
    throw err;
  }
}

export const exportEnquiriesCsv = async (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  await downloadBlobCsv(`/admin/enquiries/export/csv${qs ? `?${qs}` : ''}`, `mmcg-enquiries-${new Date().toISOString().slice(0, 10)}.csv`, () => demoAdmin.exportCsv(params));
};
export const exportReportCsv = async (type) => {
  await downloadBlobCsv(`/admin/reports/export/${type}`, `mmcg-${type}-report-${new Date().toISOString().slice(0, 10)}.csv`, () => demoAdmin.exportReport(type));
};

// Jobs (14-Field Mandate Management)
export const listAdminJobs = async (params = {}) =>
  (await withDemoFallback(() => adminApi.get('/admin/jobs', { params }), () => ({ jobs: demoAdmin.listJobs() }))).jobs;
export const createAdminJob = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/jobs', payload), () => ({ job: demoAdmin.createJob(payload) }))).job;
export const updateAdminJob = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/jobs/${id}`, payload), () => ({ job: demoAdmin.updateJob(id, payload) }))).job;
export const deleteAdminJob = async (id) =>
  withDemoFallback(() => adminApi.delete(`/admin/jobs/${id}`), () => demoAdmin.deleteJob(id));

// Applications & Interviews
export const listAdminApplications = async (params = {}) =>
  (await withDemoFallback(() => adminApi.get('/admin/applications', { params }), () => ({ applications: demoAdmin.listApplications() }))).applications;
export const updateAdminApplicationStatus = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/applications/${id}/status`, payload), () => ({ application: demoAdmin.updateApplicationStatus(id, payload) }))).application;
export const scheduleAdminInterview = async (appId, payload) =>
  (await withDemoFallback(() => adminApi.post(`/admin/applications/${appId}/interviews`, payload), () => ({ application: demoAdmin.scheduleInterview(appId, payload) }))).application;
export const updateAdminInterview = async (appId, interviewId, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/applications/${appId}/interviews/${interviewId}`, payload), () => ({ application: demoAdmin.updateInterview(appId, interviewId, payload) }))).application;

// Placements (Verified-Only Counting)
export const listAdminPlacements = async () =>
  (await withDemoFallback(() => adminApi.get('/admin/placements'), () => ({ placements: demoAdmin.listPlacements() }))).placements;
export const createAdminPlacement = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/placements', payload), () => ({ placement: demoAdmin.createPlacement(payload) }))).placement;
export const updateAdminPlacement = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/placements/${id}`, payload), () => ({ placement: demoAdmin.updatePlacement(id, payload) }))).placement;
export const generatePlacementInvoice = async (id, payload = {}) =>
  withDemoFallback(() => adminApi.post(`/admin/placements/${id}/generate-invoice`, payload), () => demoAdmin.generatePlacementInvoice(id, payload));

// Companies, Contacts & Recruitment Agreements
export const listPartnerships = async (params = {}) =>
  (await withDemoFallback(() => adminApi.get('/admin/partnerships', { params }), () => ({ partnerships: demoAdmin.listPartnerships(params) }))).partnerships;
export const createPartnership = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/partnerships', payload), () => ({ partnership: demoAdmin.createPartnership(payload) }))).partnership;
export const updatePartnership = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/partnerships/${id}`, payload), () => ({ partnership: demoAdmin.updatePartnership(id, payload) }))).partnership;
export const addCompanyContact = async (id, payload) =>
  (await withDemoFallback(() => adminApi.post(`/admin/partnerships/${id}/contacts`, payload), () => ({ company: demoAdmin.addCompanyContact(id, payload) }))).company;
export const getCompanySummary = async (id) =>
  withDemoFallback(() => adminApi.get(`/admin/companies/${id}/summary`), () => demoAdmin.getCompanySummary(id));

export const listAdminAgreements = async () =>
  (await withDemoFallback(() => adminApi.get('/admin/agreements'), () => ({ agreements: demoAdmin.listAgreements() }))).agreements;
export const createAdminAgreement = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/agreements', payload), () => ({ agreement: demoAdmin.createAgreement(payload) }))).agreement;
export const updateAdminAgreement = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/agreements/${id}`, payload), () => ({ agreement: demoAdmin.updateAgreement(id, payload) }))).agreement;

// Candidates & Protected Resume Fetch
export const listCandidates = async () =>
  (await withDemoFallback(() => adminApi.get('/admin/candidates'), () => ({ candidates: demoAdmin.listCandidates() }))).candidates;
export const getCandidateResume = async (id) =>
  withDemoFallback(() => adminApi.get(`/admin/candidates/${id}/resume`), () => demoAdmin.getCandidateResume(id));

// Employer Revenue & Finance Ledger
export const getFinanceSummary = async () =>
  withDemoFallback(() => adminApi.get('/admin/finance/summary'), () => demoAdmin.getFinanceSummary());
export const listTransactions = async (params = {}) =>
  (await withDemoFallback(() => adminApi.get('/admin/finance/transactions', { params }), () => ({ transactions: demoAdmin.listTransactions(params) }))).transactions;
export const createTransaction = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/finance/transactions', payload), () => ({ transaction: demoAdmin.createTransaction(payload) }))).transaction;
export const updateTransaction = async (id, payload) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/finance/transactions/${id}`, payload), () => ({ transaction: demoAdmin.updateTransaction(id, payload) }))).transaction;
export const deleteTransaction = async (id) =>
  withDemoFallback(() => adminApi.delete(`/admin/finance/transactions/${id}`), () => demoAdmin.deleteTransaction(id));

// Users & Activity
export const listUsers = async () =>
  withDemoFallback(() => adminApi.get('/admin/users'), () => demoAdmin.listUsers());
export const createAdminUser = async (payload) =>
  (await withDemoFallback(() => adminApi.post('/admin/users/admins', payload), () => ({ admin: demoAdmin.createAdminUser(payload) }))).admin;
export const updatePortalUserStatus = async (id, accountStatus) =>
  (await withDemoFallback(() => adminApi.patch(`/admin/users/portal/${id}/status`, { accountStatus }), () => ({ user: demoAdmin.updatePortalUserStatus(id, accountStatus) }))).user;
export const listActivityLogs = async (params = {}) =>
  withDemoFallback(() => adminApi.get('/admin/activity-logs', { params }), () => demoAdmin.listActivityLogs());
