import axios from 'axios';

const ADMIN_TOKEN_KEY = 'mmcg_admin_token';

export const adminApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

adminApi.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getAdminToken() {
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export const adminLogin = async (email, password) => {
  const res = await adminApi.post('/admin/auth/login', { email, password });
  return res.data;
};

export const getAdminMe = async () => (await adminApi.get('/admin/auth/me')).data.admin;
export const getAnalyticsOverview = async () => (await adminApi.get('/admin/analytics/overview')).data;
export const listFounders = async () => (await adminApi.get('/admin/founders')).data.founders;

export const listEnquiries = async (params = {}) =>
  (await adminApi.get('/admin/enquiries', { params })).data;
export const getEnquiry = async (id) => (await adminApi.get(`/admin/enquiries/${id}`)).data.enquiry;
export const updateEnquiryStatus = async (id, payload) =>
  (await adminApi.patch(`/admin/enquiries/${id}/status`, payload)).data.enquiry;
export const assignEnquiry = async (id, payload) =>
  (await adminApi.patch(`/admin/enquiries/${id}/assign`, payload)).data.enquiry;
export const addEnquiryNote = async (id, content) =>
  (await adminApi.post(`/admin/enquiries/${id}/notes`, { content })).data.enquiry;

export const exportEnquiriesCsv = async (params = {}) => {
  const res = await adminApi.get('/admin/enquiries/export/csv', {
    params,
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `mmcg-enquiries-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const listAdminCourses = async () => (await adminApi.get('/admin/courses')).data.courses;
export const createAdminCourse = async (payload) =>
  (await adminApi.post('/admin/courses', payload)).data.course;
export const updateAdminCourse = async (id, payload) =>
  (await adminApi.patch(`/admin/courses/${id}`, payload)).data.course;
export const listRegistrations = async () =>
  (await adminApi.get('/admin/registrations')).data.registrations;

export const listAdminJobs = async () => (await adminApi.get('/admin/jobs')).data.jobs;
export const createAdminJob = async (payload) => (await adminApi.post('/admin/jobs', payload)).data.job;
export const updateAdminJob = async (id, payload) =>
  (await adminApi.patch(`/admin/jobs/${id}`, payload)).data.job;
export const listAdminApplications = async () =>
  (await adminApi.get('/admin/applications')).data.applications;
export const updateAdminApplicationStatus = async (id, payload) =>
  (await adminApi.patch(`/admin/applications/${id}/status`, payload)).data.application;

export const listPartnerships = async () =>
  (await adminApi.get('/admin/partnerships')).data.partnerships;
export const createPartnership = async (payload) =>
  (await adminApi.post('/admin/partnerships', payload)).data.partnership;
export const updatePartnership = async (id, payload) =>
  (await adminApi.patch(`/admin/partnerships/${id}`, payload)).data.partnership;

export const listUsers = async () => (await adminApi.get('/admin/users')).data;
export const createAdminUser = async (payload) =>
  (await adminApi.post('/admin/users/admins', payload)).data.admin;
export const updatePortalUserStatus = async (id, accountStatus) =>
  (await adminApi.patch(`/admin/users/portal/${id}/status`, { accountStatus })).data.user;

export const listActivityLogs = async (params = {}) =>
  (await adminApi.get('/admin/activity-logs', { params })).data;
